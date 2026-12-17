const express = require('express');
const path = require('node:path');

const BLOCKED_TOP_LEVEL = new Set([
  'server.js',
  'server.test.mjs',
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

function createApp() {
  const app = express();
  app.disable('x-powered-by');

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
