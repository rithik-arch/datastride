import { randomUUID } from 'node:crypto';
import express, { type RequestHandler, type Response } from 'express';
import { type Db, type Filter, ObjectId } from 'mongodb';
import { HttpError, parseId } from '../http.js';
import { groupsCollection } from '../identity/admin.js';
import { type UserIdentity, usersCollection } from '../identity/users.js';
import { cleanVersion, purgeDocument, sameRevision, trashLifetime } from './lifecycle.js';
import { createLinkManagement } from './links.js';
import {
  canAddVersion, canGrantAccess, canManageDocument, canUpload, documentNotFound, type DocumentRecord,
  type DocumentVersion, documentsCollection, getGroupIds, visibleDocuments,
} from './policy.js';
import { serveDocument } from './serve.js';
import type { DocumentStorage } from './storage.js';
import { readDocumentUpload } from './upload.js';

type AuthorizedResponse = Response<unknown, { user: UserIdentity }>;

function documentMetadata(document: DocumentRecord) {
  const { _id, ownerId, filename, type, size, createdAt, updatedAt } = document;
  return { id: _id.toHexString(), ownerId: ownerId.toHexString(), filename, type, size, createdAt, updatedAt };
}

export function createDocumentRoutes(
  db: Db, requireSession: RequestHandler, now: () => Date, storage: DocumentStorage,
) {
  const router = express.Router();
  const documents = documentsCollection(db);

  router.use(requireSession);

  async function findVisible(rawId: string, user: UserIdentity, state: 'active' | 'trashed' = 'active') {
    const id = parseId(rawId);
    if (!id) {
      throw documentNotFound();
    }
    const groups = user.role === 'admin' ? [] : await getGroupIds(db, user._id);
    const scope = await visibleDocuments(db, user, state, groups);
    const document = await documents.findOne({ ...scope, _id: id });
    if (!document) {
      throw documentNotFound();
    }
    return { document, groups };
  }

  async function findManaged(id: string, user: UserIdentity, state: 'active' | 'trashed' = 'active') {
    const { document } = await findVisible(id, user, state);
    if (!canManageDocument(user, document)) {
      throw new HttpError(403, 'You cannot manage this document.');
    }
    return document;
  }

  async function nameMap(ids: ObjectId[]) {
    const users = await usersCollection(db).find({ _id: { $in: ids } }, { projection: { name: 1 } }).toArray();
    return new Map(users.map((user) => [user._id.toHexString(), user.name]));
  }

  router.get('/', async (request, response: AuthorizedResponse) => {
    const user = response.locals.user;
    const state = request.query.view === 'trash' ? 'trashed' : 'active';
    const filename = typeof request.query.q === 'string' ? request.query.q.trim() : '';
    const type = request.query.type;
    const page = request.query.page === undefined ? 1 : Number(request.query.page);
    if (!Number.isSafeInteger(page) || page < 1 || page > 100_000 || filename.length > 255 ||
        (type !== undefined && type !== 'pdf' && type !== 'csv' && type !== 'txt')) {
      throw new HttpError(400, 'Check the filename, file type, and page filters.');
    }

    const memberships = user.role === 'admin' ? [] : await getGroupIds(db, user._id);
    const scope = await visibleDocuments(db, user, state, memberships);
    const filter: Filter<DocumentRecord> = {
      ...scope,
      ...(filename && { filename: { $regex: filename.replace(/[.*+?^$(){}|[\]\\]/gu, '\\$&'), $options: 'i' } }),
    };
    if (type) {
      filter.type = type;
    }
    const pageSize = 25;
    const [records, total] = await Promise.all([
      documents.find(filter).sort({ updatedAt: -1, _id: -1 }).skip((page - 1) * pageSize).limit(pageSize).toArray(),
      documents.countDocuments(filter),
    ]);
    const names = await nameMap(records.flatMap(({ ownerId, deletedBy }) => deletedBy ? [ownerId, deletedBy] : [ownerId]));
    response.json({
      total, page, pageSize, canUpload: canUpload(user),
      documents: records.map((document) => {
        const manage = canManageDocument(user, document);
        return {
          ...documentMetadata(document),
          owner: names.get(document.ownerId.toHexString()) ?? 'Unknown user',
          deletedAt: document.deletedAt,
          deletedBy: document.deletedBy ? names.get(document.deletedBy.toHexString()) ?? 'Unknown user' : undefined,
          actions: {
            download: state === 'active' || manage,
            version: canAddVersion(user, document, memberships),
            manage,
          },
        };
      }),
    });
  });

  router.post('/', async (request, response: AuthorizedResponse) => {
    const user = response.locals.user;
    if (!canUpload(user)) {
      throw new HttpError(403, 'Your role cannot upload documents.');
    }
    const { filename, type, bytes } = await readDocumentUpload(request);
    const time = now();
    const fileKey = randomUUID();
    const versionId = new ObjectId();
    const document: DocumentRecord = {
      _id: new ObjectId(),
      ownerId: user._id,
      filename,
      type,
      size: bytes.length,
      state: 'pending',
      createdAt: time,
      updatedAt: time,
      directGrants: [],
      groupGrants: [],
      versions: [{ id: versionId, fileKey, uploadedBy: user._id, uploadedAt: time, size: bytes.length }],
      currentVersionId: versionId,
    };

    await documents.insertOne(document);
    try {
      await storage.write(fileKey, bytes);
      const published = await documents.updateOne(
        { _id: document._id, state: 'pending' },
        { $set: { state: 'active' } },
      );
      if (published.matchedCount !== 1) {
        throw new Error('Pending upload could not be published.');
      }
    } catch {
      try {
        // Claim the failed upload first so a delayed publish cannot race with file removal.
        const cancelled = await documents.updateOne(
          { _id: document._id, state: 'pending' },
          { $set: { state: 'uploadFailed' } },
        );
        if (cancelled.matchedCount === 1) {
          await storage.remove(fileKey);
          await documents.deleteOne({ _id: document._id, state: 'uploadFailed' });
        } else if (await documents.findOne({ _id: document._id, state: { $in: ['active', 'trashed', 'purging'] } })) {
          response.status(201).json({ document: documentMetadata(document) });
          return;
        } else {
          await storage.remove(fileKey);
        }
      } catch {
        console.error('Upload cleanup could not be confirmed. The upload record is available for reconciliation.');
      }
      throw new HttpError(503, 'Could not finish storing the document. Try again.');
    }

    response.status(201).json({ document: documentMetadata(document) });
  });

  async function findWithContent(id: string, trash: boolean, user: UserIdentity) {
    if (trash) {
      return findManaged(id, user, 'trashed');
    }
    return (await findVisible(id, user)).document;
  }

  router.get('/:id/download', async (request, response: AuthorizedResponse) => {
    const document = await findWithContent(request.params.id, request.query.view === 'trash', response.locals.user);
    const version = document.versions.find(({ id }) => id.equals(document.currentVersionId));
    if (!version) {
      throw new Error('The published document is missing its current version.');
    }
    await serveDocument(response, storage, document, version);
  });

  router.get('/:id/versions', async (request, response: AuthorizedResponse) => {
    const document = await findWithContent(request.params.id, request.query.view === 'trash', response.locals.user);
    const names = await nameMap(document.versions.map(({ uploadedBy }) => uploadedBy));
    response.json({ versions: [...document.versions].reverse().map(({ id, uploadedAt, uploadedBy, size }) => ({
      id, uploadedAt, size, uploader: names.get(uploadedBy.toHexString()) ?? 'Unknown user',
      current: id.equals(document.currentVersionId),
    })) });
  });

  router.get('/:id/versions/:versionId/download', async (request, response: AuthorizedResponse) => {
    const document = await findWithContent(request.params.id, request.query.view === 'trash', response.locals.user);
    const id = parseId(request.params.versionId);
    const version = id && document.versions.find((entry) => entry.id.equals(id));
    if (!version) {
      throw new HttpError(404, 'Document version not found.');
    }
    await serveDocument(response, storage, document, version);
  });

  router.post('/:id/versions', async (request, response: AuthorizedResponse) => {
    const user = response.locals.user;
    const { document, groups } = await findVisible(request.params.id, user);
    if (!canAddVersion(user, document, groups)) {
      throw new HttpError(403, 'You cannot add a version to this document.');
    }
    const { type, bytes } = await readDocumentUpload(request);
    if (type !== document.type) {
      throw new HttpError(400, 'The new version must use the original file type.');
    }
    const version: DocumentVersion = {
      id: new ObjectId(), fileKey: randomUUID(), uploadedAt: now(), uploadedBy: user._id, size: bytes.length,
    };
    const ready = { _id: document._id, state: 'active' as const, ...sameRevision(document) };
    const reserved = await documents.updateOne(ready, { $push: { pendingVersions: version } });
    if (!reserved.matchedCount) {
      throw new HttpError(409, 'The document changed while the file was uploading.');
    }

    try {
      await storage.write(version.fileKey, bytes);
      const latestUser = await usersCollection(db).findOne({ _id: user._id }, { projection: { password: 0 } });
      if (!latestUser) {
        throw new HttpError(403, 'You cannot add a version to this document.');
      }
      const latest = await findVisible(request.params.id, latestUser);
      if (!canAddVersion(latestUser, latest.document, latest.groups)) {
        throw new HttpError(403, 'You cannot add a version to this document.');
      }
      const committed = await documents.updateOne(
        { ...ready, 'pendingVersions.id': version.id },
        {
          $push: { versions: version },
          $pull: { pendingVersions: { id: version.id } },
          $set: { currentVersionId: version.id, updatedAt: now(), size: version.size },
        },
      );
      if (!committed.matchedCount) {
        throw new HttpError(409, 'The document changed while the file was uploading.');
      }
    } catch (error) {
      try {
        if (!await cleanVersion(db, storage, document._id, version)) {
          response.status(201).json({ versionId: version.id });
          return;
        }
      } catch {
        console.error('Version cleanup could not be confirmed. The pending record will be retried.');
      }
      if (error instanceof HttpError) {
        throw error;
      }
      throw new HttpError(503, 'Could not finish storing the version. Try again.');
    }
    response.status(201).json({ versionId: version.id });
  });

  router.delete('/:id', async (request, response: AuthorizedResponse) => {
    const user = response.locals.user;
    const document = await findManaged(request.params.id, user);
    const deletedAt = now();
    const result = await documents.updateOne({ _id: document._id, state: 'active', ...sameRevision(document) }, {
      $set: { state: 'trashed', deletedAt, deletedBy: user._id, purgeAt: new Date(deletedAt.getTime() + trashLifetime) },
      $inc: { lifecycleRevision: 1 },
    });
    if (!result.matchedCount) {
      throw new HttpError(409, 'The document changed. Refresh and try again.');
    }
    response.sendStatus(204);
  });

  router.post('/:id/restore', async (request, response: AuthorizedResponse) => {
    const document = await findManaged(request.params.id, response.locals.user, 'trashed');
    const result = await documents.updateOne({ _id: document._id, state: 'trashed', ...sameRevision(document) }, {
      $set: { state: 'active' },
      $unset: { deletedAt: '', deletedBy: '', purgeAt: '' },
      $inc: { lifecycleRevision: 1 },
    });
    if (!result.matchedCount) {
      throw new HttpError(409, 'The document changed. Refresh and try again.');
    }
    response.sendStatus(204);
  });

  router.delete('/:id/purge', async (request, response: AuthorizedResponse) => {
    const document = await findManaged(request.params.id, response.locals.user, 'trashed');
    if (!await purgeDocument(db, storage, document._id)) {
      throw new HttpError(409, 'Wait for in-flight uploads to finish before deleting permanently.');
    }
    response.sendStatus(204);
  });

  router.get('/:id/grants', async (request, response: AuthorizedResponse) => {
    const document = await findManaged(request.params.id, response.locals.user);
    response.json({ users: document.directGrants, groups: document.groupGrants });
  });

  router.put('/:id/grants/:kind/:recipientId', express.json({ limit: '8kb' }), changeGrant);
  router.delete('/:id/grants/:kind/:recipientId', changeGrant);

  async function changeGrant(
    request: express.Request<{ id: string; kind: string; recipientId: string }>, response: AuthorizedResponse,
  ) {
    const user = response.locals.user;
    const document = await findManaged(request.params.id, user);
    const id = parseId(request.params.recipientId);
    const kind = request.params.kind;
    const level: unknown = request.body?.level;
    const removing = request.method === 'DELETE';
    if (!id || (kind !== 'users' && kind !== 'groups') || (!removing && level !== 'edit' && level !== 'view')) {
      throw new HttpError(400, 'Choose a valid recipient and access level.');
    }
    if (!removing) {
      const role = kind === 'users'
        ? (await usersCollection(db).findOne({ _id: id }))?.role
        : (await groupsCollection(db).findOne({ _id: id })) && 'editor';
      if (!role) {
        throw new HttpError(404, 'Share recipient not found.');
      }
      if ((kind === 'users' && id.equals(document.ownerId)) || !canGrantAccess(user, document, role, level as 'view' | 'edit')) {
        throw new HttpError(403, 'You cannot give that recipient this access level.');
      }
    }
    const field = kind === 'users' ? 'directGrants' : 'groupGrants';
    const changed = await documents.updateOne({ _id: document._id, state: 'active', ...sameRevision(document) }, [{
      $set: { [field]: { $concatArrays: [{
        $filter: { input: '$' + field, as: 'grant', cond: { $ne: ['$$grant.recipientId', id] } },
      }, removing ? [] : [{ recipientId: id, level }]] } },
    }]);
    if (!changed.matchedCount) {
      throw new HttpError(409, 'The document changed. Refresh and try again.');
    }
    response.sendStatus(204);
  }

  router.use(createLinkManagement(db, now, findManaged));
  return router;
}
