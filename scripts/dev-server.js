// ============================================================================
// TACTILE STYLE VAULT — Hardened Zero-Dependency Local Dev Server
// Implements OWASP ASVS 5.0.0 & Top 10:2025 Secure-by-Design Controls:
//   • Method allowlist (GET / HEAD only)
//   • Safe URI decoding (prevents malformed-% URIError DoS — A10:2025)
//   • Canonical path.sep boundary + hidden dot-segment deny (prevents Path Traversal)
//   • Strict security headers (CSP script-src 'self', nosniff, SAMEORIGIN, no-referrer)
//   • Generic 404/403/400 responses (no reflected URL or stack trace)
// Usage: node scripts/dev-server.js [port]
// ============================================================================
const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const PORT_RAW = Number(process.argv[2] || process.env.PORT || 4173);
const PORT = Number.isInteger(PORT_RAW) && PORT_RAW >= 1024 && PORT_RAW <= 65535 ? PORT_RAW : 4173;

const MIME = Object.freeze({
  '.html': 'text/html; charset=utf-8',
  '.css':  'text/css; charset=utf-8',
  '.js':   'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg':  'image/svg+xml',
  '.png':  'image/png',
  '.jpg':  'image/jpeg',
  '.webp': 'image/webp',
  '.md':   'text/markdown; charset=utf-8',
  '.ico':  'image/x-icon'
});

const CSP_HEADER = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com",
  "img-src 'self' data: blob:",
  "frame-src 'self'",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'none'",
  "frame-ancestors 'self'"
].join('; ');

const SECURITY_HEADERS = Object.freeze({
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'SAMEORIGIN',
  'Referrer-Policy': 'no-referrer',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=()',
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Cross-Origin-Resource-Policy': 'same-origin',
  'Cache-Control': 'no-store, must-revalidate'
});

function sendError(res, status, message) {
  res.writeHead(status, {
    ...SECURITY_HEADERS,
    'Content-Type': 'text/plain; charset=utf-8'
  });
  res.end(message);
}

const server = http.createServer((req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD');
    return sendError(res, 405, 'Method Not Allowed');
  }

  const rawUrl = String(req.url || '/');
  if (rawUrl.length > 2048) {
    return sendError(res, 414, 'URI Too Long');
  }

  const cleanUrl = rawUrl.split('?')[0];
  let decoded;
  try {
    decoded = decodeURIComponent(cleanUrl);
  } catch (_) {
    return sendError(res, 400, 'Bad Request');
  }

  // Reject null bytes and hidden dot-segments (.git, .env, .github, etc.)
  if (decoded.includes('\0') || decoded.includes('\\')) {
    return sendError(res, 400, 'Bad Request');
  }

  let relPath = decoded.replace(/^\/+/, '');
  if (!relPath || relPath.endsWith('/')) relPath += 'index.html';

  const segments = relPath.split('/').filter(Boolean);
  if (segments.some((seg) => seg.startsWith('.') || seg === '..')) {
    return sendError(res, 403, 'Forbidden');
  }

  const absPath = path.resolve(ROOT, relPath);
  if (absPath !== ROOT && !absPath.startsWith(ROOT + path.sep)) {
    return sendError(res, 403, 'Forbidden');
  }

  fs.stat(absPath, (err, stat) => {
    if (err) return sendError(res, 404, 'Not Found');
    const target = stat.isDirectory() ? path.join(absPath, 'index.html') : absPath;
    if (!target.startsWith(ROOT + path.sep)) {
      return sendError(res, 403, 'Forbidden');
    }

    const ext = path.extname(target).toLowerCase();
    const contentType = MIME[ext];
    if (!contentType) {
      return sendError(res, 403, 'Forbidden');
    }

    fs.readFile(target, (readErr, data) => {
      if (readErr) return sendError(res, 404, 'Not Found');
      const headers = {
        ...SECURITY_HEADERS,
        'Content-Type': contentType
      };
      if (ext === '.html') headers['Content-Security-Policy'] = CSP_HEADER;
      res.writeHead(200, headers);
      res.end(req.method === 'HEAD' ? undefined : data);
    });
  });
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`\n  Tactile Style Vault Local Server (Secure-by-Design) đang chạy!`);
  console.log(`  → Studio 6 Tab:  http://127.0.0.1:${PORT}/`);
  console.log(`  → Mobile Lite:   http://127.0.0.1:${PORT}/mobile.html`);
  console.log(`  → ABYSSAL P7:    http://127.0.0.1:${PORT}/games/abyssal-p7/`);
  console.log(`  → ROYAL SEAL:    http://127.0.0.1:${PORT}/games/royal-seal/`);
  console.log(`  (Bấm Ctrl+C để dừng)\n`);
});
