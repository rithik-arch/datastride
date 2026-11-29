import assert from 'node:assert/strict';
import { demoAccounts } from '../../src/identity/seed.js';
import { openTestApp } from './testApp.js';

export async function loginAs(request: Awaited<ReturnType<typeof openTestApp>>['request'], username: typeof demoAccounts[number]['username']) {
  const account = demoAccounts.find((candidate) => candidate.username === username);
  assert.ok(account);
  const response = await request('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password: account.password }),
  });
  assert.equal(response.status, 200);
  const setCookie = response.headers.get('set-cookie');
  assert.ok(setCookie);
  const cookie = setCookie.split(';', 1)[0];
  return { response, setCookie, headers: { Cookie: cookie } };
}
