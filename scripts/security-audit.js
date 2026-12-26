// ============================================================================
// TACTILE STYLE VAULT — Zero-Dependency DevSecOps Security Gate (CI/CD + Local)
// Maps directly to OWASP ASVS 5.0.0 & OWASP Top 10:2025 (A02, A03, A05, A10):
//   1. JS Syntax Check (node --check) on every .js file
//   2. Static SAST scan: bans eval(), new Function(), document.write(), external <script>
//   3. Strict CSP & Zero-Inline-Script verification on every HTML entrypoint
//   4. Hardcoded Secret / API Token scanner (zero leaked credentials in Git)
//   5. Runtime Security Regression Tests: Prototype Pollution, Stored XSS/CSS, Mass Assignment
// Usage: node scripts/security-audit.js
// ============================================================================
const fs = require('fs');
const path = require('path');
const cp = require('child_process');

const ROOT = path.resolve(__dirname, '..');
let failures = 0;

function fail(msg) {
  console.error('  [FAIL]', msg);
  failures += 1;
}
function pass(msg) {
  console.log('  [PASS]', msg);
}

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === '.git' || e.name === '_site' || e.name === 'node_modules') continue;
    const full = path.join(dir, e.name);
    if (e.isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

const allFiles = walk(ROOT);
const jsFiles = allFiles.filter((f) => f.endsWith('.js'));
const htmlFiles = allFiles.filter((f) => f.endsWith('.html'));
const textFiles = allFiles.filter((f) => /\.(html|css|js|json|yml|yaml|toml|md)$/i.test(f));

console.log('=== 1. JS SYNTAX CHECK ===');
for (const f of jsFiles) {
  const r = cp.spawnSync(process.execPath, ['--check', f], { encoding: 'utf8' });
  if (r.status !== 0) fail(`Syntax error in ${path.relative(ROOT, f)}: ${r.stderr.trim()}`);
}
pass(`Checked ${jsFiles.length} JS files`);

console.log('\n=== 2. SAST: NO EVAL / NEW FUNCTION / DOCUMENT.WRITE ===');
const dangerousJs = [
  { name: 'eval()', re: /\beval\s*\(/ },
  { name: 'new Function()', re: /\bnew\s+Function\s*\(/ },
  { name: 'document.write()', re: /\bdocument\.write\s*\(/ }
];
for (const f of jsFiles) {
  if (path.resolve(f) === path.resolve(__filename)) continue;
  const txt = fs.readFileSync(f, 'utf8');
  const rel = path.relative(ROOT, f);
  for (const rule of dangerousJs) {
    if (rule.re.test(txt)) fail(`Forbidden ${rule.name} in ${rel}`);
  }
}
pass('Zero dangerous dynamic code sinks detected');

console.log('\n=== 3. HTML STRICT CSP & ZERO INLINE / EXTERNAL SCRIPTS ===');
for (const f of htmlFiles) {
  const txt = fs.readFileSync(f, 'utf8');
  const rel = path.relative(ROOT, f);
  if (!/http-equiv="Content-Security-Policy"[^>]*script-src 'self'/i.test(txt)) {
    fail(`Missing strict CSP (script-src 'self') in ${rel}`);
  }
  if (/<script\b(?![^>]*\bsrc=)[^>]*>[\s\S]*?\S[\s\S]*?<\/script>/i.test(txt)) {
    fail(`Inline <script> block found in ${rel}`);
  }
  if (/<script\b[^>]*\bsrc=["']https?:\/\//i.test(txt)) {
    fail(`External remote <script> CDN found in ${rel}`);
  }
}
pass(`Verified strict CSP & zero inline/CDN scripts across ${htmlFiles.length} HTML entrypoints`);

console.log('\n=== 4. HARDCODED SECRET SCANNER (ASVS 13.3.1) ===');
const secretPatterns = [
  { name: 'GitHub PAT', re: /\bgh[pousr]_[A-Za-z0-9_]{30,}\b/ },
  { name: 'AWS Access Key', re: /\bAKIA[0-9A-Z]{16}\b/ },
  { name: 'Google API Key', re: /\bAIza[0-9A-Za-z\-_]{35}\b/ },
  { name: 'OpenAI/Stripe Secret', re: /\bsk-(?:live|test|proj)?-?[A-Za-z0-9]{24,}\b/ },
  { name: 'Private Key PEM', re: /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/ }
];
for (const f of textFiles) {
  if (path.resolve(f) === path.resolve(__filename)) continue;
  const txt = fs.readFileSync(f, 'utf8');
  const rel = path.relative(ROOT, f);
  for (const sp of secretPatterns) {
    if (sp.re.test(txt)) fail(`Potential ${sp.name} secret found in ${rel}`);
  }
}
pass(`Scanned ${textFiles.length} repository files — 0 hardcoded secrets`);

console.log('\n=== 5. RUNTIME SECURITY REGRESSION TESTS (PROTO POLLUTION / XSS / MASS ASSIGNMENT) ===');
const memStore = new Map();
global.window = {};
global.localStorage = {
  getItem: (k) => (memStore.has(k) ? memStore.get(k) : null),
  setItem: (k, v) => memStore.set(k, String(v)),
  removeItem: (k) => memStore.delete(k)
};
require(path.join(ROOT, 'src/core/utils.js'));
require(path.join(ROOT, 'src/core/storage.js'));

const { sanitizeHex, isSafeId } = global.window.Vault.Utils;
const Storage = global.window.Vault.Storage;

// Test A: CSS/XSS Injection in HEX color
const badHex = sanitizeHex('"><img src=x onerror=alert(1)>', '#161614');
if (badHex !== '#161614') fail(`sanitizeHex failed to reject XSS payload: ${badHex}`);
const badCss = sanitizeHex('#fff; background:url(https://evil.test)', '#161614');
if (badCss !== '#161614') fail(`sanitizeHex failed to reject CSS injection: ${badCss}`);

// Test B: Prototype Pollution + Mass Assignment + Stored XSS via JSON Import
const maliciousJson = JSON.parse(`{
  "__proto__": { "polluted": true },
  "isAdmin": true,
  "favorites": ["caustics3d", "<script>alert(1)</script>"],
  "palettes": {
    "__proto__": ["#FFFFFF"],
    "caustics3d": ["#112233", "red; background:url(https://evil.test)", "#AABBCC"]
  },
  "customStyles": [{
    "id": "bad id!!",
    "title": "Test\\u0000Style",
    "cat": "javascript:alert(1)",
    "palette": ["#123456", "expression(alert(1))"]
  }]
}`);
Storage.replaceAll(maliciousJson);
const st = Storage.get();
if ({}.polluted === true) fail('Prototype pollution succeeded!');
if ('isAdmin' in st) fail('Mass Assignment leaked unknown property isAdmin!');
if (st.favorites.length !== 1 || st.favorites[0] !== 'caustics3d') fail('Unsafe favorite ID was not filtered!');
const pal = Storage.getPalette('caustics3d', []);
if (pal.length !== 2 || pal[0] !== '#112233' || pal[1] !== '#AABBCC') fail(`Malicious palette entry leaked: ${JSON.stringify(pal)}`);
if (st.customStyles[0].cat !== 'tactile' || !isSafeId(st.customStyles[0].id)) fail('Custom style schema validation failed!');
pass('Prototype Pollution, Stored CSS/XSS & Mass Assignment regression tests passed');

if (failures > 0) {
  console.error(`\nSECURITY AUDIT FAILED (${failures} issue(s))`);
  process.exit(1);
}
console.log('\nALL DEVSECOPS SECURITY CHECKS PASSED!');
