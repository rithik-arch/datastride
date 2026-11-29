import { createHash, randomBytes } from 'node:crypto';
import express, { type Request, type RequestHandler, type Response } from 'express';
import type { Db, ObjectId } from 'mongodb';
import { HttpError } from '../http.js';
import { authenticate, publicUser, type UserIdentity, usersCollection } from './users.js';

const cookieName = 'datastride_session';
const sessionLifetime = 24 * 60 * 60 * 1000;

type Session = { _id: string; userId: ObjectId; expiresAt: Date };
type SessionLocals = { user: UserIdentity };

function sessions(db: Db) {
  return db.collection<Session>('sessions');
}

export async function initializeSessions(db: Db) {
  await sessions(db).createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 });
}

function sessionId(request: Request) {
  const cookies = request.get('cookie') ?? '';
  const token = /(?:^|;\s*)datastride_session=([A-Za-z0-9_-]{43})(?=;|$)/u.exec(cookies)?.[1];
  return token && hashToken(token);
}

function hashToken(token: string) {
  return createHash('sha256').update(token).digest('base64url');
}

function cookieOptions(request: Request, secureCookies: boolean) {
  return { httpOnly: true, sameSite: 'strict' as const, path: '/api', secure: request.secure || secureCookies };
}

export function createIdentityRoutes(db: Db, now: () => Date, secureCookies: boolean) {
  const router = express.Router();
  const requireSession: RequestHandler = async (request, response, next) => {
    const id = sessionId(request);
    const session = id ? await sessions(db).findOne({ _id: id, expiresAt: { $gt: now() } }) : null;
    const user = session ? await usersCollection(db).findOne<UserIdentity>(
      { _id: session.userId },
      { projection: { password: 0 } },
    ) : null;
    if (!user) {
      throw new HttpError(401, 'Sign in to continue.');
    }

    response.locals.user = user;
    next();
  };

  router.post('/login', express.json({ limit: '4kb' }), async (request, response) => {
    const { username, password } = request.body ?? {};
    if (typeof username !== 'string' || !/^[a-z0-9]{1,64}$/u.test(username.trim()) ||
        typeof password !== 'string' || password.length < 1 || password.length > 256) {
      throw new HttpError(400, 'Enter a lowercase username and a password.');
    }
    const user = await authenticate(db, username.trim(), password);
    if (!user) {
      throw new HttpError(401, 'The username or password is incorrect.');
    }

    const previousId = sessionId(request);
    if (previousId) {
      await sessions(db).deleteOne({ _id: previousId });
    }
    const token = randomBytes(32).toString('base64url');
    await sessions(db).insertOne({
      _id: hashToken(token),
      userId: user._id,
      expiresAt: new Date(now().getTime() + sessionLifetime),
    });

    response.cookie(cookieName, token, { ...cookieOptions(request, secureCookies), maxAge: sessionLifetime });
    response.json({ user: publicUser(user) });
  });

  router.get('/me', requireSession, (_request, response: Response<unknown, SessionLocals>) => {
    response.json({ user: publicUser(response.locals.user) });
  });

  router.post('/logout', async (request, response) => {
    const id = sessionId(request);
    if (id) {
      await sessions(db).deleteOne({ _id: id });
    }
    response.clearCookie(cookieName, cookieOptions(request, secureCookies));
    response.sendStatus(204);
  });

  return { router, requireSession };
}
