import assert from 'node:assert/strict';
import { readdir } from 'node:fs/promises';
import { test } from 'node:test';
import { ObjectId } from 'mongodb';
import { runDocumentMaintenance, trashLifetime } from '../src/documents/lifecycle.js';
import { documentsCollection } from '../src/documents/policy.js';
import { createDocumentStorage } from '../src/documents/storage.js';
import { usersCollection } from '../src/identity/users.js';
import { loginAs } from './helpers/demoSession.js';
import { openTestApp } from './helpers/testApp.js';

type Request = Awaited<ReturnType<typeof openTestApp>>['request'];
type Cookie = { Cookie: string };
type Brief = { id: string; filename: string; size: number; deletedBy?: string; deletedAt?: string;
  actions: { download: boolean; version: boolean; manage: boolean } };

function send(request: Request, headers: Cookie, method: string, path: string, body?: Record<string, unknown>) {
  return request('/api' + path, {
    method,
    headers: body ? { ...headers, 'Content-Type': 'application/json' } : headers,
    body: body && JSON.stringify(body),
  });
}

async function file(request: Request, headers: Cookie, filename: string, text: string, path = '/documents') {
  const body = new FormData();
  body.append('file', new Blob([text]), filename);
  return request('/api' + path, { method: 'POST', headers, body });
}

async function create(request: Request, headers: Cookie, filename = 'Roadmap.txt', bytes = 'version one') {
  const result = await file(request, headers, filename, bytes);
  assert.equal(result.status, 201, await result.clone().text());
  return '/documents/' + (await result.json()).document.id;
}

async function list(request: Request, headers: Cookie, query = '') {
  const result = await send(request, headers, 'GET', '/documents' + query);
  assert.equal(result.status, 200);
  return await result.json() as { total: number; documents: Brief[]; canUpload: boolean };
}

