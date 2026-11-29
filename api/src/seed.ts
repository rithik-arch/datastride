import { connectToDatabase, readDatabaseConfig } from './database.js';
import { seedDemoUsers } from './identity/seed.js';

async function seed() {
  const database = await connectToDatabase(readDatabaseConfig());
  try {
    await seedDemoUsers(database.db);
    console.log('Demo accounts are ready. See README.md for credentials.');
  } finally {
    await database.close();
  }
}

void seed().catch((error: unknown) => {
  if (error instanceof Error && error.constructor === Error) {
    console.error(`Demo seed failed. ${error.message}`);
  } else {
    console.error('Demo seed failed. Check the database configuration and write permissions.');
  }
  process.exitCode = 1;
});
