const express = require('express');
const path = require('node:path');
const { runArchitectTurn } = require('./architect-server.js');

const BLOCKED_TOP_LEVEL = new Set([
  'server.js',
  'server.test.mjs',
  'architect-server.js',
  'architect-engine.test.mjs',
  'i18n.test.mjs',
  'platform-store.test.mjs',
  'workflow-engine.test.mjs',
  'package.json',
  'package-lock.json',
  'metadata.json',
  'build-spatial.cjs',
  'test-office.cjs',
  'test-journey.cjs',
  'node_modules',
  'README.md',
  'PRODUCT-REVIEW.md',
]);

function isBlockedPath(urlPath) {
  let decoded;
  try {
    decoded = decodeURIComponent(urlPath);
  } catch {
    return true;
  }
  const normalized = path.posix.normalize(decoded);
  const segments = normalized.split('/').filter(Boolean);
  if (segments.length === 0) return false;
  if (segments.some((seg) => seg.startsWith('.') || seg === '..')) return true;
  if (BLOCKED_TOP_LEVEL.has(segments[0])) return true;
  return false;
}

function createApp({ architectRunner } = {}) {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/architect', async (req, res) => {
    try {
      const { messages, lang, context } = req.body || {};
      const runner = architectRunner || runArchitectTurn;
      const result = await runner({ messages, lang, context });
      return res.json({ ok: true, ...result });
    } catch (err) {
      const status = Number(err?.statusCode || err?.status) || 500;
      const safeStatus = status >= 400 && status < 600 ? status : 500;
      const message =
        err?.code === 'MISSING_API_KEY'
          ? 'Gemini API key is not configured in Settings > Secrets.'
          : err?.message || 'Architect request failed.';
      return res.status(safeStatus).json({
        ok: false,
        code: err?.code || 'ARCHITECT_ERROR',
        error: message,
      });
    }
  });

  app.use((req, res, next) => {
    if (isBlockedPath(req.path)) {
      return res.status(404).type('text/plain').send('Not Found');
    }
    next();
  });

  app.use(
    express.static(__dirname, {
      index: 'index.html',
      dotfiles: 'deny',
      etag: true,
    })
  );

  app.use((req, res) => {
    res.status(404).type('text/plain').send('Not Found');
  });

  return app;
}

if (require.main === module) {
  const port = Number(process.env.PORT) || 3000;
  const host = '0.0.0.0';
  const app = createApp();
  app.listen(port, host, () => {
    console.log(`Server running at http://${host}:${port}`);
  });
}

module.exports = { createApp, isBlockedPath };