test('individual and group grants scope search, counts, direct downloads, and versions by role', async (context) => {
  const { db, request } = await openTestApp(context);
  const [admin, owner, editor, viewer] = await Promise.all([
    loginAs(request, 'alice'), loginAs(request, 'bob'), loginAs(request, 'charlie'), loginAs(request, 'david'),
  ]);
  const charlie = await usersCollection(db).findOne({ username: 'charlie' });
  const david = await usersCollection(db).findOne({ username: 'david' });
  assert.ok(charlie && david);
  const document = await create(request, owner.headers, 'Roadmap[2026].txt');
  await create(request, owner.headers, 'private.csv', 'name,value\nprivate,1\n');
  const editorGrant = document + '/grants/users/' + charlie._id;
  const viewerGrant = document + '/grants/users/' + david._id;
  const versions = document + '/versions';
  assert.equal((await list(request, editor.headers, '?q=Roadmap')).total, 0);
  assert.equal((await list(request, admin.headers)).total, 2);
  assert.equal((await send(request, editor.headers, 'GET', versions)).status, 404);
  assert.equal((await send(request, editor.headers, 'PUT', editorGrant, { level: 'view' })).status, 404);
  assert.equal((await send(request, owner.headers, 'PUT', editorGrant, { level: 'edit' })).status, 403);
  assert.equal((await send(request, admin.headers, 'PUT', viewerGrant, { level: 'edit' })).status, 403);
  assert.equal((await send(request, owner.headers, 'PUT', editorGrant, { level: 'view' })).status, 204);
  const visible = await list(request, editor.headers, '?q=ROADMAP%5B2026%5D&type=txt');
  assert.equal(visible.total, 1);
  assert.equal(visible.documents[0].filename, 'Roadmap[2026].txt');
  assert.equal((await list(request, editor.headers, '?type=csv')).total, 0);
  assert.equal((await send(request, editor.headers, 'GET', versions)).status, 200);
  assert.equal((await file(request, editor.headers, 'new.txt', 'view-only denied', versions)).status, 403);

  const deniedGroup = await send(request, editor.headers, 'POST', '/admin/groups', { name: 'Denied' });
  assert.equal(deniedGroup.status, 403);
  assert.equal((await send(request, viewer.headers, 'GET', '/admin/groups')).status, 403);
  const group = await send(request, admin.headers, 'POST', '/admin/groups', { name: 'Team' });
  assert.equal(group.status, 201, await group.clone().text());
  const { group: { id } } = await group.json();
  const member = '/admin/groups/' + id + '/members/';
  assert.equal((await send(request, editor.headers, 'PUT', member + charlie._id)).status, 403);
  assert.equal((await send(request, admin.headers, 'PUT', member + charlie._id)).status, 200);
  assert.equal((await send(request, admin.headers, 'PUT', member + david._id)).status, 200);
  const groupGrant = document + '/grants/groups/' + id;
  assert.equal((await send(request, owner.headers, 'PUT', groupGrant, { level: 'edit' })).status, 403);
  assert.equal((await send(request, admin.headers, 'PUT', groupGrant, { level: 'edit' })).status, 204);
  assert.equal(await (await send(request, viewer.headers, 'GET', document + '/download')).text(), 'version one');
  assert.equal((await file(request, viewer.headers, 'new.txt', 'viewer denied', versions)).status, 403);
  assert.equal((await send(request, editor.headers, 'DELETE', document)).status, 403);
  assert.equal((await file(request, editor.headers, 'updated.txt', 'version two', versions)).status, 201);

  const history = await (await send(request, editor.headers, 'GET', versions)).json();
  assert.equal(history.versions.length, 2);
  assert.equal(history.versions[0].uploader, 'Charlie');
  const earlier = versions + '/' + history.versions[1].id + '/download';
  assert.equal(await (await send(request, editor.headers, 'GET', earlier)).text(), 'version one');
  assert.equal((await send(request, admin.headers, 'DELETE', member + david._id)).status, 200);
  assert.equal((await list(request, viewer.headers)).total, 0);
  assert.equal((await send(request, viewer.headers, 'GET', earlier)).status, 404);
  assert.equal((await send(request, admin.headers, 'DELETE', member + charlie._id)).status, 200);
  assert.equal((await file(request, editor.headers, 'new.txt', 'denied after removal', versions)).status, 403);
  assert.equal((await list(request, editor.headers)).total, 1);
  assert.equal((await send(request, owner.headers, 'DELETE', editorGrant)).status, 204);
  assert.equal((await send(request, editor.headers, 'GET', earlier)).status, 404);
});

test('role updates change existing sessions immediately while preserving ownership and grants', async (context) => {
  const { db, request } = await openTestApp(context);
  const [alice, bob, david] = await Promise.all([loginAs(request, 'alice'), loginAs(request, 'bob'), loginAs(request, 'david')]);
  const users = usersCollection(db);
  const owner = await users.findOne({ username: 'bob' });
  const viewer = await users.findOne({ username: 'david' });
  assert.ok(owner && viewer);
  const document = await create(request, bob.headers);
  const target = '/admin/users/' + owner._id + '/role';
  assert.equal((await send(request, bob.headers, 'PATCH', target, { role: 'admin' })).status, 403);
  assert.equal((await send(request, david.headers, 'PATCH', target, { role: 'admin' })).status, 403);
  assert.equal((await send(request, bob.headers, 'PUT', document + '/grants/users/' + viewer._id, { level: 'view' })).status, 204);
  assert.equal((await send(request, alice.headers, 'PATCH', target, { role: 'viewer' })).status, 200);
  assert.equal((await list(request, bob.headers)).canUpload, false);
  assert.equal((await list(request, bob.headers)).total, 1);
  assert.equal((await list(request, david.headers)).total, 1);
  assert.equal((await file(request, bob.headers, 'denied.txt', 'no')).status, 403);
  assert.equal((await send(request, bob.headers, 'DELETE', document)).status, 403);
  assert.equal((await send(request, alice.headers, 'PATCH', target, { role: 'editor' })).status, 200);
  assert.equal((await list(request, bob.headers)).canUpload, true);
  assert.equal((await file(request, bob.headers, 'version.txt', 'yes', document + '/versions')).status, 201);
});

