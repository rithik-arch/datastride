import { createHash, randomBytes } from 'node:crypto';
import express, { type Response } from 'express';
import { ObjectId, type Db } from 'mongodb';
import { HttpError, parseId } from '../http.js';
import type { UserIdentity } from '../identity/users.js';
import type { DocumentRecord } from './policy.js';
import { documentsCollection } from './policy.js';
import { serveDocument } from './serve.js';
import type { DocumentStorage } from './storage.js';

type Link = {
  _id: ObjectId;
  tokenHash: string;
  documentId: ObjectId;
  versionId: ObjectId;
  createdBy: ObjectId;
  revision: number;
  expiresAt: Date;
  revokedAt?: Date;
};

function links(db: Db) {
  return db.collection<Link>('shareLinks');
}

export async function initializeLinks(db: Db) {
  await links(db).createIndex({ tokenHash: 1 }, { unique: true });
  await links(db).createIndex({ documentId: 1, expiresAt: 1 });
}

function tokenHash(token: string) {
  return createHash('sha256').update(token).digest('base64url');
}

export function createLinkManagement(
  db: Db,
  now: () => Date,
  findManaged: (id: string, user: UserIdentity) => Promise<DocumentRecord>,
) {
  const router = express.Router();
  type ActorResponse = Response<unknown, { user: UserIdentity }>;

  router.get('/:id/links', async (request, response: ActorResponse) => {
    const user = response.locals.user;
    const document = await findManaged(request.params.id, user);
    const active = await links(db).find({
      documentId: document._id,
      revision: document.lifecycleRevision ?? 0,
      expiresAt: { $gt: now() },
      revokedAt: { $exists: false },
      ...(user.role !== 'admin' && { createdBy: user._id }),
    }).sort({ expiresAt: 1 }).toArray();
    response.json({ links: active.map(({ _id, expiresAt }) => ({ id: _id, expiresAt })) });
  });

  router.post('/:id/links', express.json({ limit: '8kb' }), async (request, response: ActorResponse) => {
    const user = response.locals.user;
    const document = await findManaged(request.params.id, user);
    const minutes: unknown = request.body?.minutes;
    if (minutes !== 15 && minutes !== 60 && minutes !== 1440) {
      throw new HttpError(400, 'Choose a duration of 15 minutes, 1 hour, or 24 hours.');
    }
    const token = randomBytes(32).toString('base64url');
    const expiresAt = new Date(now().getTime() + minutes * 60_000);
    const { insertedId } = await links(db).insertOne({
      _id: new ObjectId(),
      tokenHash: tokenHash(token),
      documentId: document._id,
      versionId: document.currentVersionId,
      createdBy: user._id,
      revision: document.lifecycleRevision ?? 0,
      expiresAt,
    });
    response.status(201).json({ id: insertedId, path: '/view/' + token, expiresAt });
  });

  router.delete('/:id/links/:linkId', async (request, response: ActorResponse) => {
    const user = response.locals.user;
    const document = await findManaged(request.params.id, user);
    const linkId = parseId(request.params.linkId);
    const revoked = linkId && await links(db).updateOne({
      _id: linkId,
      documentId: document._id,
      revision: document.lifecycleRevision ?? 0,
      ...(user.role !== 'admin' && { createdBy: user._id }),
    }, { $set: { revokedAt: now() } });
    if (!revoked || !revoked.matchedCount) {
      throw new HttpError(404, 'Link not found.');
    }
    response.sendStatus(204);
  });
  return router;
}

export function createLinkViewer(db: Db, now: () => Date, storage: DocumentStorage) {
  const router = express.Router();
  router.use((_request, response, next) => {
    response.set('Referrer-Policy', 'no-referrer');
    next();
  });

  async function findLink(token: string) {
    const link = /^[a-z0-9_-]{43}$/iu.test(token) && await links(db).findOne({ tokenHash: tokenHash(token) });
    if (!link) {
      throw new HttpError(404, 'This link is invalid.');
    }
    if (link.expiresAt <= now()) {
      throw new HttpError(410, 'This link expired.');
    }
    const document = await documentsCollection(db).findOne({ _id: link.documentId, state: 'active' });
    if (link.revokedAt || !document || link.revision !== (document.lifecycleRevision ?? 0)) {
      throw new HttpError(410, 'This link was revoked.');
    }
    const version = document.versions.find(({ id }) => id.equals(link.versionId));
    if (!version) {
      throw new HttpError(410, 'This link was revoked.');
    }
    return { link, document, version };
  }

  router.get('/links/:token', async (request, response) => {
    const { link, document } = await findLink(request.params.token);
    response.json({ filename: document.filename, type: document.type, expiresAt: link.expiresAt, remainingMs: link.expiresAt.getTime() - now().getTime() });
  });
  router.get('/links/:token/content', async (request, response) => {
    const { document, version } = await findLink(request.params.token);
    await serveDocument(response, storage, document, version, true);
  });
  return router;
}
