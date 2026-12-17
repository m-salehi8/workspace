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

    const blockedArchServer = await fetch(`${base}/architect-server.js`);
    assert.equal(blockedArchServer.status, 404);

    const missing = await fetch(`${base}/does-not-exist.html`);
    assert.equal(missing.status, 404);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

test('POST /api/architect validates input and returns structured proposals from runner', async () => {
  const mockRunner = async ({ messages, lang }) => {
    if (!Array.isArray(messages) || !messages.length) {
      const err = new Error('Missing prompt');
      err.statusCode = 400;
      err.code = 'INVALID_INPUT';
      throw err;
    }
    return {
      reply: lang === 'en' ? 'Proposed a QA room.' : 'اتاق کنترل کیفیت پیشنهاد شد.',
      analysis: {
        detectedIntent: 'room',
        summary: 'QA room blueprint',
        suggestedFollowUps: ['Add Sentry bot'],
      },
      proposals: [
        {
          id: 'p-qa',
          kind: 'room',
          title: 'QA Room',
          rationale: 'Automates release verification',
          room: {
            title: 'QA Room',
            role: 'Code & release audits',
            theme: 'emerald',
            tools: [{ name: 'GitHub PR Bot', desc: 'Reviews PRs', kind: 'qa.audit', accessory: 'stylus' }],
          },
        },
      ],
    };
  };

  const app = createApp({ architectRunner: mockRunner });
  const server = await new Promise((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });
  const { port } = server.address();
  const base = `http://127.0.0.1:${port}`;

  try {
    const okRes = await fetch(`${base}/api/architect`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        lang: 'en',
        messages: [{ role: 'user', text: 'Build a QA room' }],
        context: { hasWorkspace: false },
      }),
    });
    assert.equal(okRes.status, 200);
    const okJson = await okRes.json();
    assert.equal(okJson.ok, true);
    assert.equal(okJson.proposals[0].kind, 'room');
    assert.equal(okJson.proposals[0].room.title, 'QA Room');

    const badRes = await fetch(`${base}/api/architect`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ lang: 'en', messages: [] }),
    });
    assert.equal(badRes.status, 400);
    const badJson = await badRes.json();
    assert.equal(badJson.ok, false);
    assert.equal(badJson.code, 'INVALID_INPUT');
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
