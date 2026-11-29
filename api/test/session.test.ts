import assert from 'node:assert/strict';
import { test } from 'node:test';
import { demoAccounts, seedDemoUsers } from '../src/identity/seed.js';
import { usersCollection } from '../src/identity/users.js';
import { loginAs } from './helpers/demoSession.js';
import { openTestApp } from './helpers/testApp.js';

test('all four demo accounts can sign in and the session exposes only public identity', async (context) => {
  const { db, request } = await openTestApp(context);
  const users = await usersCollection(db).find().toArray();
  assert.equal(users.length, 4);
  assert.equal(new Set(users.map(({ password }) => password.salt)).size, 4);

  for (const account of demoAccounts) {
    const stored = users.find(({ username }) => username === account.username);
    assert.ok(stored);
    assert.notEqual(stored.password.hash, account.password);
    const { headers, response, setCookie } = await loginAs(request, account.username);
    assert.match(setCookie, /; HttpOnly/u);
    assert.match(setCookie, /; SameSite=Strict/u);
    assert.match(setCookie, /; Max-Age=86400/u);

    const expected = { user: {
      id: stored._id.toHexString(), username: account.username, name: account.name, role: account.role,
    } };
    assert.deepEqual(await response.json(), expected);
    const current = await request('/api/auth/me', { headers });
    assert.equal(current.status, 200);
    assert.equal(current.headers.get('cache-control'), 'no-store');
    assert.deepEqual(await current.json(), expected);
    const session = await db.collection('sessions').findOne({ userId: stored._id });
    assert.ok(session);
    assert.notEqual(session._id, headers.Cookie.split('=')[1]);
  }
});

test('wrong credentials, absent sessions, and cross-site login requests are rejected', async (context) => {
  const { request } = await openTestApp(context);
  const missing = await request('/api/auth/me');
  assert.equal(missing.status, 401);
  const invalid = async (username: string) => request('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password: 'wrong password' }),
  });
  const wrongPassword = await invalid('bob');
  const unknownUser = await invalid('unknown');
  assert.equal(wrongPassword.status, 401);
  assert.equal(unknownUser.status, 401);
  assert.deepEqual(await wrongPassword.json(), await unknownUser.json());
  assert.equal(wrongPassword.headers.get('set-cookie'), null);

  const crossSite = await request('/api/auth/login', { method: 'POST', headers: { 'Sec-Fetch-Site': 'cross-site' } });
  assert.equal(crossSite.status, 403);
});

test('sign-out revokes the cookie and expired sessions fail before TTL cleanup', async (context) => {
  const { clock, db, request } = await openTestApp(context);
  const first = await loginAs(request, 'bob');
  const logout = await request('/api/auth/logout', { method: 'POST', headers: first.headers });
  assert.equal(logout.status, 204);
  assert.match(logout.headers.get('set-cookie') ?? '', /^datastride_session=;/u);
  assert.equal((await request('/api/auth/me', { headers: first.headers })).status, 401);

  const second = await loginAs(request, 'charlie');
  clock.advance(86_400_000);
  assert.equal((await request('/api/auth/me', { headers: second.headers })).status, 401);
  assert.equal(await db.collection('sessions').countDocuments(), 1);
});

test('re-seeding preserves existing identities and session reads the current role', async (context) => {
  const { db, request } = await openTestApp(context);
  const bob = await loginAs(request, 'bob');
  const users = usersCollection(db);
  const initial = await users.findOne({ username: 'bob' });
  assert.ok(initial);

  await users.updateOne({ _id: initial._id }, { $set: { role: 'viewer' } });
  await seedDemoUsers(db);
  assert.equal(await users.countDocuments(), 4);
  const current = await request('/api/auth/me', { headers: bob.headers });
  assert.deepEqual(await current.json(), {
    user: { id: initial._id.toHexString(), username: 'bob', name: 'Bob', role: 'viewer' },
  });
  assert.deepEqual((await users.findOne({ _id: initial._id }))?.password, initial.password);

  const upload = await request('/api/documents', { method: 'POST', headers: bob.headers });
  assert.equal(upload.status, 403);
});
