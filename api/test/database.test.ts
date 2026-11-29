import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createApp } from '../src/app.js';
import { connectToDatabase, readDatabaseConfig } from '../src/database.js';
import { openTestDatabase } from './helpers/testDatabase.js';

test('API configuration requires an explicit URI and valid database name', async () => {
  const uri = 'mongodb://127.0.0.1:27017';
  assert.throws(() => readDatabaseConfig({}), /MONGODB_URI is required/);
  assert.throws(() => readDatabaseConfig({ MONGODB_URI: uri }), /MONGODB_DATABASE is required/);
  const environment = { MONGODB_URI: uri, MONGODB_DATABASE: 'datastride.demo' };
  assert.throws(() => readDatabaseConfig(environment), /MONGODB_DATABASE must be a valid/);

  const config = readDatabaseConfig({ ...environment, MONGODB_DATABASE: 'datastride' });
  assert.deepEqual(config, { uri, name: 'datastride' });
  await assert.rejects(
    connectToDatabase({ ...config, uri: 'invalid://placeholder' }),
    { message: 'Invalid MongoDB connection URI. Check the scheme, host, and connection options.' },
  );
});

test('an Express app uses its isolated test database without sharing records with another run', async (context) => {
  const first = await openTestDatabase();
  context.after(() => first.close());
  const second = await openTestDatabase();
  context.after(() => second.close());

  const app = createApp(first.db);
  assert.equal(app.locals.db, first.db);
  assert.match(first.db.databaseName, /^datastride_test_/);
  assert.notEqual(first.db.databaseName, second.db.databaseName);

  const { insertedId } = await first.db.collection('probes').insertOne({ message: 'test record' });
  assert.equal((await first.db.collection('probes').findOne({ _id: insertedId }))?.message, 'test record');
  assert.equal(await second.db.collection('probes').findOne({ _id: insertedId }), null);
});
