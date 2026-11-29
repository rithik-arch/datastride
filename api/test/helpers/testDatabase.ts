import { randomUUID } from 'node:crypto';
import { connectToDatabase, type DatabaseConnection } from '../../src/database.js';

export async function openTestDatabase(): Promise<DatabaseConnection> {
  const uri = process.env.MONGODB_TEST_URI?.trim();
  if (!uri) {
    throw new Error('MONGODB_TEST_URI is required for MongoDB integration tests.');
  }

  const name = `datastride_test_${randomUUID()}`;
  const connection = await connectToDatabase({ uri, name });
  return {
    db: connection.db,
    async close() {
      try {
        await connection.db.dropDatabase();
      } finally {
        await connection.close();
      }
    },
  };
}
