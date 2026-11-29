import { type Db, type Filter, type ObjectId } from 'mongodb';
import type { DocumentRecord, DocumentVersion } from './policy.js';
import { documentsCollection } from './policy.js';
import type { DocumentStorage } from './storage.js';
const uploadTimeout = 15 * 60_000;
export const trashLifetime = 7 * 24 * 60 * 60_000;

export function sameRevision(document: DocumentRecord): Filter<DocumentRecord> {
  return document.lifecycleRevision === undefined
    ? { lifecycleRevision: { $exists: false } }
    : { lifecycleRevision: document.lifecycleRevision };
}

export async function cleanVersion(db: Db, storage: DocumentStorage, id: ObjectId, version: DocumentVersion) {
  const documents = documentsCollection(db);
  await documents.updateOne(
    { _id: id, 'pendingVersions.id': version.id },
    { $pull: { pendingVersions: { id: version.id } }, $addToSet: { failedVersions: version } },
  );
  const published = await documents.findOne({ _id: id, 'versions.id': version.id }, { projection: { _id: 1 } });
  if (published) {
    return false;
  }
  await storage.remove(version.fileKey);
  await documents.updateOne({ _id: id }, { $pull: { failedVersions: { id: version.id } } });
  return true;
}

export async function purgeDocument(db: Db, storage: DocumentStorage, id: ObjectId, now?: Date) {
  const documents = documentsCollection(db);
  const claimed = await documents.findOneAndUpdate(
    { _id: id, state: 'trashed', 'pendingVersions.0': { $exists: false }, ...(now && { purgeAt: { $lte: now } }) },
    { $set: { state: 'purging' } },
    { returnDocument: 'after' },
  ) ?? await documents.findOne({ _id: id, state: 'purging' });
  if (!claimed) {
    return false;
  }
  for (const version of [...claimed.versions, ...(claimed.failedVersions ?? [])]) {
    await storage.remove(version.fileKey);
  }
  await db.collection('shareLinks').deleteMany({ documentId: id });
  await documents.deleteOne({ _id: id, state: 'purging' });
  return true;
}

export async function runDocumentMaintenance(db: Db, storage: DocumentStorage, now: Date) {
  const documents = documentsCollection(db);
  const cutoff = new Date(now.getTime() - uploadTimeout);
  await documents.updateMany({ state: 'pending', createdAt: { $lte: cutoff } }, { $set: { state: 'uploadFailed' } });
  for await (const failed of documents.find({ state: 'uploadFailed' })) {
    for (const version of failed.versions) {
      await storage.remove(version.fileKey);
    }
    await documents.deleteOne({ _id: failed._id, state: 'uploadFailed' });
  }
  for await (const record of documents.find({
    $or: [{ 'pendingVersions.uploadedAt': { $lte: cutoff } }, { 'failedVersions.0': { $exists: true } }],
  })) {
    const pending = (record.pendingVersions ?? []).filter(({ uploadedAt }) => uploadedAt <= cutoff);
    for (const version of [...pending, ...(record.failedVersions ?? [])]) {
      await cleanVersion(db, storage, record._id, version);
    }
  }
  for await (const record of documents.find({ $or: [{ state: 'trashed', purgeAt: { $lte: now } }, { state: 'purging' }] })) {
    await purgeDocument(db, storage, record._id, now);
  }
}

export async function initializeDocuments(db: Db) {
  const documents = documentsCollection(db);
  await documents.createIndexes([
    { key: { state: 1, ownerId: 1, updatedAt: -1 } },
    { key: { state: 1, 'directGrants.recipientId': 1 } },
    { key: { state: 1, 'groupGrants.recipientId': 1 } },
    { key: { state: 1, updatedAt: -1, _id: -1 } },
    { key: { state: 1, purgeAt: 1 } },
  ]);
}
