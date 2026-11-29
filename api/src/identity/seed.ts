import type { Db } from 'mongodb';
import { hashPassword, type Role, usersCollection } from './users.js';

export const demoAccounts = [
  { username: 'alice', name: 'Alice', role: 'admin', password: 'Alice-Demo-2026' },
  { username: 'bob', name: 'Bob', role: 'editor', password: 'Bob-Demo-2026' },
  { username: 'charlie', name: 'Charlie', role: 'editor', password: 'Charlie-Demo-2026' },
  { username: 'david', name: 'David', role: 'viewer', password: 'David-Demo-2026' },
] as const satisfies readonly { username: string; name: string; role: Role; password: string }[];

export async function seedDemoUsers(db: Db) {
  const users = usersCollection(db);
  await users.createIndex({ username: 1 }, { unique: true });

  for (const { username, name, role, password } of demoAccounts) {
    if (await users.findOne({ username }, { projection: { _id: 1 } })) {
      continue;
    }
    await users.updateOne(
      { username },
      { $setOnInsert: { username, name, role, password: await hashPassword(password) } },
      { upsert: true },
    );
  }
}
