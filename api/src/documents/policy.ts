import type { Db, Filter, ObjectId } from 'mongodb';
import { HttpError } from '../http.js';
import type { Role, UserIdentity } from '../identity/users.js';

export type Permission = 'view' | 'edit';
export type FileType = 'pdf' | 'csv' | 'txt';

type Grant = { recipientId: ObjectId; level: Permission };
export type DocumentVersion = {
  id: ObjectId;
  fileKey: string;
  uploadedBy: ObjectId;
  uploadedAt: Date;
  size: number;
};

export type DocumentRecord = {
  _id: ObjectId;
  ownerId: ObjectId;
  filename: string;
  type: FileType;
  size: number;
  state: 'pending' | 'active' | 'uploadFailed' | 'trashed' | 'purging';
  createdAt: Date;
  updatedAt: Date;
  directGrants: Grant[];
  groupGrants: Grant[];
  versions: DocumentVersion[];
  currentVersionId: ObjectId;
  lifecycleRevision?: number;
  deletedAt?: Date;
  deletedBy?: ObjectId;
  purgeAt?: Date;
  pendingVersions?: DocumentVersion[];
  failedVersions?: DocumentVersion[];
};

export function documentsCollection(db: Db) {
  return db.collection<DocumentRecord>('documents');
}

export function canUpload(user: UserIdentity) {
  return user.role === 'admin' || user.role === 'editor';
}

export function canManageDocument(user: UserIdentity, document: DocumentRecord) {
  return user.role === 'admin' || (user.role === 'editor' && user._id.equals(document.ownerId));
}

export function canGrantAccess(user: UserIdentity, document: DocumentRecord, targetRole: Role, level: Permission) {
  return canManageDocument(user, document) &&
    (level === 'view' || (user.role === 'admin' && targetRole !== 'viewer'));
}

export function canAddVersion(user: UserIdentity, document: DocumentRecord, groupIds: ObjectId[]) {
  if (document.state !== 'active') {
    return false;
  }
  if (canManageDocument(user, document)) {
    return true;
  }
  if (user.role !== 'editor') {
    return false;
  }

  const directEdit = document.directGrants.some((grant) => grant.level === 'edit' && grant.recipientId.equals(user._id));
  return directEdit || document.groupGrants.some((grant) => grant.level === 'edit' &&
    groupIds.some((id) => id.equals(grant.recipientId)));
}

export async function getGroupIds(db: Db, userId: ObjectId) {
  const groups = await db.collection<{ _id: ObjectId; memberIds: ObjectId[] }>('groups')
    .find({ memberIds: userId }, { projection: { _id: 1 } }).toArray();
  return groups.map(({ _id }) => _id);
}

export async function visibleDocuments(
  db: Db,
  user: UserIdentity,
  state: 'active' | 'trashed',
  groupIds?: ObjectId[],
): Promise<Filter<DocumentRecord>> {
  if (user.role === 'admin') {
    return { state };
  }

  const memberships = groupIds ?? await getGroupIds(db, user._id);
  const levels: Permission[] = ['view', 'edit'];
  return {
    state,
    $or: [
      { ownerId: user._id },
      { directGrants: { $elemMatch: { recipientId: user._id, level: { $in: levels } } } },
      { groupGrants: { $elemMatch: { recipientId: { $in: memberships }, level: { $in: levels } } } },
    ],
  };
}

export function visibleActiveDocuments(db: Db, user: UserIdentity) {
  return visibleDocuments(db, user, 'active');
}

export function documentNotFound() {
  return new HttpError(404, 'Document not found.');
}
