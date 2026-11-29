import { once } from 'node:events';
import { mkdtemp, rm } from 'node:fs/promises';
import type { Server } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { TestContext } from 'node:test';
import { createApp } from '../../src/app.js';
import { initializeDocuments } from '../../src/documents/lifecycle.js';
import { initializeLinks } from '../../src/documents/links.js';
import { initializeGroups } from '../../src/identity/admin.js';
import { initializeSessions } from '../../src/identity/session.js';
import { seedDemoUsers } from '../../src/identity/seed.js';
import { openTestClock } from './testClock.js';
import { openTestDatabase } from './testDatabase.js';

export async function openTestApp(context: TestContext) {
  const database = await openTestDatabase();
  const clock = openTestClock();
  let directory: string | undefined;
  let server: Server | undefined;
  context.after(async () => {
    try {
      if (server?.listening) {
        const closed = once(server, 'close');
        server.close();
        server.closeAllConnections();
        await closed;
      }
    } finally {
      try {
        await database.close();
      } finally {
        if (directory) {
          await rm(directory, { recursive: true, force: true });
        }
      }
    }
  });

  directory = await mkdtemp(join(tmpdir(), 'datastride-files-'));
  await Promise.all([
    initializeSessions(database.db), initializeGroups(database.db), initializeDocuments(database.db), initializeLinks(database.db),
  ]);
  await seedDemoUsers(database.db);
  server = createApp(database.db, { now: clock.now, storageDirectory: directory }).listen(0, '127.0.0.1');
  await once(server, 'listening');
  const address = server.address();
  if (!address || typeof address === 'string') {
    throw new Error('The test server did not open a TCP port.');
  }

  const url = `http://127.0.0.1:${address.port}`;
  return { db: database.db, directory, clock, request: (path: string, init?: RequestInit) => fetch(url + path, init) };
}
