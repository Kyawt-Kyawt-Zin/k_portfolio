import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../server/app.js';
import { projects, filterProjects } from '../shared/content.js';

const valid = { name: 'Portfolio test', email: 'test@example.com', subject: 'General inquiry', message: 'This is a local automated test message.', website: '' };
async function withApp(options, callback) {
  const server = createApp(options).listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  const base = `http://127.0.0.1:${server.address().port}`;
  const post = (body, headers = {}) => fetch(`${base}/api/contact`, { method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(body) });
  try { await callback({ base, post }); } finally { await new Promise(resolve => server.close(resolve)); }
}
test('search combines category and technology and handles whitespace', () => {
  assert.deepEqual(filterProjects(projects, 'Full-stack', '  mysql ').map(p => p.id), ['golden-loom']);
  assert.equal(filterProjects(projects, 'Frontend', 'React').length, 0);
  assert.equal(filterProjects(projects).length, 6);
  assert.equal(new Set(projects.map(p => p.id)).size, projects.length);
});
test('project API is public and unconfigured contact never claims to send', async () => {
  await withApp({ env: {} }, async ({ base, post }) => {
    const health = await fetch(`${base}/api/health`); assert.equal(health.headers.get('x-content-type-options'), 'nosniff');
    assert.deepEqual(await health.json(), { ok: true, contactEnabled: false });
    const response = await fetch(`${base}/api/projects`); assert.equal((await response.json()).projects.length, 6);
    assert.equal((await post(valid)).status, 503);
    assert.equal((await fetch(`${base}/api/unknown`)).status, 404);
  });
});
test('valid contact invokes mail transport with fixed recipient and reply-to', async () => {
  let sent;
  await withApp({ env: { CONTACT_FROM: 'portfolio@example.com', CONTACT_TO: 'owner@example.com' }, transport: { sendMail: async data => { sent = data; return { accepted: ['owner@example.com'] }; } } }, async ({ post }) => {
    const response = await post(valid, { origin: 'http://localhost:4174' }); assert.equal(response.status, 200);
    assert.equal(sent.to, 'owner@example.com'); assert.equal(sent.replyTo, valid.email);
    assert.match(sent.text, /local automated test/); assert.equal(sent.html, undefined);
  });
});
test('invalid contact, header injection, cross-origin requests and honeypot are rejected', async () => {
  await withApp({ env: {}, transport: { sendMail: () => assert.fail('must not send') } }, async ({ post }) => {
    assert.equal((await post({ ...valid, email: 'invalid' })).status, 400);
    assert.equal((await post({ ...valid, message: 'short' })).status, 400);
    assert.equal((await post({ ...valid, name: 'Name\r\nBcc: attacker@example.com' })).status, 400);
    assert.equal((await post(valid, { origin: 'https://unrelated.example' })).status, 403);
    assert.equal((await post({ ...valid, website: 'spam' })).status, 400);
  });
});
test('SMTP rejection and exceptions produce an honest delivery error', async () => {
  for (const sendMail of [async () => ({ accepted: [] }), async () => { throw new Error('private SMTP diagnostic'); }]) {
    await withApp({ env: {}, transport: { sendMail } }, async ({ post }) => {
      const response = await post(valid); assert.equal(response.status, 502);
      assert.doesNotMatch(await response.text(), /private SMTP/);
    });
  }
});
test('rate limiter blocks repeat submissions', async () => {
  await withApp({ env: {} }, async ({ post }) => {
    for (let i = 0; i < 5; i++) assert.equal((await post(valid)).status, 503);
    assert.equal((await post(valid)).status, 429);
  });
});
test('oversized and malformed JSON fail safely', async () => {
  await withApp({ env: {} }, async ({ base, post }) => {
    assert.equal((await post({ ...valid, message: 'a'.repeat(10000) })).status, 413);
    const response = await fetch(`${base}/api/contact`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{' });
    assert.equal(response.status, 400); assert.match((await response.json()).error, /processed/);
  });
});