test('trash exposes shared deletion details, restores versions and grants, and purges after seven days', async (context) => {
  const { clock, db, directory, request } = await openTestApp(context);
  const [alice, bob, charlie, david] = await Promise.all([
    loginAs(request, 'alice'), loginAs(request, 'bob'), loginAs(request, 'charlie'), loginAs(request, 'david'),
  ]);
  const viewer = await usersCollection(db).findOne({ username: 'david' });
  assert.ok(viewer);
  const document = await create(request, bob.headers);
  const version = await file(request, bob.headers, 'same-type.txt', 'second version', document + '/versions');
  assert.equal(version.status, 201);
  assert.equal((await send(request, bob.headers, 'PUT', document + '/grants/users/' + viewer._id, { level: 'view' })).status, 204);
  assert.equal((await send(request, bob.headers, 'DELETE', document)).status, 204);
  assert.equal((await list(request, david.headers)).total, 0);
  const shared = await list(request, david.headers, '?view=trash');
  assert.equal(shared.total, 1);
  assert.equal(shared.documents[0].deletedBy, 'Bob');
  assert.equal(shared.documents[0].deletedAt, clock.now().toISOString());
  assert.deepEqual(shared.documents[0].actions, { download: false, version: false, manage: false });
  assert.equal((await list(request, charlie.headers, '?view=trash')).total, 0);
  assert.equal((await send(request, david.headers, 'GET', document + '/download?view=trash')).status, 403);
  assert.equal((await send(request, david.headers, 'POST', document + '/restore')).status, 403);
  assert.equal(await (await send(request, alice.headers, 'GET', document + '/download?view=trash')).text(), 'second version');
  assert.equal((await send(request, bob.headers, 'POST', document + '/restore')).status, 204);
  assert.equal((await list(request, david.headers)).total, 1);
  assert.equal((await (await send(request, david.headers, 'GET', document + '/versions')).json()).versions.length, 2);
  assert.equal((await send(request, alice.headers, 'DELETE', document)).status, 204);
  clock.advance(trashLifetime - 1);
  await runDocumentMaintenance(db, createDocumentStorage(directory), clock.now());
  assert.equal((await readdir(directory)).length, 2);
  clock.advance(1);
  await runDocumentMaintenance(db, createDocumentStorage(directory), clock.now());
  const renewedAdmin = await loginAs(request, 'alice');
  assert.equal((await list(request, renewedAdmin.headers, '?view=trash')).total, 0);
  assert.deepEqual(await readdir(directory), []);

  const renewedOwner = await loginAs(request, 'bob');
  const second = await create(request, renewedOwner.headers, 'manual.txt');
  assert.equal((await send(request, renewedOwner.headers, 'DELETE', second)).status, 204);
  assert.equal((await send(request, renewedOwner.headers, 'DELETE', second + '/purge')).status, 204);
  assert.deepEqual(await readdir(directory), []);
});

