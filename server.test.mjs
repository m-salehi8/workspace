import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { createApp, isBlockedPath } = require('./server.js');

test('isBlockedPath blocks sensitive and internal project files', () => {
  assert.equal(isBlockedPath('/package.json'), true);
  assert.equal(isBlockedPath('/server.js'), true);
  assert.equal(isBlockedPath('/.env'), true);
  assert.equal(isBlockedPath('/node_modules/express/package.json'), true);
  assert.equal(isBlockedPath('/metadata.json'), true);
  assert.equal(isBlockedPath('/'), false);
  assert.equal(isBlockedPath('/index.html'), false);
  assert.equal(isBlockedPath('/desk.html'), false);
  assert.equal(isBlockedPath('/assets/assistant.webp'), false);
});

test('Express server serves app pages and blocks internal files', async () => {
  const app = createApp();
  const server = await new Promise((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });
  const { port } = server.address();
  const base = `http://127.0.0.1:${port}`;

  try {
    const rootRes = await fetch(`${base}/`);
    assert.equal(rootRes.status, 200);
    assert.match(rootRes.headers.get('content-type') || '', /text\/html/);
    const rootHtml = await rootRes.text();
    assert.match(rootHtml, /دفتر سه‌بعدی سازمان/);

    const deskRes = await fetch(`${base}/desk.html?demo=office`);
    assert.equal(deskRes.status, 200);
    assert.match(deskRes.headers.get('content-type') || '', /text\/html/);
    const deskHtml = await deskRes.text();
    assert.match(deskHtml, /workflow-engine\.js/);
    assert.match(deskHtml, /desk-app\.js/);
    assert.doesNotMatch(deskHtml, /catalog\.js/);

    const assetRes = await fetch(`${base}/assets/assistant.webp`);
    assert.equal(assetRes.status, 200);

    const jsRes = await fetch(`${base}/catalog.js`);
    assert.equal(jsRes.status, 200);

    const blockedPkg = await fetch(`${base}/package.json`);
    assert.equal(blockedPkg.status, 404);

    const blockedServer = await fetch(`${base}/server.js`);
    assert.equal(blockedServer.status, 404);

    const missing = await fetch(`${base}/does-not-exist.html`);
    assert.equal(missing.status, 404);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
