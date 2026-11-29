import { once } from 'node:events';
import { createApp } from './app.js';
import { connectToDatabase, readDatabaseConfig } from './database.js';
import { initializeDocuments, runDocumentMaintenance } from './documents/lifecycle.js';
import { initializeLinks } from './documents/links.js';
import { createDocumentStorage } from './documents/storage.js';
import { initializeGroups } from './identity/admin.js';
import { initializeSessions } from './identity/session.js';

const host = '127.0.0.1';
const port = 3000;

async function startServer() {
  const database = await connectToDatabase(readDatabaseConfig());

  try {
    await Promise.all([
      initializeSessions(database.db), initializeGroups(database.db), initializeDocuments(database.db),
      initializeLinks(database.db),
    ]);
    const storage = createDocumentStorage(process.env.DOCUMENT_STORAGE_DIR);
    const app = createApp(database.db, {
      secureCookies: process.env.COOKIE_SECURE === 'true',
      storage,
    });
    const server = app.listen(port, host);
    await once(server, 'listening');
    console.log(`Datastride API listening at http://${host}:${port}`);

    let runningMaintenance = false;
    const maintain = async () => {
      if (runningMaintenance) {
        return;
      }
      runningMaintenance = true;
      try {
        await runDocumentMaintenance(database.db, storage, new Date());
      } catch {
        console.error('Document cleanup failed and will retry in one minute.');
      } finally {
        runningMaintenance = false;
      }
    };
    const timer = setInterval(() => void maintain(), 60_000).unref();
    void maintain();

    const stopServer = () => {
      clearInterval(timer);
      if (server.listening) {
        server.close(() => {
          void database.close().catch(() => {
            console.error('Could not close the MongoDB connection cleanly.');
            process.exitCode = 1;
          });
        });
      }
    };
    process.on('SIGINT', stopServer);
    process.on('SIGTERM', stopServer);
  } catch (error) {
    await database.close();
    throw error;
  }
}

void startServer().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : 'Unexpected error.';
  console.error(`API startup failed. ${message}`);
  process.exitCode = 1;
});
