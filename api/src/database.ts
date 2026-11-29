import { MongoClient, MongoServerError, type Db } from 'mongodb';

type DatabaseConfig = {
  uri: string;
  name: string;
};

export type DatabaseConnection = {
  db: Db;
  close: () => Promise<void>;
};

export function readDatabaseConfig(environment = process.env): DatabaseConfig {
  const uri = environment.MONGODB_URI?.trim();
  if (!uri) {
    throw new Error('MONGODB_URI is required.');
  }

  const name = environment.MONGODB_DATABASE?.trim();
  if (!name) {
    throw new Error('MONGODB_DATABASE is required.');
  }
  if (Buffer.byteLength(name) >= 64 || /[/\\. "$\u0000]/u.test(name)) {
    throw new Error('MONGODB_DATABASE must be a valid MongoDB database name under 64 bytes.');
  }

  return { uri, name };
}

export async function connectToDatabase({ uri, name }: DatabaseConfig): Promise<DatabaseConnection> {
  let client: MongoClient;
  try {
    client = new MongoClient(uri, { serverSelectionTimeoutMS: 5_000 });
  } catch {
    throw new Error('Invalid MongoDB connection URI. Check the scheme, host, and connection options.');
  }

  try {
    const db = client.db(name);
    await db.command({ ping: 1 }, { timeoutMS: 5_000 });
    return { db, close: () => client.close() };
  } catch (error) {
    await client.close();
    if (error instanceof MongoServerError && error.code === 18) {
      throw new Error('MongoDB authentication failed. Check the credentials and authentication database.');
    }
    throw new Error('Could not reach MongoDB. Check that the server is running and the connection settings are correct.');
  }
}
