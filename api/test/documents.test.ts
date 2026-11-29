import assert from 'node:assert/strict';
import { readdir } from 'node:fs/promises';
import { test } from 'node:test';
import { ObjectId } from 'mongodb';
import { canAddVersion, canGrantAccess, canManageDocument, documentsCollection, getGroupIds, visibleActiveDocuments } from '../src/documents/policy.js';
import { usersCollection } from '../src/identity/users.js';
import { loginAs } from './helpers/demoSession.js';
import { openTestApp } from './helpers/testApp.js';

type TestRequest = Awaited<ReturnType<typeof openTestApp>>['request'];

function upload(request: TestRequest, headers: HeadersInit, filename: string, bytes: Uint8Array<ArrayBuffer> | string) {
  const form = new FormData();
  form.append('file', new Blob([bytes]), filename);
  return request('/api/documents', { method: 'POST', headers, body: form });
}

test('private PDF, CSV, and TXT uploads round-trip with metadata and byte-identical downloads', async (context) => {
  const { clock, db, directory, request } = await openTestApp(context);
  const bob = await loginAs(request, 'bob');
  const alice = await loginAs(request, 'alice');
  const { user: { id: ownerId } } = await bob.response.json();
  const files = [
    ['brief.pdf', '%PDF-1.7\n%%EOF\n', 'pdf', 'application/pdf'],
    ['résumé.csv', 'name,note\nAlice,"One, two"\n', 'csv', 'text/csv; charset=utf-8'],
    ['notes.TXT', 'Café\nSecond line\n', 'txt', 'text/plain; charset=utf-8'],
    ['empty.txt', '', 'txt', 'text/plain; charset=utf-8'],
  ];

  for (const [filename, contents, type, mediaType] of files) {
    const uploaded = await upload(request, bob.headers, filename, contents);
    assert.equal(uploaded.status, 201, JSON.stringify(await uploaded.clone().json()));
    const { document } = await uploaded.json();
    assert.match(document.id, /^[a-f0-9]{24}$/u);
    assert.deepEqual(document, {
      id: document.id, ownerId, filename, type, size: Buffer.byteLength(contents),
      createdAt: clock.now().toISOString(), updatedAt: clock.now().toISOString(),
    });

    for (const headers of [bob.headers, alice.headers]) {
      const downloaded = await request(`/api/documents/${document.id}/download`, { headers });
      assert.equal(downloaded.status, 200);
      assert.equal(downloaded.headers.get('content-type'), mediaType);
      assert.match(downloaded.headers.get('content-disposition') ?? '', /^attachment;/u);
      assert.equal(downloaded.headers.get('x-content-type-options'), 'nosniff');
      assert.equal(downloaded.headers.get('cache-control'), 'no-store');
      assert.deepEqual(Buffer.from(await downloaded.arrayBuffer()), Buffer.from(contents));
    }
    const record = await documentsCollection(db).findOne({ _id: new ObjectId(document.id) });
    assert.ok(record);
    assert.equal((await request(`/storage/documents/${record.versions[0].fileKey}`)).status, 404);
  }
  assert.equal((await readdir(directory)).length, files.length);
});

test('the 5 MB boundary is inclusive and invalid or forbidden uploads leave no files', async (context) => {
  const { db, directory, request } = await openTestApp(context);
  const alice = await loginAs(request, 'alice');
  const david = await loginAs(request, 'david');
  const valid = await upload(request, alice.headers, 'limit.txt', new Uint8Array(5_000_000).fill(65));
  assert.equal(valid.status, 201, JSON.stringify(await valid.clone().json()));
  assert.equal((await valid.json()).document.size, 5_000_000);

  const invalid = [
    ['wrong.png', 'text pretending to be an image', 415],
    ['wrong.pdf', 'no PDF signature', 400],
    ['wrong.csv', 'header,header\n"unclosed', 400],
    ['binary.txt', new Uint8Array([0, 1, 2, 3]), 400],
    ['invalid-utf8.txt', new Uint8Array([0xc3, 0x28]), 400],
    ['over.txt', new Uint8Array(5_000_001).fill(65), 413],
  ] as const;
  for (const [filename, contents, status] of invalid) {
    const result = await upload(request, alice.headers, filename, contents);
    assert.equal(result.status, status, filename);
    assert.equal(typeof (await result.json()).error, 'string');
  }
  assert.equal((await upload(request, {}, 'denied.txt', 'anonymous')).status, 401);
  assert.equal((await upload(request, david.headers, 'denied.txt', 'viewer')).status, 403);

  const doubleUpload = new FormData();
  doubleUpload.append('file', new Blob(['first']), 'first.txt');
  doubleUpload.append('file', new Blob(['second']), 'second.txt');
  const duplicate = await request('/api/documents', { method: 'POST', headers: alice.headers, body: doubleUpload });
  assert.equal(duplicate.status, 400);
  assert.equal(await documentsCollection(db).countDocuments(), 1);
  assert.equal((await readdir(directory)).length, 1);
});

