import express, { type RequestHandler, type Response } from 'express';
import { MongoServerError, ObjectId, type Db } from 'mongodb';
import { HttpError, parseId } from '../http.js';
import { publicUser, type Role, type UserIdentity, usersCollection } from './users.js';

type Group = { _id: ObjectId; name: string; nameKey: string; memberIds: ObjectId[] };
type ActorResponse = Response<unknown, { user: UserIdentity }>;

export function groupsCollection(db: Db) {
  return db.collection<Group>('groups');
}

export async function initializeGroups(db: Db) {
  const groups = groupsCollection(db);
  await groups.createIndex({ nameKey: 1 }, { unique: true });
  await groups.createIndex({ memberIds: 1 });
}

function publicGroup(group: Group) {
  return { id: group._id, name: group.name, memberIds: group.memberIds };
}

function isRole(role: unknown): role is Role {
  return role === 'admin' || role === 'editor' || role === 'viewer';
}

export function createAdminRoutes(db: Db, requireSession: RequestHandler) {
  const router = express.Router();
  const users = usersCollection(db);
  const groups = groupsCollection(db);
  const requireAdmin: RequestHandler = (_request, response, next) => {
    if (response.locals.user.role !== 'admin') {
      throw new HttpError(403, 'Only admins can perform this action.');
    }
    next();
  };
  let lastRoleChange: Promise<unknown> = Promise.resolve();

  router.use(['/admin', '/share-targets'], requireSession, express.json({ limit: '8kb' }));
  router.get('/share-targets', async (_request, response: ActorResponse) => {
    if (response.locals.user.role === 'viewer') {
      throw new HttpError(403, 'Your role cannot manage sharing.');
    }
    const [people, teams] = await Promise.all([
      users.find({ _id: { $ne: response.locals.user._id } }, { projection: { password: 0 } }).sort({ name: 1 }).toArray(),
      groups.find().sort({ name: 1 }).toArray(),
    ]);
    response.json({ users: people.map(publicUser), groups: teams.map(({ _id, name }) => ({ id: _id, name })) });
  });

  router.get('/admin/users', requireAdmin, async (_request, response) => {
    const records = await users.find({}, { projection: { password: 0 } }).sort({ name: 1 }).toArray();
    response.json({ users: records.map(publicUser) });
  });

  router.patch('/admin/users/:id/role', requireAdmin, async (request, response: ActorResponse) => {
    const id = parseId(request.params.id);
    const role: unknown = request.body?.role;
    const actorId = response.locals.user._id;
    if (!id || !isRole(role)) {
      throw new HttpError(400, 'Choose a valid account and role.');
    }
    if (id.equals(actorId)) {
      throw new HttpError(400, 'An admin cannot change their own role.');
    }

    const change = lastRoleChange.then(async () => {
      const actor = await users.findOne({ _id: actorId, role: 'admin' });
      if (!actor) {
        throw new HttpError(403, 'Only admins can perform this action.');
      }
      const updated = await users.findOneAndUpdate(
        { _id: id }, { $set: { role } }, { returnDocument: 'after', projection: { password: 0 } },
      );
      if (!updated) {
        throw new HttpError(404, 'Account not found.');
      }
      return publicUser(updated);
    });
    lastRoleChange = change.catch(() => undefined);
    response.json({ user: await change });
  });

  router.get('/admin/groups', requireAdmin, async (_request, response) => {
    response.json({ groups: (await groups.find().sort({ name: 1 }).toArray()).map(publicGroup) });
  });

  router.post('/admin/groups', requireAdmin, async (request, response) => {
    const value: unknown = request.body?.name;
    const name = typeof value === 'string' ? value.trim() : '';
    if (!name || name.length > 80) {
      throw new HttpError(400, 'Enter a group name of 1–80 characters.');
    }
    const group: Group = { _id: new ObjectId(), name, nameKey: name.toLowerCase(), memberIds: [] };
    try {
      await groups.insertOne(group);
      response.status(201).json({ group: publicGroup(group) });
    } catch (error) {
      if (error instanceof MongoServerError && error.code === 11000) {
        throw new HttpError(409, 'A group with that name already exists.');
      }
      throw error;
    }
  });

  const changeMember: RequestHandler<{ id: string; userId: string }> = async (request, response) => {
    const id = parseId(request.params.id);
    const member = parseId(request.params.userId);
    if (!id || !member || (request.method === 'PUT' && !await users.findOne({ _id: member }))) {
      throw new HttpError(404, 'Group or account not found.');
    }
    const update = request.method === 'PUT' ? { $addToSet: { memberIds: member } } : { $pull: { memberIds: member } };
    const group = await groups.findOneAndUpdate({ _id: id }, update, { returnDocument: 'after' });
    if (!group) {
      throw new HttpError(404, 'Group or account not found.');
    }
    response.json({ group: publicGroup(group) });
  };

  router.put('/admin/groups/:id/members/:userId', requireAdmin, changeMember);
  router.delete('/admin/groups/:id/members/:userId', requireAdmin, changeMember);
  return router;
}
