// ============================================================================
// TACTILE STYLE VAULT — Zero-Dependency Local Dev Server (No-Cache HTTP)
// Usage: node scripts/dev-server.js [port]
// ============================================================================
const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const PORT = Number(process.argv[2] || process.env.PORT || 4173);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css':  'text/css; charset=utf-8',
  '.js':   'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg':  'image/svg+xml',
  '.png':  'image/png',
  '.jpg':  'image/jpeg',
  '.webp': 'image/webp',
  '.md':   'text/markdown; charset=utf-8',
  '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  '.ico':  'image/x-icon'
};

const server = http.createServer((req, res) => {
  const cleanUrl = (req.url || '/').split('?')[0];
  let relPath = decodeURIComponent(cleanUrl).replace(/^\/+/, '');
  if (!relPath || relPath.endsWith('/')) relPath += 'index.html';

  const absPath = path.resolve(ROOT, relPath);
  if (!absPath.startsWith(ROOT)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  fs.stat(absPath, (err, stat) => {
    const target = (!err && stat.isDirectory()) ? path.join(absPath, 'index.html') : absPath;
    fs.readFile(target, (readErr, data) => {
      if (readErr) {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('404 Not Found: ' + cleanUrl);
        return;
      }
      const ext = path.extname(target).toLowerCase();
      res.writeHead(200, {
        'Content-Type': MIME[ext] || 'application/octet-stream',
        'Cache-Control': 'no-store, must-revalidate'
      });
      res.end(data);
    });
  });
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`\n  Tactile Style Vault Local Server đang chạy!`);
  console.log(`  → Studio 6 Tab:  http://127.0.0.1:${PORT}/`);
  console.log(`  → ABYSSAL P7:    http://127.0.0.1:${PORT}/games/abyssal-p7/`);
  console.log(`  (Bấm Ctrl+C để dừng)\n`);
});