test('temporary links pin one version and enforce creator rights, revocation, expiry, and trash', async (context) => {
  const { clock, request } = await openTestApp(context);
  const [bob, david] = await Promise.all([loginAs(request, 'bob'), loginAs(request, 'david')]);
  const document = await create(request, bob.headers);
  const issue = async () => {
    const result = await send(request, bob.headers, 'POST', document + '/links', { minutes: 15 });
    assert.equal(result.status, 201, await result.clone().text());
    const { path, id } = await result.json();
    return { id, endpoint: '/api/public/links/' + path.split('/').pop() };
  };
  assert.equal((await send(request, david.headers, 'POST', document + '/links', { minutes: 15 })).status, 404);
  assert.equal((await send(request, bob.headers, 'POST', document + '/links', { minutes: 12 })).status, 400);
  const revoked = await issue();
  await file(request, bob.headers, 'new.txt', 'version two', document + '/versions');
  assert.equal(await (await request(revoked.endpoint + '/content')).text(), 'version one');
  assert.equal((await request(revoked.endpoint + '/content', { method: 'POST' })).status, 404);
  assert.equal((await request('/api/documents')).status, 401);
  assert.equal((await send(request, bob.headers, 'DELETE', document + '/links/' + revoked.id)).status, 204);
  assert.match((await (await request(revoked.endpoint)).json()).error, /revoked/u);
  const expired = await issue();
  clock.advance(15 * 60_000);
  const access = await request(expired.endpoint + '/content');
  assert.equal(access.status, 410);
  assert.match((await access.json()).error, /expired/u);
  const trashed = await issue();
  assert.equal((await send(request, bob.headers, 'DELETE', document)).status, 204);
  assert.equal((await send(request, bob.headers, 'POST', document + '/restore')).status, 204);
  assert.equal((await request(trashed.endpoint + '/content')).status, 410);
});

test('overlapping version uploads preserve both files and clean stale reservations', async (context) => {
  const { clock, db, directory, request } = await openTestApp(context);
  const [bob, alice] = await Promise.all([loginAs(request, 'bob'), loginAs(request, 'alice')]);
  const document = await create(request, bob.headers);
  const ready = Promise.withResolvers<void>();
  const release = Promise.withResolvers<void>();
  let begun = 0;
  function overlappingUpload(headers: Cookie, content: string) {
    const body = new ReadableStream({
      async start(controller) {
        const encode = (value: string) => new TextEncoder().encode(value);
        controller.enqueue(encode('--test-boundary\r\nContent-Disposition: form-data; name="file"; filename="version.txt"\r\n\r\nversion '));
        if (++begun === 2) ready.resolve();
        await release.promise;
        controller.enqueue(encode(content + '\r\n--test-boundary--\r\n'));
        controller.close();
      },
    });
    const options: RequestInit & { duplex: 'half' } = {
      method: 'POST', body, duplex: 'half', headers: { ...headers, 'Content-Type': 'multipart/form-data; boundary=test-boundary' },
    };
    return request('/api' + document + '/versions', options);
  }
  const first = overlappingUpload(bob.headers, 'two');
  const second = overlappingUpload(alice.headers, 'three');
  await ready.promise;
  release.resolve();
  const results = await Promise.all([first, second]);
  assert.deepEqual(results.map(({ status }) => status), [201, 201]);
  const { versions } = await (await send(request, bob.headers, 'GET', document + '/versions')).json();
  const content = await Promise.all(versions.map(async ({ id }: { id: string }) =>
    (await send(request, bob.headers, 'GET', document + '/versions/' + id + '/download')).text()));
  assert.deepEqual(content.sort(), ['version one', 'version three', 'version two']);
  assert.equal(new Set(versions.map(({ id }: { id: string }) => id)).size, 3);

  const storage = createDocumentStorage(directory);
  const records = documentsCollection(db);
  const record = await records.findOne({ _id: new ObjectId(document.split('/').pop()) });
  assert.ok(record);
  const pending = { ...record.versions[0], id: new ObjectId(), fileKey: '2ed2874e-66af-45e4-92c0-93ab25c68c16' };
  await records.updateOne({ _id: record._id }, { $push: { pendingVersions: pending } });
  await storage.write(pending.fileKey, Buffer.from('interrupted upload'));
  assert.equal((await readdir(directory)).length, 4);
  clock.advance(15 * 60_000);
  await runDocumentMaintenance(db, storage, clock.now());
  assert.equal((await readdir(directory)).length, 3);
  assert.deepEqual((await records.findOne({ _id: record._id }))?.pendingVersions, []);
});