test('hidden identifiers match missing identifiers and grant changes are read on the next request', async (context) => {
  const { db, request } = await openTestApp(context);
  const users = usersCollection(db);
  const [bob, charlie, david] = await Promise.all([
    users.findOne({ username: 'bob' }), users.findOne({ username: 'charlie' }), users.findOne({ username: 'david' }),
  ]);
  assert.ok(bob && charlie && david);
  const owner = await loginAs(request, 'bob');
  const editor = await loginAs(request, 'charlie');
  const viewer = await loginAs(request, 'david');
  const uploaded = await upload(request, owner.headers, 'private.txt', 'owner content');
  assert.equal(uploaded.status, 201);
  const { document: { id } } = await uploaded.json();
  const documentId = new ObjectId(id);
  const path = `/api/documents/${id}/download`;
  const hidden = await request(path, { headers: editor.headers });
  const missing = await request(`/api/documents/${new ObjectId()}/download`, { headers: editor.headers });
  const malformed = await request('/api/documents/invalid-id/download', { headers: editor.headers });
  assert.equal(hidden.status, 404);
  assert.equal(missing.status, 404);
  assert.equal(malformed.status, 404);
  const expected = await hidden.json();
  assert.deepEqual(await missing.json(), expected);
  assert.deepEqual(await malformed.json(), expected);
  assert.equal((await request(path)).status, 401);

  const documents = documentsCollection(db);
  assert.equal(await documents.countDocuments(await visibleActiveDocuments(db, charlie)), 0);
  const group = await db.collection('groups').insertOne({ memberIds: [david._id] });
  await documents.updateOne({ _id: documentId }, { $set: {
    directGrants: [{ recipientId: charlie._id, level: 'edit' }],
    groupGrants: [{ recipientId: group.insertedId, level: 'edit' }],
  } });
  assert.equal(await documents.countDocuments(await visibleActiveDocuments(db, charlie)), 1);
  assert.equal((await request(path, { headers: editor.headers })).status, 200);
  assert.equal((await request(path, { headers: viewer.headers })).status, 200);
  const record = await documents.findOne({ _id: documentId });
  assert.ok(record);
  assert.equal(canManageDocument(bob, record), true);
  assert.equal(canManageDocument(charlie, record), false);
  assert.equal(canGrantAccess(bob, record, charlie.role, 'view'), true);
  assert.equal(canGrantAccess(bob, record, charlie.role, 'edit'), false);
  assert.equal(canAddVersion(charlie, record, []), true);
  assert.equal(canAddVersion(david, record, await getGroupIds(db, david._id)), false);

  await db.collection('groups').updateOne({ _id: group.insertedId }, { $set: { memberIds: [] } });
  assert.equal((await request(path, { headers: viewer.headers })).status, 404);
  assert.equal((await request(path, { headers: editor.headers })).status, 200);
});

test('a definite metadata publish failure removes both the staged bytes and pending document', async (context) => {
  const { db, directory, request } = await openTestApp(context);
  const bob = await loginAs(request, 'bob');
  await db.command({ collMod: 'documents', validator: { state: { $in: ['pending', 'uploadFailed'] } } });
  const result = await upload(request, bob.headers, 'failed.txt', 'bytes that must be removed');
  assert.equal(result.status, 503);
  assert.equal(await documentsCollection(db).countDocuments(), 0);
  assert.deepEqual(await readdir(directory), []);
});
