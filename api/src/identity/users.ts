import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import type { Db, ObjectId } from 'mongodb';

export type Role = 'admin' | 'editor' | 'viewer';

export type UserIdentity = {
  _id: ObjectId;
  username: string;
  name: string;
  role: Role;
};

type PasswordHash = { salt: string; hash: string };
type UserRecord = UserIdentity & { password: PasswordHash };
const dummyPassword: PasswordHash = { salt: 'datastride-missing-user', hash: '00'.repeat(64) };

export function usersCollection(db: Db) {
  return db.collection<UserRecord>('users');
}

function deriveKey(password: string, salt: string): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(password, salt, 64, { N: 32_768, r: 8, p: 2, maxmem: 64 * 1024 * 1024 }, (error, key) => {
      if (error) {
        reject(error);
        return;
      }
      resolve(key);
    });
  });
}

export async function hashPassword(password: string): Promise<PasswordHash> {
  const salt = randomBytes(16).toString('hex');
  return { salt, hash: (await deriveKey(password, salt)).toString('hex') };
}

export async function authenticate(db: Db, username: string, password: string) {
  const user = await usersCollection(db).findOne({ username });
  const stored = user?.password ?? dummyPassword;
  const hash = await deriveKey(password, stored.salt);
  const expected = Buffer.from(stored.hash, 'hex');
  if (hash.length !== expected.length || !timingSafeEqual(hash, expected)) {
    return null;
  }

  return user;
}

export function publicUser({ _id, username, name, role }: UserIdentity) {
  return { id: _id.toHexString(), username, name, role };
}
