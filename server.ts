import 'dotenv/config';
import express from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function resolveServerPort(): number {
  const argIdx = process.argv.indexOf('--port');
  if (argIdx !== -1 && process.argv[argIdx + 1]) {
    const cliPort = Number(process.argv[argIdx + 1]);
    if (Number.isInteger(cliPort) && cliPort > 0 && cliPort < 65536) {
      return cliPort;
    }
  }
  const envPort = Number(process.env.PORT);
  if (Number.isInteger(envPort) && envPort > 0 && envPort < 65536) {
    return envPort;
  }
  return 3000;
}

const app = express();
const PORT = resolveServerPort();

app.set('trust proxy', 1);
app.disable('x-powered-by');
app.set('etag', false);

const SERVER_BOOT_VERSION = String(Date.now());

app.get('/api/health', (_req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.json({ ok: true, uptime: Math.round(process.uptime()) });
});

function getNewestMtimeMs(dirPath: string): number {
  let newest = 0;
  try {
    const entries = fs.readdirSync(dirPath, { withFileTypes: true });
    for (const entry of entries) {
      if (entry.name.startsWith('.') || entry.name === 'node_modules') continue;
      const fullPath = path.join(dirPath, entry.name);
      if (entry.isDirectory()) {
        const sub = getNewestMtimeMs(fullPath);
        if (sub > newest) newest = sub;
      } else if (entry.isFile()) {
        const st = fs.statSync(fullPath);
        if (st.mtimeMs > newest) newest = st.mtimeMs;
      }
    }
  } catch {
    // Ignore unreadable paths
  }
  return newest;
}

function isDistFreshForServing(distIndexPath: string): boolean {
  try {
    if (!fs.existsSync(distIndexPath)) return false;
    const distMtime = fs.statSync(distIndexPath).mtimeMs;
    const rootIndexPath = path.resolve(__dirname, 'index.html');
    if (fs.existsSync(rootIndexPath) && fs.statSync(rootIndexPath).mtimeMs > distMtime + 1000) {
      return false;
    }
    const srcNewest = getNewestMtimeMs(path.resolve(__dirname, 'src'));
    return distMtime + 1000 >= srcNewest;
  } catch {
    return false;
  }
}

function shouldUseDistMetadata(): boolean {
  const isProd = process.env.NODE_ENV === 'production';
  const distIndexPath = path.resolve(__dirname, 'dist', 'index.html');
  return (isProd && fs.existsSync(distIndexPath)) || isDistFreshForServing(distIndexPath);
}

function readDistBuildVersion(): string | null {
  if (!shouldUseDistMetadata()) return null;
  try {
    const versionFile = path.resolve(__dirname, 'dist', 'build-version.json');
    if (fs.existsSync(versionFile)) {
      const parsed = JSON.parse(fs.readFileSync(versionFile, 'utf8')) as {
        buildVersion?: unknown;
      };
      if (typeof parsed.buildVersion === 'string' && parsed.buildVersion.trim()) {
        return parsed.buildVersion.trim();
      }
    }
  } catch {
    // Fallback to dist index mtime
  }
  return null;
}

function getLiveAppVersion(): string {
  const releaseVer = readReleaseHistory().currentVersion;
  const buildVer = readDistBuildVersion();
  if (buildVer) {
    return buildVer.startsWith(releaseVer) ? buildVer : `${releaseVer}-${buildVer}`;
  }
  if (shouldUseDistMetadata()) {
    try {
      const distIdx = path.resolve(__dirname, 'dist', 'index.html');
      if (fs.existsSync(distIdx)) {
        const stat = fs.statSync(distIdx);
        return `${releaseVer}-${Math.floor(stat.mtimeMs)}-${stat.size}`;
      }
    } catch {
      // Fallback to dev boot version
    }
  }
  return `${releaseVer}-dev-${SERVER_BOOT_VERSION}`;
}

function readReleaseHistory(): { currentVersion: string; releases: unknown[] } {
  try {
    const file = path.resolve(__dirname, 'src', 'data', 'releaseHistory.json');
    if (fs.existsSync(file)) {
      const parsed = JSON.parse(fs.readFileSync(file, 'utf8')) as {
        currentVersion?: unknown;
        releases?: unknown;
      };
      return {
        currentVersion:
          typeof parsed.currentVersion === 'string' && parsed.currentVersion.trim()
            ? parsed.currentVersion.trim()
            : 'v4.33.0',
        releases: Array.isArray(parsed.releases) ? parsed.releases : [],
      };
    }
  } catch {
    // Fallback to default release version if file read fails
  }
  return { currentVersion: 'v4.33.0', releases: [] };
}

function applyNoStoreHeaders(req: express.Request, res: express.Response) {
  delete req.headers['if-none-match'];
  delete req.headers['if-modified-since'];
  res.removeHeader('ETag');
  res.removeHeader('Last-Modified');
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0');
  res.setHeader('Surrogate-Control', 'no-store');
  res.setHeader('CDN-Cache-Control', 'no-store');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
}

app.get(['/api/app-version', '/version.json'], (req, res) => {
  applyNoStoreHeaders(req, res);
  const releaseInfo = readReleaseHistory();
  res.json({
    version: getLiveAppVersion(),
    buildVersion: readDistBuildVersion(),
    builtAt: SERVER_BOOT_VERSION,
    releaseVersion: releaseInfo.currentVersion,
    releases: releaseInfo.releases,
  });
});

app.get('/build-version.json', (req, res) => {
  applyNoStoreHeaders(req, res);
  const releaseInfo = readReleaseHistory();
  res.json({
    buildVersion: readDistBuildVersion() || getLiveAppVersion(),
    releaseVersion: releaseInfo.currentVersion,
    builtAt: Date.now(),
  });
});

app.get('/manifest.webmanifest', (req, res) => {
  res.setHeader('Content-Type', 'application/manifest+json; charset=utf-8');
  applyNoStoreHeaders(req, res);
  res.json({
    id: '/',
    name: 'Tiệm Bánh Giấc Mơ',
    short_name: 'Tiệm Bánh',
    description:
      'Nơi những giấc mơ được nướng thành câu chuyện — Lưu trữ nhân vật, trò chuyện và Góc Giải Trí phép thuật với 345 địa điểm & hoạt động ngọt ngào đa sắc màu.',
    theme_color: '#fb7185',
    background_color: '#fff1f5',
    display: 'standalone',
    start_url: '/',
    scope: '/',
    icons: [
      { src: '/pwa-192x192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/pwa-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/pwa-maskable-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  });
});

// Serve a live Network-First cache-busting Service Worker for /sw.js and /dev-sw.js so any browser or installed PWA
// always fetches fresh HTML/modules and immediately reloads when a new server version is deployed.
app.get(['/sw.js', '/dev-sw.js', '/registerSW.js'], (req, res) => {
  const liveVer = getLiveAppVersion();
  const releaseVer = readReleaseHistory().currentVersion;
  res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
  applyNoStoreHeaders(req, res);

  if (req.path === '/registerSW.js') {
    res.send(`// Tiệm Bánh Giấc Mơ Live SW Register (${liveVer})
if ('serviceWorker' in navigator && window.self === window.top) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js', { scope: '/', updateViaCache: 'none' }).then((reg) => {
      reg.update().catch(() => {});
    }).catch(() => {});
  });
}
`);
    return;
  }

  res.send(`// Tiệm Bánh Giấc Mơ Safe Network-First SW — Version: ${liveVer}
const LIVE_VERSION = ${JSON.stringify(liveVer)};
const RELEASE_VERSION = ${JSON.stringify(releaseVer)};
const IMMUTABLE_CACHE = 'tbgm-immutable-' + LIVE_VERSION;
const MEDIA_CACHE = 'tbgm-media-v1';
const MAX_MEDIA_ENTRIES = 75;
const IMMUTABLE_ASSET_RE = /^\\/assets\\/[^/]+-[A-Za-z0-9_-]{6,}\\.(?:js|css|woff2?|ttf)$/i;
const STATIC_MEDIA_RE = /^\\/(?:assets\\/.+\\.(?:webp|png|jpe?g|gif|svg|avif|ico)|pwa-[^/]+\\.png|apple-touch-icon\\.png|favicon\\.ico)$/i;

async function trimCache(cacheName, maxEntries) {
  try {
    const cache = await caches.open(cacheName);
    const keys = await cache.keys();
    if (keys.length > maxEntries) {
      const overflow = keys.length - maxEntries;
      await Promise.all(keys.slice(0, overflow).map((k) => cache.delete(k).catch(() => false)));
    }
  } catch {}
}

async function cacheFirst(req, cacheName, maxEntries) {
  try {
    const cache = await caches.open(cacheName);
    const cached = await cache.match(req);
    if (cached) return cached;
    const response = await fetch(req);
    if (response && response.ok && response.type === 'basic' && !response.redirected) {
      cache.put(req, response.clone()).catch(() => {});
      if (maxEntries) void trimCache(cacheName, maxEntries);
    }
    return response;
  } catch {
    return fetch(req);
  }
}

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('message', (event) => {
  if (event && event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', (event) => {
  try {
    const req = event.request;
    if (!req || req.method !== 'GET') return;
    if (req.mode === 'navigate') return;
    const url = new URL(req.url);
    if (url.origin !== self.location.origin) return;
    if (
      url.pathname === '/' ||
      url.pathname === '/index.html' ||
      url.pathname === '/sw.js' ||
      url.pathname === '/dev-sw.js' ||
      url.pathname === '/registerSW.js' ||
      url.pathname === '/manifest.webmanifest' ||
      url.pathname === '/manifest.json' ||
      url.pathname === '/api/app-version' ||
      url.pathname === '/version.json' ||
      url.pathname === '/build-version.json' ||
      url.pathname.startsWith('/api/')
    ) {
      return;
    }
    if (IMMUTABLE_ASSET_RE.test(url.pathname)) {
      event.respondWith(cacheFirst(req, IMMUTABLE_CACHE, 0));
      return;
    }
    if (STATIC_MEDIA_RE.test(url.pathname)) {
      event.respondWith(cacheFirst(req, MEDIA_CACHE, MAX_MEDIA_ENTRIES));
    }
  } catch {
    // Let browser handle normally
  }
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      try {
        const keys = await caches.keys();
        await Promise.all(
          keys
            .filter((key) => key !== IMMUTABLE_CACHE && key !== MEDIA_CACHE)
            .map((key) => caches.delete(key).catch(() => false))
        );
      } catch (e) {}
      try {
        await self.clients.claim();
        const clientList = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
        for (const client of clientList) {
          client.postMessage({
            type: 'TBGM_SW_ACTIVATED',
            version: RELEASE_VERSION,
            buildVersion: LIVE_VERSION,
          });
        }
      } catch (e) {}
    })()
  );
});
`);
});

// Lightweight built-in gzip compression for API JSON, HTML, CSS & JS responses
const COMPRESSIBLE_CONTENT_TYPE = /^(?:text\/|application\/(?:json|javascript|xml|xhtml\+xml)|image\/svg\+xml)/i;
app.use((req, res, next) => {
  const acceptEncoding = String(req.headers['accept-encoding'] || '');
  if (!acceptEncoding.includes('gzip')) {
    next();
    return;
  }

  const origSend = res.send.bind(res);
  res.send = ((body?: unknown) => {
    if (res.headersSent || res.getHeader('Content-Encoding')) {
      return origSend(body);
    }
    const contentType = String(res.getHeader('Content-Type') || '');
    const isStringOrBuffer = typeof body === 'string' || Buffer.isBuffer(body);
    if (!isStringOrBuffer) {
      return origSend(body);
    }
    if (!contentType && Buffer.isBuffer(body)) {
      return origSend(body);
    }
    const buf = typeof body === 'string' ? Buffer.from(body, 'utf8') : body;
    if (buf.length < 1024 || buf.length > 10 * 1024 * 1024) {
      return origSend(body);
    }
    if (contentType && !COMPRESSIBLE_CONTENT_TYPE.test(contentType)) {
      return origSend(body);
    }
    if (!contentType && typeof body === 'string') {
      const trimmed = body.trimStart();
      res.setHeader(
        'Content-Type',
        trimmed.startsWith('<') ? 'text/html; charset=utf-8' : 'text/plain; charset=utf-8'
      );
    }
    try {
      const zipped = zlib.gzipSync(buf, { level: 4 });
      res.setHeader('Content-Encoding', 'gzip');
      res.setHeader('Vary', 'Accept-Encoding');
      res.setHeader('Content-Length', String(zipped.length));
      return origSend(zipped);
    } catch {
      return origSend(body);
    }
  }) as typeof res.send;

  next();
});

// Strict sibling-origin CORS bridge (allows ONLY this applet's ais-dev <-> ais-pre pair to sync directly)
function isSiblingAppletOrigin(originHeader: string, expectedHost: string): boolean {
  const cleanHost = expectedHost.split(',')[0].trim().toLowerCase();
  if (!originHeader || !cleanHost) return false;
  try {
    const parsed = new URL(originHeader);
    if (parsed.protocol !== 'https:') return false;
    const originHost = parsed.host.toLowerCase();
    if (cleanHost.startsWith('ais-dev-')) {
      return originHost === `ais-pre-${cleanHost.slice('ais-dev-'.length)}`;
    }
    if (cleanHost.startsWith('ais-pre-')) {
      return originHost === `ais-dev-${cleanHost.slice('ais-pre-'.length)}`;
    }
    return false;
  } catch {
    return false;
  }
}

app.use('/api', (req, res, next) => {
  const originHeader = typeof req.headers.origin === 'string' ? req.headers.origin.trim() : '';
  const expectedHost = String(req.headers['x-forwarded-host'] || req.headers.host || '').trim();
  if (originHeader && expectedHost && isSiblingAppletOrigin(originHeader, expectedHost)) {
    res.setHeader('Access-Control-Allow-Origin', originHeader);
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
    res.setHeader(
      'Access-Control-Allow-Headers',
      'Content-Type, Authorization, X-Requested-With'
    );
    if (req.method.toUpperCase() === 'OPTIONS') {
      return res.status(204).end();
    }
  }
  next();
});

// Higher body limit strictly scoped to admin catalog, full sync & prompt sync (may contain avatar data URLs)
app.use('/api/public/catalog', express.json({ limit: '32mb' }));
app.use('/api/owner/full-sync', express.json({ limit: '16mb' }));
app.use('/api/prompts', express.json({ limit: '8mb' }));
app.use(express.json({ limit: '4mb' }));

// Cache static background/artwork assets in public/assets (works in dev & prod)
const PUBLIC_DIR = path.resolve(__dirname, 'public');
const PUBLIC_ASSETS_DIR = path.resolve(PUBLIC_DIR, 'assets');
const SRC_ASSETS_DIR = path.resolve(__dirname, 'src', 'assets');
if (fs.existsSync(PUBLIC_ASSETS_DIR)) {
  app.use(
    '/assets',
    express.static(PUBLIC_ASSETS_DIR, {
      maxAge: '7d',
      etag: true,
      lastModified: true,
      setHeaders: (res, filePath) => {
        if (filePath.includes(`${path.sep}backgrounds${path.sep}`)) {
          res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
        }
      },
    })
  );
}

// ============================================================================
// Server-Side Permanent Owner Lock (Email + Passcode) & Persistent Sessions
// ============================================================================
const ACTIVE_TOKENS = new Map<string, { issuedAt: number; role: 'admin' }>();
const ADMIN_SESSION_COOKIE = 'tbgm_owner_session';

function stripMatchingQuotes(value: string): string {
  const trimmed = value.trim();
  if (
    trimmed.length >= 2 &&
    ((trimmed.startsWith('"') && trimmed.endsWith('"')) ||
      (trimmed.startsWith("'") && trimmed.endsWith("'")))
  ) {
    return trimmed.slice(1, -1).trim();
  }
  return trimmed;
}

const PLACEHOLDER_PASSCODE_PATTERNS = [
  /^MY_ADMIN_PASSCODE$/i,
  /^YOUR_ADMIN_PASSCODE$/i,
  /^ADMIN_PASSCODE$/i,
  /^MY_PASSCODE$/i,
  /^MY_SECRET/i,
  /^CHANGE_ME$/i,
  /^PLACEHOLDER$/i,
  /^REPLACE_ME$/i,
];

function resolveOwnerEmail(): string {
  const raw = stripMatchingQuotes(process.env.OWNER_EMAIL || '').toLowerCase();
  if (
    raw &&
    raw.includes('@') &&
    !raw.startsWith('my_') &&
    !raw.startsWith('your_') &&
    !raw.includes('example.com')
  ) {
    return raw;
  }
  return 'sylus1012@gmail.com';
}

// Permanently bound Owner email identity (never exposed in public responses)
const OWNER_EMAIL = resolveOwnerEmail();

// Per-IP brute-force protection for Owner auth endpoints
const AUTH_ATTEMPTS = new Map<string, { count: number; resetAt: number }>();
const MAX_AUTH_ATTEMPTS = 20;
const AUTH_WINDOW_MS = 5 * 60 * 1000;

function getClientIp(req: express.Request): string {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.trim()) return fwd.split(',')[0].trim();
  return req.socket.remoteAddress || 'unknown';
}

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const rec = AUTH_ATTEMPTS.get(ip);
  if (!rec) return false;
  if (now > rec.resetAt) {
    AUTH_ATTEMPTS.delete(ip);
    return false;
  }
  return rec.count >= MAX_AUTH_ATTEMPTS;
}

function recordFailedAttempt(ip: string): void {
  const now = Date.now();
  const rec = AUTH_ATTEMPTS.get(ip);
  if (!rec || now > rec.resetAt) {
    AUTH_ATTEMPTS.set(ip, { count: 1, resetAt: now + AUTH_WINDOW_MS });
  } else {
    rec.count += 1;
  }
}

function clearFailedAttempts(ip: string): void {
  AUTH_ATTEMPTS.delete(ip);
}

// Persistent first-run claimed admin scrypt hash + persistent server session key
const ADMIN_AUTH_DATA_DIR = path.resolve(__dirname, 'data');
const CLAIMED_ADMIN_STORE_PATH = path.resolve(ADMIN_AUTH_DATA_DIR, 'admin-auth.json');
let claimedAdminSalt: string | null = null;
let claimedAdminHash: Buffer | null = null;
let persistedSessionSecretHex: string | null = null;

function loadClaimedAdminFromDisk(): void {
  try {
    if (!fs.existsSync(CLAIMED_ADMIN_STORE_PATH)) return;
    const raw = fs.readFileSync(CLAIMED_ADMIN_STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as {
      salt?: unknown;
      hashHex?: unknown;
      sessionSecretHex?: unknown;
    };
    if (
      typeof parsed.salt === 'string' &&
      parsed.salt.length >= 16 &&
      typeof parsed.hashHex === 'string' &&
      parsed.hashHex.length === 128
    ) {
      claimedAdminSalt = parsed.salt;
      claimedAdminHash = Buffer.from(parsed.hashHex, 'hex');
    }
    if (typeof parsed.sessionSecretHex === 'string' && parsed.sessionSecretHex.length >= 64) {
      persistedSessionSecretHex = parsed.sessionSecretHex;
    }
  } catch {
    // Ignore corrupted claim file cleanly
  }
}

function saveAdminAuthStoreToDisk(
  salt: string | null,
  hash: Buffer | null,
  sessionSecretHex: string | null
): void {
  try {
    fs.mkdirSync(ADMIN_AUTH_DATA_DIR, { recursive: true });
    const payload: Record<string, unknown> = { updatedAt: Date.now() };
    if (salt && hash) {
      payload.salt = salt;
      payload.hashHex = hash.toString('hex');
    }
    if (sessionSecretHex) {
      payload.sessionSecretHex = sessionSecretHex;
    }
    fs.writeFileSync(CLAIMED_ADMIN_STORE_PATH, JSON.stringify(payload), 'utf8');
  } catch {
    // Keep in-memory state if disk is read-only
  }
}

loadClaimedAdminFromDisk();

const TOKEN_SECRET: string = (() => {
  const envSecret = process.env.ADMIN_SESSION_SECRET?.trim();
  if (envSecret && envSecret.length >= 32) return envSecret;
  if (persistedSessionSecretHex) return persistedSessionSecretHex;
  const generated = crypto.randomBytes(32).toString('hex');
  persistedSessionSecretHex = generated;
  saveAdminAuthStoreToDisk(claimedAdminSalt, claimedAdminHash, persistedSessionSecretHex);
  return generated;
})();

function hashPasscode(passcode: string, salt: string): Buffer {
  return crypto.scryptSync(passcode, salt, 64);
}

function timingSafeCompareStr(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function verifyOwnerEmail(emailInput: unknown): boolean {
  if (typeof emailInput !== 'string') return false;
  const normalized = emailInput.trim().toLowerCase();
  if (!normalized) return false;
  return timingSafeCompareStr(normalized, OWNER_EMAIL);
}

function getConfiguredEnvPasscode(): string | null {
  const raw = process.env.ADMIN_PASSCODE;
  if (!raw) return null;
  const cleaned = stripMatchingQuotes(raw);
  if (!cleaned) return null;
  if (PLACEHOLDER_PASSCODE_PATTERNS.some((re) => re.test(cleaned))) {
    return null;
  }
  return cleaned;
}

function isEnvPasscodeSet(): boolean {
  return getConfiguredEnvPasscode() !== null;
}

function isClaimed(): boolean {
  return Boolean(claimedAdminHash && claimedAdminSalt);
}

interface SignedAdminPayload {
  role: 'admin';
  owner: string;
  iat: number;
  jti: string;
}

function issueAdminToken(): string {
  const payload: SignedAdminPayload = {
    role: 'admin',
    owner: OWNER_EMAIL,
    iat: Date.now(),
    jti: crypto.randomBytes(12).toString('hex'),
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', TOKEN_SECRET).update(payloadB64).digest('base64url');
  const token = `${payloadB64}.${sig}`;
  ACTIVE_TOKENS.set(token, { issuedAt: payload.iat, role: 'admin' });
  return token;
}

function verifySignedAdminToken(token?: string): boolean {
  if (!token) return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payloadB64, sig] = parts;
  if (!payloadB64 || !sig) return false;
  const expectedSig = crypto.createHmac('sha256', TOKEN_SECRET).update(payloadB64).digest('base64url');
  if (!timingSafeCompareStr(sig, expectedSig)) return false;
  try {
    const parsed = JSON.parse(
      Buffer.from(payloadB64, 'base64url').toString('utf8')
    ) as Partial<SignedAdminPayload>;
    return (
      parsed.role === 'admin' &&
      typeof parsed.owner === 'string' &&
      timingSafeCompareStr(parsed.owner, OWNER_EMAIL)
    );
  } catch {
    return false;
  }
}

function readCookie(req: express.Request, name: string): string | undefined {
  const header = req.headers.cookie;
  if (!header) return undefined;
  const pairs = header.split(';');
  for (const pair of pairs) {
    const eqIdx = pair.indexOf('=');
    if (eqIdx <= 0) continue;
    const key = pair.slice(0, eqIdx).trim();
    if (key === name) {
      const rawVal = pair.slice(eqIdx + 1).trim();
      try {
        return decodeURIComponent(rawVal);
      } catch {
        return rawVal;
      }
    }
  }
  return undefined;
}

function setAdminSessionCookie(req: express.Request, res: express.Response, token: string): void {
  const fwdProto = String(req.headers['x-forwarded-proto'] || '')
    .split(',')[0]
    .trim()
    .toLowerCase();
  const isHttps = req.secure || fwdProto === 'https';
  const maxAgeSec = 60 * 60 * 24 * 365 * 10; // 10 years — permanently locked after Owner login
  const attrs = isHttps
    ? `Path=/; Max-Age=${maxAgeSec}; HttpOnly; Secure; SameSite=None; Partitioned`
    : `Path=/; Max-Age=${maxAgeSec}; HttpOnly; SameSite=Lax`;
  res.setHeader('Set-Cookie', `${ADMIN_SESSION_COOKIE}=${encodeURIComponent(token)}; ${attrs}`);
}

function verifySameOriginForCookieMutation(req: express.Request): boolean {
  const method = req.method.toUpperCase();
  if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') return true;
  if (String(req.headers['x-requested-with'] || '').trim() === 'TBGM-Admin') return true;
  const expectedHost = String(req.headers['x-forwarded-host'] || req.headers.host || '')
    .split(',')[0]
    .trim()
    .toLowerCase();
  if (!expectedHost) return false;
  const originHeader = String(req.headers.origin || req.headers.referer || '').trim();
  if (!originHeader) return false;
  try {
    const parsedOrigin = new URL(originHeader);
    const originHost = parsedOrigin.host.toLowerCase();
    return originHost === expectedHost || isSiblingAppletOrigin(originHeader, expectedHost);
  } catch {
    return false;
  }
}

function verifyAdminRequest(req: express.Request): boolean {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice(7).trim();
    if (verifySignedAdminToken(token)) return true;
  }
  const cookieToken = readCookie(req, ADMIN_SESSION_COOKIE);
  if (cookieToken && verifySignedAdminToken(cookieToken)) {
    return verifySameOriginForCookieMutation(req);
  }
  return false;
}

// Check admin configuration & current session status (Bearer or HttpOnly persistent Owner cookie)
app.get('/api/admin/status', (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const authenticated = verifyAdminRequest(req);
  const envConfigured = isEnvPasscodeSet();
  const claimed = isClaimed();
  res.json({
    authenticated,
    needsFirstRunClaim: !envConfigured && !claimed,
    envConfigured,
  });
});

// One-time first-run claim when ADMIN_PASSCODE is unset — permanently restricted to Owner email
app.post('/api/admin/claim', (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const ip = getClientIp(req);
  if (isRateLimited(ip)) {
    return res.status(429).json({
      error: 'Bạn đã thử quá nhiều lần. Vui lòng quay lại sau 5 phút.',
    });
  }
  if (isEnvPasscodeSet() || isClaimed()) {
    return res.status(409).json({
      error: 'Quyền Chủ Tiệm đã được khóa cố định. Vui lòng đăng nhập bằng tài khoản Chủ Tiệm.',
    });
  }
  if (!verifyOwnerEmail(req.body?.email)) {
    recordFailedAttempt(ip);
    return res.status(403).json({
      error: 'Chỉ đúng tài khoản Chủ Tiệm mới được phép kích hoạt quyền này.',
    });
  }
  const passcode =
    typeof req.body?.passcode === 'string' ? req.body.passcode.trim().normalize('NFC') : '';
  if (passcode.length < 4 || passcode.length > 64) {
    return res.status(400).json({
      error: 'Mật khẩu Chủ Tiệm cần dài từ 4 đến 64 ký tự.',
    });
  }
  claimedAdminSalt = crypto.randomBytes(16).toString('hex');
  claimedAdminHash = hashPasscode(passcode, claimedAdminSalt);
  saveAdminAuthStoreToDisk(claimedAdminSalt, claimedAdminHash, persistedSessionSecretHex);
  clearFailedAttempts(ip);
  const token = issueAdminToken();
  setAdminSessionCookie(req, res, token);
  return res.json({
    authenticated: true,
    token,
    message: 'Đã khóa cố định vĩnh viễn và kích hoạt quyền Chủ Tiệm Bánh thành công!',
  });
});

// Login as Chủ Tiệm (Owner / Admin) — requires matching Owner email + secret passcode
app.post('/api/admin/login', (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const ip = getClientIp(req);
  if (isRateLimited(ip)) {
    return res.status(429).json({
      error: 'Bạn đã thử quá nhiều lần. Vui lòng quay lại sau 5 phút.',
    });
  }
  const passcode =
    typeof req.body?.passcode === 'string' ? req.body.passcode.trim().normalize('NFC') : '';
  if (!passcode || typeof req.body?.email !== 'string' || !req.body.email.trim()) {
    return res.status(400).json({ error: 'Vui lòng nhập đầy đủ Email và mật khẩu Chủ Tiệm.' });
  }

  const envPasscode = getConfiguredEnvPasscode()?.normalize('NFC') || null;
  const rawEnvPasscode = (process.env.ADMIN_PASSCODE?.trim() || '').normalize('NFC');

  if (!envPasscode && !(claimedAdminHash && claimedAdminSalt)) {
    return res.status(400).json({
      needsFirstRunClaim: true,
      error: 'Chưa thiết lập mật khẩu Chủ Tiệm. Vui lòng đặt mật khẩu Chủ Tiệm ngay bên dưới!',
    });
  }

  const emailOk = verifyOwnerEmail(req.body?.email);
  if (!emailOk) {
    recordFailedAttempt(ip);
    return res.status(401).json({
      error: 'Email không khớp tài khoản Chủ Tiệm đã khóa vĩnh viễn.',
    });
  }

  let passOk = false;
  if (envPasscode) {
    passOk =
      timingSafeCompareStr(passcode, envPasscode) ||
      (rawEnvPasscode !== envPasscode && timingSafeCompareStr(passcode, rawEnvPasscode));
  } else if (claimedAdminHash && claimedAdminSalt) {
    const attempt = hashPasscode(passcode, claimedAdminSalt);
    passOk =
      attempt.length === claimedAdminHash.length &&
      crypto.timingSafeEqual(attempt, claimedAdminHash);
  }

  if (!passOk) {
    recordFailedAttempt(ip);
    return res.status(401).json({
      error: envPasscode
        ? 'Email đã đúng, nhưng mật khẩu chưa khớp với ADMIN_PASSCODE đang lưu trong Settings → Secrets. Bấm biểu tượng mắt để kiểm tra hoặc cập nhật lại ADMIN_PASSCODE trong Settings → Secrets nhé!'
        : 'Email đã đúng, nhưng mật khẩu Chủ Tiệm chưa khớp. Hãy bấm biểu tượng mắt để kiểm tra lại nhé!',
    });
  }

  clearFailedAttempts(ip);
  const token = issueAdminToken();
  setAdminSessionCookie(req, res, token);
  return res.json({
    authenticated: true,
    token,
    message: 'Chào mừng Chủ Tiệm quay trở lại — Quyền quản lý đã khóa cố định vĩnh viễn!',
  });
});

// Server-side cryptographic verification for Firebase Google ID Tokens (Owner only)
interface FirebaseClientConfig {
  projectId: string;
  apiKey: string;
}

const FIREBASE_CLIENT_CONFIG: FirebaseClientConfig | null = (() => {
  try {
    const cfgPath = path.resolve(__dirname, 'firebase-applet-config.json');
    if (!fs.existsSync(cfgPath)) return null;
    const parsed = JSON.parse(fs.readFileSync(cfgPath, 'utf8')) as {
      projectId?: unknown;
      apiKey?: unknown;
    };
    if (typeof parsed.projectId === 'string' && parsed.projectId.trim()) {
      return {
        projectId: parsed.projectId.trim(),
        apiKey: typeof parsed.apiKey === 'string' ? parsed.apiKey.trim() : '',
      };
    }
  } catch {
    // Ignore missing or unreadable firebase-applet-config.json
  }
  return null;
})();

const FIREBASE_CERTS_URL =
  'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';
let cachedFirebaseCerts: Record<string, string> = {};
let cachedFirebaseCertsExpiresAt = 0;

async function getFirebasePublicCerts(forceRefresh = false): Promise<Record<string, string>> {
  const now = Date.now();
  if (!forceRefresh && now < cachedFirebaseCertsExpiresAt && Object.keys(cachedFirebaseCerts).length > 0) {
    return cachedFirebaseCerts;
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch(FIREBASE_CERTS_URL, { signal: controller.signal });
    if (!res.ok) {
      return cachedFirebaseCerts;
    }
    const json = (await res.json()) as Record<string, string>;
    if (json && typeof json === 'object' && !Array.isArray(json)) {
      cachedFirebaseCerts = json;
      const cacheControl = String(res.headers.get('cache-control') || '');
      const maxAgeMatch = cacheControl.match(/max-age=(\d+)/i);
      const maxAgeSec = maxAgeMatch ? Math.min(86400, Math.max(60, Number(maxAgeMatch[1]))) : 3600;
      cachedFirebaseCertsExpiresAt = now + maxAgeSec * 1000;
    }
    return cachedFirebaseCerts;
  } finally {
    clearTimeout(timer);
  }
}

async function verifyOwnerFirebaseIdToken(
  idToken: string
): Promise<{ ok: true; email: string } | { ok: false; status: number; error: string }> {
  const cfg = FIREBASE_CLIENT_CONFIG;
  if (!cfg || !cfg.projectId) {
    return {
      ok: false,
      status: 503,
      error: 'Máy chủ chưa có cấu hình Firebase project để xác thực Google.',
    };
  }
  const parts = idToken.split('.');
  if (parts.length !== 3) {
    return { ok: false, status: 400, error: 'Phiên đăng nhập Google không hợp lệ.' };
  }
  const [headerB64, payloadB64, sigB64] = parts;
  let header: { alg?: unknown; kid?: unknown };
  let payload: {
    aud?: unknown;
    iss?: unknown;
    sub?: unknown;
    exp?: unknown;
    iat?: unknown;
    auth_time?: unknown;
    email?: unknown;
    email_verified?: unknown;
  };
  try {
    header = JSON.parse(Buffer.from(headerB64, 'base64url').toString('utf8')) as typeof header;
    payload = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8')) as typeof payload;
  } catch {
    return { ok: false, status: 400, error: 'Token xác thực Google bị lỗi định dạng.' };
  }

  if (header.alg !== 'RS256' || typeof header.kid !== 'string' || !header.kid) {
    return { ok: false, status: 401, error: 'Chữ ký Google không hợp lệ.' };
  }

  const nowSec = Math.floor(Date.now() / 1000);
  const expectedIssuer = `https://securetoken.google.com/${cfg.projectId}`;
  if (
    payload.aud !== cfg.projectId ||
    payload.iss !== expectedIssuer ||
    typeof payload.sub !== 'string' ||
    !payload.sub ||
    payload.sub.length > 128 ||
    typeof payload.exp !== 'number' ||
    payload.exp <= nowSec - 30 ||
    typeof payload.iat !== 'number' ||
    payload.iat > nowSec + 120 ||
    typeof payload.auth_time !== 'number' ||
    payload.auth_time > nowSec + 120
  ) {
    return {
      ok: false,
      status: 401,
      error: 'Phiên Google đã hết hạn hoặc không đúng dự án. Anh đăng nhập Google lại nhé!',
    };
  }

  let verifiedSig = false;
  try {
    let certs = await getFirebasePublicCerts(false);
    let certPem = certs[header.kid];
    if (!certPem) {
      certs = await getFirebasePublicCerts(true);
      certPem = certs[header.kid];
    }
    if (certPem) {
      const verifier = crypto.createVerify('RSA-SHA256');
      verifier.update(`${headerB64}.${payloadB64}`);
      verifier.end();
      verifiedSig = verifier.verify(certPem, Buffer.from(sigB64, 'base64url'));
    }
  } catch {
    verifiedSig = false;
  }

  if (!verifiedSig && cfg.apiKey) {
    // Fallback verification directly through Google Identity Toolkit if public cert fetch was blocked
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    try {
      const lookupRes = await fetch(
        `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(cfg.apiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ idToken }),
          signal: controller.signal,
        }
      );
      if (lookupRes.ok) {
        const lookupData = (await lookupRes.json()) as {
          users?: Array<{ email?: unknown; emailVerified?: unknown }>;
        };
        const u = Array.isArray(lookupData.users) ? lookupData.users[0] : undefined;
        if (u && u.emailVerified === true && verifyOwnerEmail(u.email)) {
          return { ok: true, email: String(u.email).trim().toLowerCase() };
        }
        return {
          ok: false,
          status: 403,
          error: 'Tài khoản Google này không phải Chủ Tiệm đã đăng ký (sylus1012@gmail.com).',
        };
      }
    } catch {
      // Keep error below
    } finally {
      clearTimeout(timer);
    }
  }

  if (!verifiedSig) {
    return {
      ok: false,
      status: 401,
      error: 'Không xác minh được chữ ký Google từ máy chủ. Anh thử lại nhé!',
    };
  }

  if (payload.email_verified !== true || !verifyOwnerEmail(payload.email)) {
    return {
      ok: false,
      status: 403,
      error: 'Chỉ tài khoản Google Chủ Tiệm đã xác minh (sylus1012@gmail.com) mới được mở khóa!',
    };
  }

  return { ok: true, email: String(payload.email).trim().toLowerCase() };
}

// Login as Chủ Tiệm via verified Firebase Google ID Token
app.post('/api/admin/login-google', async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const ip = getClientIp(req);
  if (isRateLimited(ip)) {
    return res.status(429).json({
      error: 'Bạn đã thử quá nhiều lần. Vui lòng quay lại sau 5 phút.',
    });
  }
  const idToken = typeof req.body?.idToken === 'string' ? req.body.idToken.trim() : '';
  if (idToken.length < 100 || idToken.length > 8192) {
    return res.status(400).json({ error: 'Thiếu mã xác thực Google hợp lệ.' });
  }
  const result = await verifyOwnerFirebaseIdToken(idToken);
  if (!result.ok) {
    if (result.status === 401 || result.status === 403) {
      recordFailedAttempt(ip);
    }
    return res.status(result.status).json({ error: result.error });
  }
  clearFailedAttempts(ip);
  const token = issueAdminToken();
  setAdminSessionCookie(req, res, token);
  return res.json({
    authenticated: true,
    token,
    message: 'Đã xác thực Google Chủ Tiệm — Quyền quản lý đã khóa cố định!',
  });
});

// Owner permission stays permanently locked after login (does not revert back to Guest mode)
app.post('/api/admin/logout', (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  return res.json({
    authenticated: verifyAdminRequest(req),
    locked: true,
  });
});

// ============================================================================
// Shared Server-Side Máy Nghe Nhạc Store & Routes
// Guests can fetch & listen freely; ONLY verified Admin (Chủ Tiệm) can add/delete.
// ============================================================================
interface SharedMusicTrack {
  id: string;
  title: string;
  artist: string;
  youtubeUrl?: string;
  youtubeId?: string;
  zone: string;
  playlist: string;
  genre?: string;
  melodyPreset?: 'musicbox' | 'lullaby' | 'cafe' | 'starlight';
  isFavorite?: boolean;
  addedByAdmin?: boolean;
  isPreset?: boolean;
}

const VALID_MUSIC_GENRES = new Set([
  'Nhạc Việt',
  'Nhạc Trung',
  'Nhạc Hàn',
  'Nhạc Nhật',
  'Nhạc Âu Mỹ',
  'Other Music',
]);

function normalizeMusicGenre(input: unknown): string {
  if (typeof input === 'string') {
    const trimmed = input.trim();
    if (VALID_MUSIC_GENRES.has(trimmed)) return trimmed;
  }
  return 'Other Music';
}

interface SharedMusicStoreData {
  tracks: SharedMusicTrack[];
  deletedPresetIds: string[];
  deletedTrackIds: string[];
}

const PRESET_MUSIC_TRACKS: SharedMusicTrack[] = [
  {
    id: 'track-1',
    title: 'Hộp Nhạc Tiệm Bánh Giấc Mơ',
    artist: 'Dream Bakery Music Box',
    zone: 'Trang Chủ',
    playlist: 'Nhạc Nền Tiệm Bánh',
    genre: 'Other Music',
    melodyPreset: 'musicbox',
    isFavorite: true,
    addedByAdmin: true,
    isPreset: true,
  },
  {
    id: 'track-2',
    title: 'Trà Chiều Sữa Dâu Pastel',
    artist: 'Sweet Bloom Lo-fi',
    zone: 'Góc Cửa Tiệm',
    playlist: 'Nhạc Nền Tiệm Bánh',
    genre: 'Other Music',
    melodyPreset: 'cafe',
    isFavorite: false,
    addedByAdmin: true,
    isPreset: true,
  },
  {
    id: 'track-3',
    title: 'Ánh Sao Rừng Nấm Thần Tiên',
    artist: 'Starlight Chimes',
    zone: 'Khu Rừng Kỳ Ảo',
    playlist: 'Playlist Sự Kiện',
    genre: 'Other Music',
    melodyPreset: 'starlight',
    isFavorite: false,
    addedByAdmin: true,
    isPreset: true,
  },
  {
    id: 'track-4',
    title: 'Lời Ru Của Linh Thú Nhỏ',
    artist: 'Cloudcream Lullaby',
    zone: 'Công Viên Linh Thú',
    playlist: 'Thư Giãn Đêm Muộn',
    genre: 'Other Music',
    melodyPreset: 'lullaby',
    isFavorite: false,
    addedByAdmin: true,
    isPreset: true,
  },
];

const PRESET_TRACK_ID_SET = new Set(PRESET_MUSIC_TRACKS.map((t) => t.id));
const SHARED_MUSIC_DATA_DIR = path.resolve(__dirname, 'data');
const SHARED_MUSIC_STORE_PATH = path.resolve(SHARED_MUSIC_DATA_DIR, 'shared-music.json');
const YOUTUBE_ID_REGEX = /^[a-zA-Z0-9_-]{11}$/;

function extractSafeServerYoutubeId(input: unknown): string | null {
  if (typeof input !== 'string') return null;
  const trimmed = input.trim();
  if (!trimmed) return null;
  if (YOUTUBE_ID_REGEX.test(trimmed)) return trimmed;
  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.toLowerCase();
    let candidate: string | null = null;
    if (host === 'youtu.be') {
      candidate = parsed.pathname.split('/').filter(Boolean)[0] || null;
    } else if (
      host === 'youtube.com' ||
      host === 'www.youtube.com' ||
      host === 'm.youtube.com' ||
      host === 'music.youtube.com'
    ) {
      if (parsed.pathname === '/watch') {
        candidate = parsed.searchParams.get('v');
      } else if (parsed.pathname.startsWith('/embed/') || parsed.pathname.startsWith('/shorts/')) {
        candidate = parsed.pathname.split('/')[2] || null;
      }
    }
    return candidate && YOUTUBE_ID_REGEX.test(candidate) ? candidate : null;
  } catch {
    return null;
  }
}

function getSharedTrackTimestamp(track: SharedMusicTrack, fallbackIndex: number): number {
  const tsMatch = /^track-(\d{10,})-/.exec(track.id);
  if (tsMatch) {
    const parsed = Number(tsMatch[1]);
    if (Number.isFinite(parsed)) return parsed;
  }
  const presetMatch = /^track-(\d+)$/.exec(track.id);
  if (presetMatch) {
    return Number(presetMatch[1]);
  }
  return Number.MAX_SAFE_INTEGER - 100000 + fallbackIndex;
}

function sortSharedTracksChronologically(tracks: SharedMusicTrack[]): SharedMusicTrack[] {
  return tracks
    .map((track, idx) => ({ track, idx, ts: getSharedTrackTimestamp(track, idx) }))
    .sort((a, b) => (a.ts !== b.ts ? a.ts - b.ts : a.idx - b.idx))
    .map((entry) => entry.track);
}

function readSharedMusicStore(): SharedMusicStoreData {
  try {
    if (fs.existsSync(SHARED_MUSIC_STORE_PATH)) {
      const raw = fs.readFileSync(SHARED_MUSIC_STORE_PATH, 'utf8');
      const parsed = JSON.parse(raw) as Partial<SharedMusicStoreData>;
      const deletedPresetIds = Array.isArray(parsed.deletedPresetIds)
        ? Array.from(
            new Set(
              parsed.deletedPresetIds
                .map((id) => String(id).trim())
                .filter((id) => PRESET_TRACK_ID_SET.has(id))
            )
          )
        : [];
      const deletedTrackIds = Array.isArray(parsed.deletedTrackIds)
        ? Array.from(
            new Set(
              parsed.deletedTrackIds
                .map((id) => String(id).trim())
                .filter((id) => id.length > 0 && id.length <= 80)
            )
          )
        : [];
      const deletedSet = new Set([...deletedPresetIds, ...deletedTrackIds]);
      const tracks = Array.isArray(parsed.tracks)
        ? sortSharedTracksChronologically(
            parsed.tracks
              .filter(
                (t): t is SharedMusicTrack =>
                  Boolean(t && typeof t.id === 'string' && typeof t.title === 'string') &&
                  !deletedSet.has(t.id)
              )
              .map((t) => ({
                ...t,
                isPreset: t.isPreset === true || PRESET_TRACK_ID_SET.has(t.id),
              }))
          )
        : PRESET_MUSIC_TRACKS.filter((t) => !deletedSet.has(t.id));
      return { tracks, deletedPresetIds, deletedTrackIds };
    }
  } catch {
    // Fallback to clean preset seed if file cannot be read
  }
  return {
    tracks: PRESET_MUSIC_TRACKS.map((t) => ({ ...t })),
    deletedPresetIds: [],
    deletedTrackIds: [],
  };
}

function writeSharedMusicStore(store: SharedMusicStoreData): void {
  try {
    fs.mkdirSync(SHARED_MUSIC_DATA_DIR, { recursive: true });
    fs.writeFileSync(SHARED_MUSIC_STORE_PATH, JSON.stringify(store, null, 2), 'utf8');
  } catch (err) {
    console.warn('Could not persist shared music store:', err instanceof Error ? err.message : String(err));
  }
}

// Public read endpoint: ALL guests & visitors can fetch & listen to the shared playlist
app.get('/api/music/tracks', (_req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const store = readSharedMusicStore();
  return res.json({
    tracks: store.tracks,
    deletedPresetIds: store.deletedPresetIds,
    deletedTrackIds: store.deletedTrackIds,
  });
});

// Admin-only: Add a new track to Máy Nghe Nhạc (strictly forbidden for guests)
app.post('/api/music/tracks', (req, res) => {
  if (!verifyAdminRequest(req)) {
    return res.status(401).json({
      error: 'Khách truy cập chỉ được nghe nhạc. Chỉ Chủ Tiệm mới có quyền thêm bài hát.',
    });
  }

  const title = typeof req.body?.title === 'string' ? req.body.title.trim().slice(0, 120) : '';
  const artist =
    typeof req.body?.artist === 'string' && req.body.artist.trim()
      ? req.body.artist.trim().slice(0, 80)
      : 'Chủ Tiệm Bánh';
  const zone =
    typeof req.body?.zone === 'string' && req.body.zone.trim()
      ? req.body.zone.trim().slice(0, 60)
      : 'Toàn Tiệm';
  const playlist =
    typeof req.body?.playlist === 'string' && req.body.playlist.trim()
      ? req.body.playlist.trim().slice(0, 60)
      : 'Playlist Chủ Tiệm';
  const genre = normalizeMusicGenre(req.body?.genre);
  const youtubeUrlRaw =
    typeof req.body?.youtubeUrl === 'string' ? req.body.youtubeUrl.trim().slice(0, 300) : '';

  if (!title) {
    return res.status(400).json({ error: 'Vui lòng nhập tên bài hát.' });
  }

  let youtubeId: string | undefined;
  let youtubeUrl: string | undefined;
  if (youtubeUrlRaw) {
    const parsedId = extractSafeServerYoutubeId(youtubeUrlRaw);
    if (!parsedId) {
      return res.status(400).json({
        error: 'Liên kết YouTube chưa hợp lệ (ví dụ: https://www.youtube.com/watch?v=...).',
      });
    }
    youtubeId = parsedId;
    youtubeUrl = `https://www.youtube.com/watch?v=${parsedId}`;
  }

  const store = readSharedMusicStore();
  const newTrack: SharedMusicTrack = {
    id: `track-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
    title,
    artist,
    youtubeUrl,
    youtubeId,
    zone,
    playlist,
    genre,
    melodyPreset: youtubeId ? undefined : 'musicbox',
    addedByAdmin: true,
    isPreset: false,
  };

  store.tracks = sortSharedTracksChronologically([...store.tracks, newTrack]);
  writeSharedMusicStore(store);

  return res.status(201).json({
    ok: true,
    track: newTrack,
    tracks: store.tracks,
    deletedPresetIds: store.deletedPresetIds,
    deletedTrackIds: store.deletedTrackIds,
  });
});

// Admin-only: Lossless sync/restore of admin music tracks (heals server store after restarts)
app.post('/api/music/tracks/sync', (req, res) => {
  if (!verifyAdminRequest(req)) {
    return res.status(401).json({
      error: 'Chỉ Chủ Tiệm mới có quyền đồng bộ kho nhạc.',
    });
  }

  const incomingTracksRaw = Array.isArray(req.body?.tracks) ? req.body.tracks : [];
  const incomingDeletedPresetsRaw = Array.isArray(req.body?.deletedPresetIds)
    ? req.body.deletedPresetIds
    : [];
  const incomingDeletedTracksRaw = Array.isArray(req.body?.deletedTrackIds)
    ? req.body.deletedTrackIds
    : [];

  const store = readSharedMusicStore();
  const mergedDeletedPresets = Array.from(
    new Set([
      ...store.deletedPresetIds,
      ...incomingDeletedPresetsRaw
        .map((id: unknown) => String(id).trim())
        .filter((id: string) => PRESET_TRACK_ID_SET.has(id)),
    ])
  );
  const mergedDeletedTracks = Array.from(
    new Set([
      ...store.deletedTrackIds,
      ...incomingDeletedTracksRaw
        .map((id: unknown) => String(id).trim())
        .filter((id: string) => id.length > 0 && id.length <= 80 && /^[a-zA-Z0-9_-]+$/.test(id)),
    ])
  );
  const deletedSet = new Set([...mergedDeletedPresets, ...mergedDeletedTracks]);

  const byId = new Map<string, SharedMusicTrack>();
  const orderedIds: string[] = [];

  // Put incoming tracks first (so newly added custom tracks keep their newest-first order)
  for (const raw of incomingTracksRaw.slice(0, 300)) {
    if (!raw || typeof raw !== 'object') continue;
    const rec = raw as Record<string, unknown>;
    const id = typeof rec.id === 'string' ? rec.id.trim() : '';
    const title = typeof rec.title === 'string' ? rec.title.trim().slice(0, 120) : '';
    if (!id || id.length > 80 || !/^[a-zA-Z0-9_-]+$/.test(id) || !title) continue;
    if (deletedSet.has(id) || byId.has(id)) continue;

    const isPreset = rec.isPreset === true || PRESET_TRACK_ID_SET.has(id);
    const ytId =
      extractSafeServerYoutubeId(rec.youtubeId) || extractSafeServerYoutubeId(rec.youtubeUrl);
    const sanitized: SharedMusicTrack = {
      id,
      title,
      artist:
        typeof rec.artist === 'string' && rec.artist.trim()
          ? rec.artist.trim().slice(0, 80)
          : 'Chủ Tiệm Bánh',
      youtubeId: ytId || undefined,
      youtubeUrl: ytId ? `https://www.youtube.com/watch?v=${ytId}` : undefined,
      zone:
        typeof rec.zone === 'string' && rec.zone.trim()
          ? rec.zone.trim().slice(0, 60)
          : 'Toàn Tiệm',
      playlist:
        typeof rec.playlist === 'string' && rec.playlist.trim()
          ? rec.playlist.trim().slice(0, 60)
          : 'Playlist Chủ Tiệm',
      genre: normalizeMusicGenre(rec.genre),
      melodyPreset: ytId
        ? undefined
        : rec.melodyPreset === 'lullaby' ||
            rec.melodyPreset === 'cafe' ||
            rec.melodyPreset === 'starlight'
          ? rec.melodyPreset
          : 'musicbox',
      addedByAdmin: true,
      isPreset,
    };
    byId.set(id, sanitized);
    orderedIds.push(id);
  }

  // Merge any existing server tracks not already included
  for (const existing of store.tracks) {
    if (deletedSet.has(existing.id)) continue;
    if (!byId.has(existing.id)) {
      byId.set(existing.id, existing);
      orderedIds.push(existing.id);
    }
  }

  store.tracks = sortSharedTracksChronologically(
    orderedIds.map((id) => byId.get(id)!).filter(Boolean)
  );
  store.deletedPresetIds = mergedDeletedPresets;
  store.deletedTrackIds = mergedDeletedTracks;
  writeSharedMusicStore(store);

  return res.json({
    ok: true,
    tracks: store.tracks,
    deletedPresetIds: store.deletedPresetIds,
    deletedTrackIds: store.deletedTrackIds,
  });
});

// Admin-only: Update genre of an existing track
app.patch('/api/music/tracks/:id', (req, res) => {
  if (!verifyAdminRequest(req)) {
    return res.status(401).json({
      error: 'Khách truy cập chỉ được nghe nhạc. Chỉ Chủ Tiệm mới có quyền phân loại thể loại nhạc.',
    });
  }

  const rawId = typeof req.params.id === 'string' ? req.params.id.trim() : '';
  if (!rawId || rawId.length > 80 || !/^[a-zA-Z0-9_-]+$/.test(rawId)) {
    return res.status(400).json({ error: 'Mã bài hát không hợp lệ.' });
  }

  const genre = normalizeMusicGenre(req.body?.genre);
  const store = readSharedMusicStore();
  const targetIdx = store.tracks.findIndex((t) => t.id === rawId);
  if (targetIdx < 0) {
    return res.status(404).json({ error: 'Không tìm thấy bài hát cần cập nhật.' });
  }

  const updatedTrack: SharedMusicTrack = {
    ...store.tracks[targetIdx],
    genre,
  };
  store.tracks[targetIdx] = updatedTrack;
  writeSharedMusicStore(store);

  return res.json({
    ok: true,
    track: updatedTrack,
    tracks: store.tracks,
    deletedPresetIds: store.deletedPresetIds,
    deletedTrackIds: store.deletedTrackIds,
  });
});

// Admin-only: Permanently delete ALL pre-installed (preset) tracks
app.delete('/api/music/tracks/presets/all', (req, res) => {
  if (!verifyAdminRequest(req)) {
    return res.status(401).json({
      error: 'Khách truy cập chỉ được nghe nhạc. Chỉ Chủ Tiệm mới có quyền xóa nhạc cài sẵn.',
    });
  }

  const store = readSharedMusicStore();
  const allPresetIds = Array.from(PRESET_TRACK_ID_SET);
  store.deletedPresetIds = Array.from(new Set([...store.deletedPresetIds, ...allPresetIds]));
  store.tracks = store.tracks.filter(
    (t) => !t.isPreset && !PRESET_TRACK_ID_SET.has(t.id)
  );
  writeSharedMusicStore(store);

  return res.json({
    ok: true,
    tracks: store.tracks,
    deletedPresetIds: store.deletedPresetIds,
    deletedTrackIds: store.deletedTrackIds,
  });
});

// Admin-only: Permanently delete a single track (preset or custom)
app.delete('/api/music/tracks/:id', (req, res) => {
  if (!verifyAdminRequest(req)) {
    return res.status(401).json({
      error: 'Khách truy cập chỉ được nghe nhạc. Chỉ Chủ Tiệm mới có quyền xóa bài hát.',
    });
  }

  const rawId = typeof req.params.id === 'string' ? req.params.id.trim() : '';
  if (!rawId || rawId.length > 80 || !/^[a-zA-Z0-9_-]+$/.test(rawId)) {
    return res.status(400).json({ error: 'Mã bài hát không hợp lệ.' });
  }

  const store = readSharedMusicStore();
  const target = store.tracks.find((t) => t.id === rawId);
  const isPresetTrack = Boolean(target?.isPreset || PRESET_TRACK_ID_SET.has(rawId));

  store.tracks = store.tracks.filter((t) => t.id !== rawId);
  if (isPresetTrack && PRESET_TRACK_ID_SET.has(rawId)) {
    store.deletedPresetIds = Array.from(new Set([...store.deletedPresetIds, rawId]));
  } else {
    store.deletedTrackIds = Array.from(new Set([...store.deletedTrackIds, rawId]));
  }
  writeSharedMusicStore(store);

  return res.json({
    ok: true,
    tracks: store.tracks,
    deletedPresetIds: store.deletedPresetIds,
    deletedTrackIds: store.deletedTrackIds,
  });
});

// ============================================================================
// Public Shared Bakery Catalog Store (/api/public/catalog)
// ALL visitors (any email / guest) can read published characters, collections,
// worlds & tags instantly; ONLY verified Chủ Tiệm (Admin) can publish updates.
// ============================================================================
interface SharedCatalogData {
  initialized: boolean;
  updatedAt: number;
  characters: Array<Record<string, unknown>>;
  deletedCharacterIds: string[];
  collections: Array<Record<string, unknown>>;
  deletedCollectionIds: string[];
  worlds: Array<Record<string, unknown>>;
  tags: Array<Record<string, unknown>>;
  deletedTagNames: string[];
  pastryCategories: Array<Record<string, unknown>>;
  deletedPastryCategoryIds: string[];
  prompts: Array<Record<string, unknown>>;
  deletedPromptIds: string[];
  customCharacterImages: Array<Record<string, unknown>>;
  deletedCustomImageIds: string[];
}

function sanitizeIdList(raw: unknown, maxLen = 1000): string[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of raw) {
    if (typeof item !== 'string') continue;
    const clean = item.trim();
    if (!clean || clean.length > 160 || seen.has(clean)) continue;
    seen.add(clean);
    out.push(clean);
    if (out.length >= maxLen) break;
  }
  return out;
}

function sanitizeDeletedCollectionIds(raw: unknown): string[] {
  return sanitizeIdList(raw, 500);
}

function getRecordTimestamp(item: Record<string, unknown>): number {
  const updated = typeof item.updatedAt === 'number' && Number.isFinite(item.updatedAt) ? item.updatedAt : 0;
  const created = typeof item.createdAt === 'number' && Number.isFinite(item.createdAt) ? item.createdAt : 0;
  return Math.max(updated, created);
}

function mergeRecordsWithTombstones(
  existing: Array<Record<string, unknown>>,
  incoming: Array<Record<string, unknown>>,
  deletedIds: Set<string>,
  maxItems: number,
  preferIncomingOnEqual = true
): Array<Record<string, unknown>> {
  const byId = new Map<string, Record<string, unknown>>();
  for (const item of existing) {
    if (!item || typeof item !== 'object' || typeof item.id !== 'string') continue;
    const id = item.id.trim();
    if (!id || deletedIds.has(id)) continue;
    byId.set(id, item);
  }
  for (const item of incoming) {
    if (!item || typeof item !== 'object' || typeof item.id !== 'string') continue;
    const id = item.id.trim();
    if (!id || deletedIds.has(id)) continue;
    const prev = byId.get(id);
    if (!prev) {
      byId.set(id, item);
    } else {
      const prevTs = getRecordTimestamp(prev);
      const nextTs = getRecordTimestamp(item);
      if (nextTs > prevTs || (nextTs === prevTs && preferIncomingOnEqual)) {
        byId.set(id, item);
      }
    }
  }
  return Array.from(byId.values()).slice(0, maxItems);
}

const SHARED_CATALOG_STORE_PATH = path.resolve(SHARED_MUSIC_DATA_DIR, 'shared-catalog.json');
let sharedCatalogCache: SharedCatalogData | null = null;
let sharedCatalogPayloadCache: {
  updatedAt: number;
  publicRaw: Buffer;
  publicGzip: Buffer;
  adminRaw: Buffer;
  adminGzip: Buffer;
} | null = null;

function buildCatalogPayloadCache(store: SharedCatalogData) {
  const publicJson = JSON.stringify({
    initialized: store.initialized,
    updatedAt: store.updatedAt,
    characters: store.characters.filter((c) => c && c.visibility === 'public'),
    deletedCharacterIds: store.deletedCharacterIds,
    collections: store.collections,
    deletedCollectionIds: store.deletedCollectionIds,
    worlds: store.worlds,
    tags: store.tags,
    deletedTagNames: store.deletedTagNames,
    pastryCategories: store.pastryCategories,
    deletedPastryCategoryIds: store.deletedPastryCategoryIds,
    prompts: store.prompts,
    deletedPromptIds: store.deletedPromptIds,
    customCharacterImages: store.customCharacterImages,
    deletedCustomImageIds: store.deletedCustomImageIds,
  });
  const adminJson = JSON.stringify({
    initialized: store.initialized,
    updatedAt: store.updatedAt,
    characters: store.characters,
    deletedCharacterIds: store.deletedCharacterIds,
    collections: store.collections,
    deletedCollectionIds: store.deletedCollectionIds,
    worlds: store.worlds,
    tags: store.tags,
    deletedTagNames: store.deletedTagNames,
    pastryCategories: store.pastryCategories,
    deletedPastryCategoryIds: store.deletedPastryCategoryIds,
    prompts: store.prompts,
    deletedPromptIds: store.deletedPromptIds,
    customCharacterImages: store.customCharacterImages,
    deletedCustomImageIds: store.deletedCustomImageIds,
  });
  const publicRaw = Buffer.from(publicJson, 'utf8');
  const adminRaw = Buffer.from(adminJson, 'utf8');
  sharedCatalogPayloadCache = {
    updatedAt: store.updatedAt,
    publicRaw,
    publicGzip: zlib.gzipSync(publicRaw, { level: 4 }),
    adminRaw,
    adminGzip: zlib.gzipSync(adminRaw, { level: 4 }),
  };
  return sharedCatalogPayloadCache;
}

function readSharedCatalog(): SharedCatalogData {
  if (sharedCatalogCache) return sharedCatalogCache;
  try {
    if (fs.existsSync(SHARED_CATALOG_STORE_PATH)) {
      const raw = fs.readFileSync(SHARED_CATALOG_STORE_PATH, 'utf8');
      const parsed = JSON.parse(raw) as Partial<SharedCatalogData>;
      const deletedCharacterIds = sanitizeIdList(parsed.deletedCharacterIds, 1000);
      const deletedCharSet = new Set(deletedCharacterIds);
      const deletedCollectionIds = sanitizeDeletedCollectionIds(parsed.deletedCollectionIds);
      const deletedColSet = new Set(deletedCollectionIds);
      const deletedPromptIds = sanitizeIdList(parsed.deletedPromptIds, 1000);
      const deletedPromptSet = new Set(deletedPromptIds);
      const deletedCustomImageIds = sanitizeIdList(parsed.deletedCustomImageIds, 1000);
      const deletedImgSet = new Set(deletedCustomImageIds);

      const rawCharacters = Array.isArray(parsed.characters) ? parsed.characters : [];
      const rawCollections = Array.isArray(parsed.collections) ? parsed.collections : [];
      const rawPrompts = Array.isArray(parsed.prompts) ? parsed.prompts : [];
      const rawCustomImages = Array.isArray(parsed.customCharacterImages)
        ? parsed.customCharacterImages
        : [];

      const serverBlockedTags = new Set([
        'bá đạo',
        'yandere',
        'tsundere',
        'kuudere',
        'dandere',
        'cold',
        'soft',
        'villain',
        'ceo',
        'oc',
        'anime world',
      ]);
      const parsedDeletedTagNames = Array.isArray(parsed.deletedTagNames)
        ? Array.from(
            new Set([
              'anime world',
              ...parsed.deletedTagNames.map((n) => String(n).trim().toLowerCase()).filter(Boolean),
            ])
          )
        : ['anime world'];
      const deletedTagNameSet = new Set([...serverBlockedTags, ...parsedDeletedTagNames]);
      const cleanedTags = Array.isArray(parsed.tags)
        ? parsed.tags.filter(
            (t) =>
              Boolean(
                t &&
                  typeof t === 'object' &&
                  typeof t.name === 'string' &&
                  t.name.trim() &&
                  !deletedTagNameSet.has(t.name.trim().toLowerCase())
              )
          )
        : [];

      sharedCatalogCache = {
        initialized: Boolean(parsed.initialized),
        updatedAt: typeof parsed.updatedAt === 'number' ? parsed.updatedAt : Date.now(),
        characters: rawCharacters.filter(
          (c) => Boolean(c && typeof c === 'object' && typeof c.id === 'string' && !deletedCharSet.has(c.id.trim()))
        ),
        deletedCharacterIds,
        collections: rawCollections.filter(
          (c) => Boolean(c && typeof c === 'object' && typeof c.id === 'string' && !deletedColSet.has(c.id.trim()))
        ),
        deletedCollectionIds,
        worlds: Array.isArray(parsed.worlds) ? parsed.worlds : [],
        tags: cleanedTags,
        deletedTagNames: parsedDeletedTagNames,
        pastryCategories: Array.isArray(parsed.pastryCategories)
          ? parsed.pastryCategories.filter(
              (cat) =>
                Boolean(
                  cat &&
                    typeof cat === 'object' &&
                    typeof cat.id === 'string' &&
                    !sanitizeIdList(parsed.deletedPastryCategoryIds, 400).includes(cat.id.trim())
                )
            )
          : [],
        deletedPastryCategoryIds: sanitizeIdList(parsed.deletedPastryCategoryIds, 400),
        prompts: rawPrompts.filter(
          (p) => Boolean(p && typeof p === 'object' && typeof p.id === 'string' && !deletedPromptSet.has(p.id.trim()))
        ),
        deletedPromptIds,
        customCharacterImages: rawCustomImages.filter(
          (img) => Boolean(img && typeof img === 'object' && typeof img.id === 'string' && !deletedImgSet.has(img.id.trim()))
        ),
        deletedCustomImageIds,
      };
      buildCatalogPayloadCache(sharedCatalogCache);
      return sharedCatalogCache;
    }
  } catch {
    // Fallback cleanly if file is unreadable
  }
  sharedCatalogCache = {
    initialized: false,
    updatedAt: 0,
    characters: [],
    deletedCharacterIds: [],
    collections: [],
    deletedCollectionIds: [],
    worlds: [],
    tags: [],
    deletedTagNames: [],
    pastryCategories: [],
    deletedPastryCategoryIds: [],
    prompts: [],
    deletedPromptIds: [],
    customCharacterImages: [],
    deletedCustomImageIds: [],
  };
  buildCatalogPayloadCache(sharedCatalogCache);
  return sharedCatalogCache;
}

function writeSharedCatalog(data: SharedCatalogData): void {
  sharedCatalogCache = data;
  buildCatalogPayloadCache(data);
  try {
    fs.mkdirSync(SHARED_MUSIC_DATA_DIR, { recursive: true });
    const tmpPath = `${SHARED_CATALOG_STORE_PATH}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(data), 'utf8');
    fs.renameSync(tmpPath, SHARED_CATALOG_STORE_PATH);
  } catch (err) {
    console.warn('Could not persist shared catalog:', err instanceof Error ? err.message : String(err));
  }
}

// Public read endpoint — open to ALL guests regardless of email/account
// Uses pre-gzipped in-memory buffer + ETag / ?since= 304 fast-path to prevent event-loop lag
app.get('/api/public/catalog', (req, res) => {
  const isVerifiedAdmin = verifyAdminRequest(req);
  const store = readSharedCatalog();
  const payload =
    sharedCatalogPayloadCache && sharedCatalogPayloadCache.updatedAt === store.updatedAt
      ? sharedCatalogPayloadCache
      : buildCatalogPayloadCache(store);

  const etag = `W/"cat-${isVerifiedAdmin ? 'a' : 'p'}-${store.updatedAt}"`;
  const sinceParam = Number(req.query.since || 0);

  if (
    !isVerifiedAdmin &&
    store.updatedAt > 0 &&
    (req.headers['if-none-match'] === etag || (Number.isFinite(sinceParam) && sinceParam === store.updatedAt))
  ) {
    res.setHeader('ETag', etag);
    res.setHeader('Cache-Control', 'public, max-age=15, stale-while-revalidate=60');
    return res.status(304).end();
  }

  res.setHeader('ETag', etag);
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  if (!isVerifiedAdmin) {
    res.setHeader('Cache-Control', 'public, max-age=15, stale-while-revalidate=60');
  } else {
    res.setHeader('Cache-Control', 'no-store');
  }

  const acceptEncoding = String(req.headers['accept-encoding'] || '');
  if (acceptEncoding.includes('gzip')) {
    const gzipped = isVerifiedAdmin ? payload.adminGzip : payload.publicGzip;
    res.setHeader('Content-Encoding', 'gzip');
    res.setHeader('Vary', 'Accept-Encoding');
    res.setHeader('Content-Length', String(gzipped.length));
    return res.end(gzipped);
  }

  const rawBuf = isVerifiedAdmin ? payload.adminRaw : payload.publicRaw;
  res.setHeader('Content-Length', String(rawBuf.length));
  return res.end(rawBuf);
});

// Admin-only publish endpoint — losslessly merges characters, prompts & custom images using tombstones
// so a stale tab or partial client can NEVER accidentally wipe existing records on disk.
app.put('/api/public/catalog', (req, res) => {
  if (!verifyAdminRequest(req)) {
    return res.status(401).json({
      error: 'Chỉ Chủ Tiệm đã xác thực mới có quyền xuất bản danh mục lên web.',
    });
  }

  const body = (req.body || {}) as Partial<SharedCatalogData>;
  if (!Array.isArray(body.characters)) {
    return res.status(400).json({ error: 'Dữ liệu danh sách nhân vật không hợp lệ.' });
  }

  const existing = readSharedCatalog();

  const incomingCharacters = body.characters
    .filter((c): c is Record<string, unknown> => Boolean(c && typeof c === 'object' && typeof c.id === 'string'))
    .slice(0, 500);
  const incomingCharIds = new Set(incomingCharacters.map((c) => String(c.id).trim()));
  const incomingDeletedCharIds = sanitizeIdList(body.deletedCharacterIds, 1000);
  const incomingDeletedCharSet = new Set(incomingDeletedCharIds);
  // Union existing + incoming tombstones, but allow an explicitly re-saved character (not in incomingDeletedCharSet) to exist
  const mergedDeletedCharacterIds = sanitizeIdList(
    [
      ...existing.deletedCharacterIds.filter((id) => !incomingCharIds.has(id)),
      ...incomingDeletedCharIds,
    ],
    1000
  );
  const deletedCharSet = new Set(mergedDeletedCharacterIds);
  const mergedCharacters = mergeRecordsWithTombstones(
    existing.characters,
    incomingCharacters.filter((c) => !incomingDeletedCharSet.has(String(c.id).trim())),
    deletedCharSet,
    500,
    true
  );

  const deletedCollectionIds = sanitizeDeletedCollectionIds([
    ...existing.deletedCollectionIds,
    ...(Array.isArray(body.deletedCollectionIds) ? body.deletedCollectionIds : []),
  ]);
  const deletedColSet = new Set(deletedCollectionIds);
  const collections = Array.isArray(body.collections)
    ? body.collections
        .filter(
          (c): c is Record<string, unknown> =>
            Boolean(c && typeof c === 'object' && typeof c.id === 'string' && !deletedColSet.has(c.id.trim()))
        )
        .slice(0, 200)
    : existing.collections.filter(
        (c) => Boolean(c && typeof c === 'object' && typeof c.id === 'string' && !deletedColSet.has(c.id.trim()))
      );
  const worlds = Array.isArray(body.worlds)
    ? body.worlds
        .filter((w): w is Record<string, unknown> => Boolean(w && typeof w === 'object' && typeof w.id === 'string'))
        .slice(0, 200)
    : existing.worlds;
  const serverBlockedTagNames = new Set([
    'bá đạo',
    'yandere',
    'tsundere',
    'kuudere',
    'dandere',
    'cold',
    'soft',
    'villain',
    'ceo',
    'oc',
    'anime world',
  ]);
  const incomingTagsList = Array.isArray(body.tags)
    ? body.tags.filter(
        (t): t is Record<string, unknown> =>
          Boolean(t && typeof t === 'object' && typeof t.name === 'string' && String(t.name).trim())
      )
    : [];
  const incomingDeletedTagSet = new Set(
    Array.isArray(body.deletedTagNames)
      ? body.deletedTagNames.map((n) => String(n).trim().toLowerCase()).filter(Boolean)
      : []
  );
  const incomingActiveTagSet = new Set(
    incomingTagsList
      .map((t) => String(t.name).trim().toLowerCase())
      .filter((n) => !incomingDeletedTagSet.has(n) && !serverBlockedTagNames.has(n))
  );
  const deletedTagNames = Array.from(
    new Set(
      [
        'anime world',
        ...existing.deletedTagNames.filter((n) => !incomingActiveTagSet.has(n)),
        ...Array.from(incomingDeletedTagSet),
      ]
        .filter(Boolean)
        .slice(0, 300)
    )
  );
  const effectiveBlockedTags = new Set([...serverBlockedTagNames, ...deletedTagNames]);
  const seenTagNames = new Set<string>();
  const tags: Array<Record<string, unknown>> = [];
  for (const item of [...incomingTagsList, ...existing.tags]) {
    if (!item || typeof item !== 'object' || typeof item.name !== 'string') continue;
    const cleanName = item.name.trim();
    if (!cleanName) continue;
    const key = cleanName.toLowerCase();
    if (effectiveBlockedTags.has(key) || seenTagNames.has(key)) continue;
    seenTagNames.add(key);
    tags.push({ ...item, name: cleanName });
    if (tags.length >= 300) break;
  }

  // Losslessly merge Prompts if provided, otherwise preserve existing disk prompts
  let mergedPrompts = existing.prompts;
  let mergedDeletedPromptIds = existing.deletedPromptIds;
  if (Array.isArray(body.prompts) || Array.isArray(body.deletedPromptIds)) {
    const incomingPrompts = Array.isArray(body.prompts)
      ? body.prompts
          .filter((p): p is Record<string, unknown> => Boolean(p && typeof p === 'object' && typeof p.id === 'string'))
          .slice(0, 500)
      : [];
    const incomingPromptIds = new Set(incomingPrompts.map((p) => String(p.id).trim()));
    const incomingDeletedPrompts = sanitizeIdList(body.deletedPromptIds, 1000);
    const incomingDeletedPromptSet = new Set(incomingDeletedPrompts);
    mergedDeletedPromptIds = sanitizeIdList(
      [
        ...existing.deletedPromptIds.filter((id) => !incomingPromptIds.has(id)),
        ...incomingDeletedPrompts,
      ],
      1000
    );
    mergedPrompts = mergeRecordsWithTombstones(
      existing.prompts,
      incomingPrompts.filter((p) => !incomingDeletedPromptSet.has(String(p.id).trim())),
      new Set(mergedDeletedPromptIds),
      500,
      true
    );
  }

  // Losslessly merge Custom Character Images if provided, otherwise preserve existing disk images
  let mergedCustomImages = existing.customCharacterImages;
  let mergedDeletedCustomImageIds = existing.deletedCustomImageIds;
  if (Array.isArray(body.customCharacterImages) || Array.isArray(body.deletedCustomImageIds)) {
    const incomingImgs = Array.isArray(body.customCharacterImages)
      ? body.customCharacterImages
          .filter((img): img is Record<string, unknown> => Boolean(img && typeof img === 'object' && typeof img.id === 'string'))
          .slice(0, 500)
      : [];
    const incomingImgIds = new Set(incomingImgs.map((img) => String(img.id).trim()));
    const incomingDeletedImgs = sanitizeIdList(body.deletedCustomImageIds, 1000);
    const incomingDeletedImgSet = new Set(incomingDeletedImgs);
    mergedDeletedCustomImageIds = sanitizeIdList(
      [
        ...existing.deletedCustomImageIds.filter((id) => !incomingImgIds.has(id)),
        ...incomingDeletedImgs,
      ],
      1000
    );
    mergedCustomImages = mergeRecordsWithTombstones(
      existing.customCharacterImages,
      incomingImgs.filter((img) => !incomingDeletedImgSet.has(String(img.id).trim())),
      new Set(mergedDeletedCustomImageIds),
      500,
      true
    );
  }

  let mergedPastryCategories = existing.pastryCategories;
  let mergedDeletedPastryCategoryIds = existing.deletedPastryCategoryIds;
  if (Array.isArray(body.pastryCategories) || Array.isArray(body.deletedPastryCategoryIds)) {
    const incomingPastryCats = Array.isArray(body.pastryCategories)
      ? body.pastryCategories
          .filter(
            (cat): cat is Record<string, unknown> =>
              Boolean(cat && typeof cat === 'object' && typeof cat.id === 'string')
          )
          .slice(0, 200)
      : [];
    const incomingPastryIds = new Set(incomingPastryCats.map((cat) => String(cat.id).trim()));
    const incomingDeletedPastry = sanitizeIdList(body.deletedPastryCategoryIds, 400);
    const incomingDeletedPastrySet = new Set(incomingDeletedPastry);
    mergedDeletedPastryCategoryIds = sanitizeIdList(
      [
        ...existing.deletedPastryCategoryIds.filter((id) => !incomingPastryIds.has(id)),
        ...incomingDeletedPastry,
      ],
      400
    );
    mergedPastryCategories = mergeRecordsWithTombstones(
      existing.pastryCategories,
      incomingPastryCats.filter((cat) => !incomingDeletedPastrySet.has(String(cat.id).trim())),
      new Set(mergedDeletedPastryCategoryIds),
      200,
      true
    );
  }

  const next: SharedCatalogData = {
    initialized: true,
    updatedAt: Date.now(),
    characters: mergedCharacters,
    deletedCharacterIds: mergedDeletedCharacterIds,
    collections,
    deletedCollectionIds,
    worlds,
    tags,
    deletedTagNames,
    pastryCategories: mergedPastryCategories,
    deletedPastryCategoryIds: mergedDeletedPastryCategoryIds,
    prompts: mergedPrompts,
    deletedPromptIds: mergedDeletedPromptIds,
    customCharacterImages: mergedCustomImages,
    deletedCustomImageIds: mergedDeletedCustomImageIds,
  };
  writeSharedCatalog(next);
  return res.json({
    ok: true,
    updatedAt: next.updatedAt,
    characterCount: next.characters.length,
    promptCount: next.prompts.length,
  });
});

// Dedicated lightweight Prompt Vault endpoints (/api/prompts)
// Saves/restores Prompt Vault items in <5ms without transmitting heavy character avatar blobs
app.get('/api/prompts', (_req, res) => {
  const store = readSharedCatalog();
  res.setHeader('Cache-Control', 'no-store');
  return res.json({
    prompts: store.prompts,
    deletedPromptIds: store.deletedPromptIds,
    updatedAt: store.updatedAt,
  });
});

app.put('/api/prompts', (req, res) => {
  if (!verifyAdminRequest(req)) {
    return res.status(401).json({
      error: 'Chỉ Chủ Tiệm đã xác thực mới có quyền đồng bộ Kho Lưu Trữ Lệnh.',
    });
  }
  const body = (req.body || {}) as {
    prompts?: Array<Record<string, unknown>>;
    deletedPromptIds?: string[];
  };
  if (!Array.isArray(body.prompts)) {
    return res.status(400).json({ error: 'Dữ liệu danh sách lệnh không hợp lệ.' });
  }
  const existing = readSharedCatalog();
  const incomingPrompts = body.prompts
    .filter((p): p is Record<string, unknown> => Boolean(p && typeof p === 'object' && typeof p.id === 'string'))
    .slice(0, 500);
  const incomingPromptIds = new Set(incomingPrompts.map((p) => String(p.id).trim()));
  const incomingDeleted = sanitizeIdList(body.deletedPromptIds, 1000);
  const incomingDeletedSet = new Set(incomingDeleted);

  const mergedDeletedPromptIds = sanitizeIdList(
    [
      ...existing.deletedPromptIds.filter((id) => !incomingPromptIds.has(id)),
      ...incomingDeleted,
    ],
    1000
  );
  const mergedPrompts = mergeRecordsWithTombstones(
    existing.prompts,
    incomingPrompts.filter((p) => !incomingDeletedSet.has(String(p.id).trim())),
    new Set(mergedDeletedPromptIds),
    500,
    true
  );

  const next: SharedCatalogData = {
    ...existing,
    initialized: true,
    updatedAt: Date.now(),
    prompts: mergedPrompts,
    deletedPromptIds: mergedDeletedPromptIds,
  };
  writeSharedCatalog(next);
  return res.json({
    ok: true,
    updatedAt: next.updatedAt,
    prompts: next.prompts,
    deletedPromptIds: next.deletedPromptIds,
  });
});

// ============================================================================
// Bakery Announcements Store (/api/announcements)
// Syncs New Character Upload Notices & Owner Web/App Modification Notices across Web & App
// ============================================================================
interface ServerAnnouncementsData {
  charNotices: Array<Record<string, unknown>>;
  deletedCharNoticeIds: string[];
  ownerNotices: Array<Record<string, unknown>>;
  deletedOwnerNoticeIds: string[];
  dismissedReleaseVersions: string[];
  autoClearOldUpdatesEnabled: boolean;
  autoClearOldOwnerNoticesEnabled: boolean;
  autoClearSettingsUpdatedAt: number;
  updatedAt: number;
}

const ANNOUNCEMENTS_FILE = path.join(SHARED_MUSIC_DATA_DIR, 'bakery-announcements.json');

function readAnnouncementsStore(): ServerAnnouncementsData {
  try {
    if (fs.existsSync(ANNOUNCEMENTS_FILE)) {
      const raw = JSON.parse(fs.readFileSync(ANNOUNCEMENTS_FILE, 'utf-8')) as Partial<ServerAnnouncementsData>;
      return {
        charNotices: Array.isArray(raw.charNotices) ? raw.charNotices : [],
        deletedCharNoticeIds: sanitizeIdList(raw.deletedCharNoticeIds, 500),
        ownerNotices: Array.isArray(raw.ownerNotices) ? raw.ownerNotices : [],
        deletedOwnerNoticeIds: sanitizeIdList(raw.deletedOwnerNoticeIds, 500),
        dismissedReleaseVersions: sanitizeIdList(raw.dismissedReleaseVersions, 1000),
        autoClearOldUpdatesEnabled:
          typeof raw.autoClearOldUpdatesEnabled === 'boolean' ? raw.autoClearOldUpdatesEnabled : true,
        autoClearOldOwnerNoticesEnabled:
          typeof raw.autoClearOldOwnerNoticesEnabled === 'boolean'
            ? raw.autoClearOldOwnerNoticesEnabled
            : false,
        autoClearSettingsUpdatedAt:
          typeof raw.autoClearSettingsUpdatedAt === 'number' ? raw.autoClearSettingsUpdatedAt : 0,
        updatedAt: typeof raw.updatedAt === 'number' ? raw.updatedAt : 0,
      };
    }
  } catch {
    // Fallback to empty announcements store
  }
  return {
    charNotices: [],
    deletedCharNoticeIds: [],
    ownerNotices: [],
    deletedOwnerNoticeIds: [],
    dismissedReleaseVersions: [],
    autoClearOldUpdatesEnabled: true,
    autoClearOldOwnerNoticesEnabled: false,
    autoClearSettingsUpdatedAt: 0,
    updatedAt: 0,
  };
}

function writeAnnouncementsStore(data: ServerAnnouncementsData): void {
  try {
    if (!fs.existsSync(SHARED_MUSIC_DATA_DIR)) {
      fs.mkdirSync(SHARED_MUSIC_DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(ANNOUNCEMENTS_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch {
    // Ignore write failure
  }
}

app.get('/api/announcements', (_req, res) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  return res.json(readAnnouncementsStore());
});

app.put('/api/announcements', (req, res) => {
  if (!verifyAdminRequest(req)) {
    return res.status(401).json({
      error: 'Chỉ Chủ Tiệm mới có quyền đăng hoặc chỉnh sửa thông báo Tiệm Bánh.',
    });
  }
  const existing = readAnnouncementsStore();
  const body = (req.body || {}) as Partial<ServerAnnouncementsData>;

  const deletedCharNoticeIds = sanitizeIdList(
    [...(existing.deletedCharNoticeIds || []), ...(body.deletedCharNoticeIds || [])],
    500
  );
  const deletedOwnerNoticeIds = sanitizeIdList(
    [...(existing.deletedOwnerNoticeIds || []), ...(body.deletedOwnerNoticeIds || [])],
    500
  );
  const dismissedReleaseVersions = sanitizeIdList(
    [
      ...(existing.dismissedReleaseVersions || []),
      ...(Array.isArray(body.dismissedReleaseVersions) ? body.dismissedReleaseVersions : []),
    ],
    1000
  );

  const existingSettingsTs = existing.autoClearSettingsUpdatedAt || 0;
  const incomingSettingsTs =
    typeof body.autoClearSettingsUpdatedAt === 'number' && Number.isFinite(body.autoClearSettingsUpdatedAt)
      ? body.autoClearSettingsUpdatedAt
      : 0;
  const useIncomingSettings = incomingSettingsTs >= existingSettingsTs;
  const autoClearOldUpdatesEnabled = useIncomingSettings && typeof body.autoClearOldUpdatesEnabled === 'boolean'
    ? body.autoClearOldUpdatesEnabled
    : existing.autoClearOldUpdatesEnabled;
  const autoClearOldOwnerNoticesEnabled =
    useIncomingSettings && typeof body.autoClearOldOwnerNoticesEnabled === 'boolean'
      ? body.autoClearOldOwnerNoticesEnabled
      : existing.autoClearOldOwnerNoticesEnabled;
  const autoClearSettingsUpdatedAt = Math.max(existingSettingsTs, incomingSettingsTs);

  const incomingChar = Array.isArray(body.charNotices)
    ? body.charNotices.filter((x): x is Record<string, unknown> => Boolean(x && typeof x === 'object' && typeof x.id === 'string'))
    : [];
  const incomingOwner = Array.isArray(body.ownerNotices)
    ? body.ownerNotices.filter((x): x is Record<string, unknown> => Boolean(x && typeof x === 'object' && typeof x.id === 'string'))
    : [];

  // Only un-delete if explicitly re-published AFTER the deletion (newer updatedAt than existing store)
  const existingDelCharSet = new Set(sanitizeIdList(existing.deletedCharNoticeIds, 500));
  const existingDelOwnerSet = new Set(sanitizeIdList(existing.deletedOwnerNoticeIds, 500));
  const bodyDelCharSet = new Set(sanitizeIdList(body.deletedCharNoticeIds, 500));
  const bodyDelOwnerSet = new Set(sanitizeIdList(body.deletedOwnerNoticeIds, 500));

  const rePublishedCharIds = new Set(
    incomingChar
      .filter((c) => {
        const id = String(c.id).trim();
        const ts = typeof c.updatedAt === 'number' ? c.updatedAt : 0;
        return !bodyDelCharSet.has(id) && (!existingDelCharSet.has(id) || ts > (existing.updatedAt || 0));
      })
      .map((c) => String(c.id).trim())
  );
  const rePublishedOwnerIds = new Set(
    incomingOwner
      .filter((n) => {
        const id = String(n.id).trim();
        const ts = typeof n.updatedAt === 'number' ? n.updatedAt : 0;
        return !bodyDelOwnerSet.has(id) && (!existingDelOwnerSet.has(id) || ts > (existing.updatedAt || 0));
      })
      .map((n) => String(n.id).trim())
  );

  const finalDelCharIds = deletedCharNoticeIds.filter(
    (id) => bodyDelCharSet.has(id) || !rePublishedCharIds.has(id)
  );
  const finalDelOwnerIds = deletedOwnerNoticeIds.filter(
    (id) => bodyDelOwnerSet.has(id) || !rePublishedOwnerIds.has(id)
  );

  const mergedCharNotices = mergeRecordsWithTombstones(
    existing.charNotices,
    incomingChar,
    new Set(finalDelCharIds),
    60,
    true
  );
  const mergedOwnerNotices = mergeRecordsWithTombstones(
    existing.ownerNotices,
    incomingOwner,
    new Set(finalDelOwnerIds),
    60,
    true
  );

  const next: ServerAnnouncementsData = {
    charNotices: mergedCharNotices,
    deletedCharNoticeIds: finalDelCharIds,
    ownerNotices: mergedOwnerNotices,
    deletedOwnerNoticeIds: finalDelOwnerIds,
    dismissedReleaseVersions,
    autoClearOldUpdatesEnabled,
    autoClearOldOwnerNoticesEnabled,
    autoClearSettingsUpdatedAt,
    updatedAt: Date.now(),
  };
  writeAnnouncementsStore(next);
  return res.json({ ok: true, announcements: next });
});

// ============================================================================
// Sweet Garden & Friendship Cakes Store (/api/sweet-garden/*)
// Completely isolated file (data/sweet-garden.json) so it NEVER affects shared-catalog.json
// ============================================================================
interface ServerFriendshipCake {
  id: string;
  fromId: string;
  fromName: string;
  fromAvatar: string;
  toId: string;
  toName: string;
  cakeId: string;
  cakeName: string;
  cakeEmoji: string;
  spongeColor: string;
  frostingColor: string;
  ribbonColor: string;
  message: string;
  createdAt: number;
  openedAt?: number;
  thankedAt?: number;
  thankNote?: string;
}

interface ServerWishRibbon {
  id: string;
  author: string;
  text: string;
  ribbonColor: string;
  charm: string;
  blessings: number;
  createdAt: number;
  slotIndex: number;
}

interface SweetGardenServerStore {
  updatedAt: number;
  cakes: ServerFriendshipCake[];
  wishes: ServerWishRibbon[];
}

const SWEET_GARDEN_STORE_PATH = path.resolve(SHARED_MUSIC_DATA_DIR, 'sweet-garden.json');
let sweetGardenCache: SweetGardenServerStore | null = null;

function readSweetGardenStore(): SweetGardenServerStore {
  if (sweetGardenCache) return sweetGardenCache;
  try {
    if (fs.existsSync(SWEET_GARDEN_STORE_PATH)) {
      const parsed = JSON.parse(
        fs.readFileSync(SWEET_GARDEN_STORE_PATH, 'utf8')
      ) as Partial<SweetGardenServerStore>;
      sweetGardenCache = {
        updatedAt: typeof parsed.updatedAt === 'number' ? parsed.updatedAt : Date.now(),
        cakes: Array.isArray(parsed.cakes) ? parsed.cakes.slice(0, 300) : [],
        wishes: Array.isArray(parsed.wishes) ? parsed.wishes.slice(0, 200) : [],
      };
      return sweetGardenCache;
    }
  } catch {
    // Fallback cleanly
  }
  sweetGardenCache = {
    updatedAt: Date.now(),
    cakes: [],
    wishes: [],
  };
  return sweetGardenCache;
}

function writeSweetGardenStore(store: SweetGardenServerStore): void {
  sweetGardenCache = store;
  try {
    fs.mkdirSync(SHARED_MUSIC_DATA_DIR, { recursive: true });
    const tmpPath = `${SWEET_GARDEN_STORE_PATH}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(store), 'utf8');
    fs.renameSync(tmpPath, SWEET_GARDEN_STORE_PATH);
  } catch (err) {
    console.warn('Could not persist sweet-garden store:', err instanceof Error ? err.message : String(err));
  }
}

app.get('/api/sweet-garden/state', (_req, res) => {
  const store = readSweetGardenStore();
  res.setHeader('Cache-Control', 'no-store');
  return res.json(store);
});

app.post('/api/sweet-garden/cakes', (req, res) => {
  const body = (req.body || {}) as Partial<ServerFriendshipCake>;
  const fromName = String(body.fromName || '').trim().slice(0, 60);
  const toName = String(body.toName || '').trim().slice(0, 60);
  const cakeName = String(body.cakeName || '').trim().slice(0, 80);
  const message = String(body.message || '').trim().slice(0, 360);
  if (!fromName || !toName || !cakeName) {
    return res.status(400).json({ error: 'Thiếu thông tin người gửi, người nhận hoặc tên bánh.' });
  }
  const store = readSweetGardenStore();
  const id =
    typeof body.id === 'string' && body.id.trim().length > 4
      ? body.id.trim().slice(0, 100)
      : `fcake-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const nextCake: ServerFriendshipCake = {
    id,
    fromId: String(body.fromId || fromName.toLowerCase()).trim().slice(0, 80),
    fromName,
    fromAvatar: String(body.fromAvatar || '🧁').trim().slice(0, 12),
    toId: String(body.toId || toName.toLowerCase()).trim().slice(0, 80),
    toName,
    cakeId: String(body.cakeId || 'strawberry-cloud').trim().slice(0, 60),
    cakeName,
    cakeEmoji: String(body.cakeEmoji || '🎂').trim().slice(0, 12),
    spongeColor: String(body.spongeColor || '#FFE4EC').trim().slice(0, 32),
    frostingColor: String(body.frostingColor || '#FF8FAB').trim().slice(0, 32),
    ribbonColor: String(body.ribbonColor || '#FB7185').trim().slice(0, 32),
    message: message || 'Gửi bạn một chiếc bánh ngọt lành từ Tiệm Bánh Giấc Mơ ♡',
    createdAt: typeof body.createdAt === 'number' && Number.isFinite(body.createdAt) ? body.createdAt : Date.now(),
    openedAt: typeof body.openedAt === 'number' ? body.openedAt : undefined,
    thankedAt: typeof body.thankedAt === 'number' ? body.thankedAt : undefined,
    thankNote: typeof body.thankNote === 'string' ? body.thankNote.slice(0, 200) : undefined,
  };
  const deduped = [nextCake, ...store.cakes.filter((c) => c.id !== id)].slice(0, 300);
  const nextStore: SweetGardenServerStore = {
    ...store,
    updatedAt: Date.now(),
    cakes: deduped,
  };
  writeSweetGardenStore(nextStore);
  return res.json({ ok: true, cake: nextCake, updatedAt: nextStore.updatedAt });
});

app.post('/api/sweet-garden/cakes/:id/open', (req, res) => {
  const id = String(req.params.id || '').trim();
  const thankNote = String((req.body as { thankNote?: string } | undefined)?.thankNote || '')
    .trim()
    .slice(0, 200);
  const store = readSweetGardenStore();
  const now = Date.now();
  let updated: ServerFriendshipCake | null = null;
  const nextCakes = store.cakes.map((c) => {
    if (c.id !== id) return c;
    updated = {
      ...c,
      openedAt: c.openedAt || now,
      thankedAt: now,
      thankNote: thankNote || c.thankNote || 'Cảm ơn chiếc bánh siêu ngọt ngào nhé! 💕',
    };
    return updated;
  });
  if (updated) {
    writeSweetGardenStore({ ...store, updatedAt: now, cakes: nextCakes });
  }
  return res.json({ ok: true, cake: updated });
});

app.post('/api/sweet-garden/wishes', (req, res) => {
  const body = (req.body || {}) as Partial<ServerWishRibbon>;
  const text = String(body.text || '').trim().slice(0, 220);
  if (!text) {
    return res.status(400).json({ error: 'Vui lòng viết điều ước ngọt ngào trước khi treo lên cây.' });
  }
  const store = readSweetGardenStore();
  const id =
    typeof body.id === 'string' && body.id.trim().length > 4
      ? body.id.trim().slice(0, 100)
      : `wish-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const nextWish: ServerWishRibbon = {
    id,
    author: String(body.author || 'Chủ Tiệm').trim().slice(0, 50),
    text,
    ribbonColor: String(body.ribbonColor || 'rose').trim().slice(0, 30),
    charm: String(body.charm || '🌸').trim().slice(0, 10),
    blessings: Math.max(0, Number(body.blessings || 0)),
    createdAt: typeof body.createdAt === 'number' && Number.isFinite(body.createdAt) ? body.createdAt : Date.now(),
    slotIndex:
      typeof body.slotIndex === 'number' && Number.isFinite(body.slotIndex)
        ? Math.abs(Math.floor(body.slotIndex)) % 12
        : store.wishes.length % 12,
  };
  const nextWishes = [nextWish, ...store.wishes.filter((w) => w.id !== id)].slice(0, 200);
  const nextStore: SweetGardenServerStore = {
    ...store,
    updatedAt: Date.now(),
    wishes: nextWishes,
  };
  writeSweetGardenStore(nextStore);
  return res.json({ ok: true, wish: nextWish, updatedAt: nextStore.updatedAt });
});

app.post('/api/sweet-garden/wishes/:id/bless', (req, res) => {
  const id = String(req.params.id || '').trim();
  const store = readSweetGardenStore();
  let updated: ServerWishRibbon | null = null;
  const nextWishes = store.wishes.map((w) => {
    if (w.id !== id) return w;
    updated = { ...w, blessings: (w.blessings || 0) + 1 };
    return updated;
  });
  if (updated) {
    writeSweetGardenStore({ ...store, updatedAt: Date.now(), wishes: nextWishes });
  }
  return res.json({ ok: true, wish: updated });
});

app.delete('/api/sweet-garden/wishes/:id', (req, res) => {
  const id = String(req.params.id || '').trim();
  const store = readSweetGardenStore();
  const nextWishes = store.wishes.filter((w) => w.id !== id);
  writeSweetGardenStore({ ...store, updatedAt: Date.now(), wishes: nextWishes });
  return res.json({ ok: true });
});

// ============================================================================
// Christmas Event 25/12 Server-Backed Leaderboard
// ============================================================================
function clampHallNum(v: unknown, max = 999_999_999_999): number {
  const n = Number(v);
  if (!Number.isFinite(n) || n < 0) return 0;
  return Math.min(max, Math.floor(n));
}

export interface ServerChristmasLeaderboardEntry {
  visitorId: string;
  role: 'owner' | 'guest';
  name: string;
  avatarEmoji: string;
  avatarUrl: string;
  frameId: string;
  eventPoints: number;
  snowflakes: number;
  snowballBestScore: number;
  gingerbreadBestScore: number;
  giftSorterBestScore: number;
  memoryBestMoves: number;
  minigamesCleared: number;
  updatedAt: number;
}

const CHRISTMAS_LEADERBOARD_PATH = path.resolve(SHARED_MUSIC_DATA_DIR, 'christmas-event-leaderboard.json');
let christmasLeaderboardCache: { updatedAt: number; entries: ServerChristmasLeaderboardEntry[] } | null = null;

function readChristmasLeaderboardStore(): { updatedAt: number; entries: ServerChristmasLeaderboardEntry[] } {
  if (christmasLeaderboardCache) return christmasLeaderboardCache;
  try {
    if (fs.existsSync(CHRISTMAS_LEADERBOARD_PATH)) {
      const parsed = JSON.parse(fs.readFileSync(CHRISTMAS_LEADERBOARD_PATH, 'utf8')) as {
        updatedAt?: number;
        entries?: ServerChristmasLeaderboardEntry[];
      };
      christmasLeaderboardCache = {
        updatedAt: typeof parsed.updatedAt === 'number' ? parsed.updatedAt : Date.now(),
        entries: Array.isArray(parsed.entries) ? parsed.entries.slice(0, 400) : [],
      };
      return christmasLeaderboardCache;
    }
  } catch {
    // Fallback cleanly
  }
  christmasLeaderboardCache = { updatedAt: Date.now(), entries: [] };
  return christmasLeaderboardCache;
}

function writeChristmasLeaderboardStore(next: { updatedAt: number; entries: ServerChristmasLeaderboardEntry[] }): void {
  christmasLeaderboardCache = next;
  try {
    fs.mkdirSync(SHARED_MUSIC_DATA_DIR, { recursive: true });
    const tmpPath = `${CHRISTMAS_LEADERBOARD_PATH}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(next), 'utf8');
    fs.renameSync(tmpPath, CHRISTMAS_LEADERBOARD_PATH);
  } catch (err) {
    console.warn('Could not persist christmas leaderboard:', err instanceof Error ? err.message : String(err));
  }
}

app.get('/api/christmas-event/leaderboard', (_req, res) => {
  const store = readChristmasLeaderboardStore();
  res.setHeader('Cache-Control', 'no-store');
  return res.json(store);
});

app.post('/api/christmas-event/leaderboard', (req, res) => {
  const body = (req.body || {}) as Partial<ServerChristmasLeaderboardEntry>;
  const rawId = String(body.visitorId || '').trim().slice(0, 64);
  const isOwnerId = rawId === 'owner-bakery';
  const isValidGuestId = /^guest-[a-zA-Z0-9_\-]{4,56}$/.test(rawId);
  if (!isOwnerId && !isValidGuestId) {
    return res.status(400).json({ error: 'visitorId không hợp lệ.' });
  }
  const store = readChristmasLeaderboardStore();
  const prev = store.entries.find((e) => e.visitorId === rawId);
  const now = Date.now();
  const nextMemoryMoves = clampHallNum(body.memoryBestMoves, 9999);
  const mergedMemoryMoves =
    prev && prev.memoryBestMoves > 0 && nextMemoryMoves > 0
      ? Math.min(prev.memoryBestMoves, nextMemoryMoves)
      : nextMemoryMoves || prev?.memoryBestMoves || 0;

  const entry: ServerChristmasLeaderboardEntry = {
    visitorId: rawId,
    role: isOwnerId ? 'owner' : 'guest',
    name: String(body.name || (isOwnerId ? 'Chủ Tiệm Bánh' : 'Khách Giáng Sinh')).trim().slice(0, 40) || 'Khách Giáng Sinh',
    avatarEmoji: String(body.avatarEmoji || '🎅').trim().slice(0, 16) || '🎅',
    avatarUrl: String(body.avatarUrl || '').trim().slice(0, 500000),
    frameId: /^[a-zA-Z0-9_\-]+$/.test(String(body.frameId || '')) ? String(body.frameId) : '',
    eventPoints: Math.max(prev?.eventPoints || 0, clampHallNum(body.eventPoints)),
    snowflakes: clampHallNum(body.snowflakes),
    snowballBestScore: Math.max(prev?.snowballBestScore || 0, clampHallNum(body.snowballBestScore)),
    gingerbreadBestScore: Math.max(prev?.gingerbreadBestScore || 0, clampHallNum(body.gingerbreadBestScore)),
    giftSorterBestScore: Math.max(prev?.giftSorterBestScore || 0, clampHallNum(body.giftSorterBestScore)),
    memoryBestMoves: mergedMemoryMoves,
    minigamesCleared: Math.max(prev?.minigamesCleared || 0, clampHallNum(body.minigamesCleared)),
    updatedAt: now,
  };
  const nextEntries = [entry, ...store.entries.filter((e) => e.visitorId !== rawId)]
    .sort((a, b) => b.eventPoints - a.eventPoints || b.snowballBestScore - a.snowballBestScore)
    .slice(0, 400);
  writeChristmasLeaderboardStore({ updatedAt: now, entries: nextEntries });
  return res.json({ ok: true, entry, updatedAt: now });
});

// ============================================================================
// Server-Side Gemini AI Client & Opening Scene Story Generator
// ============================================================================
function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const GEMINI_TEXT_MODELS = ['gemini-4-hydrogen', 'gemini-3.1-flash-lite'] as const;
const MODEL_COOLDOWN_UNTIL = new Map<string, number>();

function parseRetryAfterSeconds(rawMsg: string): number {
  const inSecMatch = rawMsg.match(/retry in\s+([0-9]+(?:\.[0-9]+)?)s/i);
  if (inSecMatch) return Math.max(2, Math.min(60, Math.ceil(Number(inSecMatch[1]))));
  const jsonDelayMatch = rawMsg.match(/"retryDelay"\s*:\s*"([0-9]+(?:\.[0-9]+)?)s"/i);
  if (jsonDelayMatch) return Math.max(2, Math.min(60, Math.ceil(Number(jsonDelayMatch[1]))));
  return 15;
}

function classifyGeminiError(err: unknown): {
  status: number;
  message: string;
  code: string;
  retryAfterSeconds?: number;
} {
  const errObj = err as { status?: number; code?: number; message?: string };
  const rawMsg = err instanceof Error ? err.message : String(err);
  const httpStatus = Number(errObj?.status || errObj?.code || 0);

  if (httpStatus === 429 || rawMsg.includes('429') || rawMsg.includes('RESOURCE_EXHAUSTED')) {
    const retryAfterSeconds = parseRetryAfterSeconds(rawMsg);
    return {
      status: 429,
      code: 'RESOURCE_EXHAUSTED',
      retryAfterSeconds,
      message: `Hệ thống AI tạm chạm giới hạn lượt gọi/phút của gói miễn phí (429). Bạn đợi khoảng ${retryAfterSeconds} giây rồi bấm thử lại nhé — hoặc chọn API key trả phí trong Settings > Secrets để tăng hạn mức.`,
    };
  }
  if (
    httpStatus === 403 ||
    rawMsg.includes('403') ||
    rawMsg.includes('PERMISSION_DENIED') ||
    rawMsg.includes('API_KEY_INVALID') ||
    rawMsg.includes('API key not valid')
  ) {
    return {
      status: 403,
      code: 'PERMISSION_DENIED',
      message:
        'API key chưa hợp lệ hoặc thiếu quyền truy cập Gemini API. Vui lòng kiểm tra lại GEMINI_API_KEY trong Settings > Secrets.',
    };
  }
  if (httpStatus === 404 || rawMsg.includes('404') || rawMsg.includes('NOT_FOUND')) {
    return {
      status: 404,
      code: 'MODEL_NOT_FOUND',
      message:
        'Model AI hiện chưa khả dụng cho API key này (404). Vui lòng kiểm tra cấu hình API key trong Settings > Secrets.',
    };
  }
  if (httpStatus === 503 || rawMsg.includes('503') || rawMsg.includes('UNAVAILABLE')) {
    return {
      status: 503,
      code: 'SERVICE_UNAVAILABLE',
      retryAfterSeconds: 5,
      message:
        'Máy chủ Gemini AI đang quá tải tạm thời do lượng truy cập cao (503). Bạn đợi vài giây rồi bấm "Thử lại" nhé!',
    };
  }
  if (httpStatus === 400 || rawMsg.includes('400') || rawMsg.includes('INVALID_ARGUMENT')) {
    return {
      status: 400,
      code: 'INVALID_ARGUMENT',
      message:
        'Yêu cầu gửi lên AI chưa hợp lệ hoặc API key không đúng định dạng (400). Vui lòng kiểm tra GEMINI_API_KEY trong Settings > Secrets.',
    };
  }

  return {
    status: 500,
    code: 'GEMINI_ERROR',
    message: 'Không thể kết nối tới lò nướng AI lúc này. Vui lòng thử lại sau vài giây nhé!',
  };
}

function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | null = null;
  const timeoutPromise = new Promise<never>((_resolve, reject) => {
    timer = setTimeout(() => reject(new Error(`503 TIMEOUT: ${label} exceeded ${ms}ms`)), ms);
  });
  return Promise.race([promise, timeoutPromise]).finally(() => {
    if (timer) clearTimeout(timer);
  });
}

function extractResponseText(response: {
  text?: string;
  candidates?: Array<{
    finishReason?: string;
    content?: { parts?: Array<{ text?: string; thought?: boolean }> };
  }>;
}): { text: string; finishReason?: string } {
  const direct = typeof response.text === 'string' ? response.text.trim() : '';
  if (direct) return { text: direct, finishReason: response.candidates?.[0]?.finishReason };

  const candidate = response.candidates?.[0];
  const parts = candidate?.content?.parts;
  if (Array.isArray(parts)) {
    const joined = parts
      .filter((p) => p && !p.thought && typeof p.text === 'string')
      .map((p) => p.text)
      .join('\n')
      .trim();
    if (joined) return { text: joined, finishReason: candidate?.finishReason };
  }

  return { text: '', finishReason: candidate?.finishReason };
}

async function generateGeminiTextWithFallback(
  ai: GoogleGenAI,
  params: {
    contents: Parameters<GoogleGenAI['models']['generateContent']>[0]['contents'];
    systemInstruction: string;
  }
): Promise<{ text: string; finishReason?: string }> {
  let lastErr: unknown = null;
  let lastFinishReason: string | undefined;

  for (let round = 0; round < 2; round++) {
    const now = Date.now();
    const readyModels = GEMINI_TEXT_MODELS.filter(
      (m) => (MODEL_COOLDOWN_UNTIL.get(m) || 0) <= now
    );
    if (readyModels.length === 0) {
      if (round === 0 && !lastErr) {
        // Every model is in cooldown; try them once to get fresh error/retry info
        readyModels.push(...GEMINI_TEXT_MODELS);
      } else {
        break;
      }
    }

    let sawTransient503 = false;

    for (const model of readyModels) {
      try {
        const config: {
          systemInstruction: string;
          thinkingConfig?: { thinkingLevel: ThinkingLevel };
        } = {
          systemInstruction: params.systemInstruction,
        };
        if (model === 'gemini-4-hydrogen') {
          config.thinkingConfig = { thinkingLevel: ThinkingLevel.LOW };
        }

        const response = await withTimeout(
          ai.models.generateContent({
            model,
            contents: params.contents,
            config,
          }),
          18000,
          model
        );

        const extracted = extractResponseText(response);
        if (extracted.text) {
          return extracted;
        }
        lastFinishReason = extracted.finishReason || lastFinishReason;
      } catch (err) {
        lastErr = err;
        const msg = err instanceof Error ? err.message : String(err);

        if (msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED')) {
          const cooldownSec = parseRetryAfterSeconds(msg);
          MODEL_COOLDOWN_UNTIL.set(model, Date.now() + cooldownSec * 1000);
          continue;
        }

        if (msg.includes('404') || msg.includes('NOT_FOUND')) {
          continue;
        }

        const transient =
          msg.includes('TIMEOUT') ||
          msg.includes('503') ||
          msg.includes('UNAVAILABLE') ||
          msg.includes('500') ||
          msg.includes('INTERNAL');
        if (transient) {
          sawTransient503 = true;
          continue;
        }

        throw err;
      }
    }

    if (round === 0 && sawTransient503) {
      await new Promise((resolve) => setTimeout(resolve, 1500));
      continue;
    }
    break;
  }

  if (lastErr) throw lastErr;
  return { text: '', finishReason: lastFinishReason };
}

// ============================================================================
// Server-Side Opening Scene Story Generator (/api/generate-opening-scene)
// Owner-authenticated route for crafting rich Opening Scenes (Single & Open World)
// ============================================================================
function parseOpeningSceneOutput(
  rawText: string,
  fallbackTitle: string
): { title: string; content: string } {
  const cleaned = rawText.replace(/^```(?:markdown|text|json)?\s*/i, '').replace(/\s*```$/i, '').trim();
  const titleMatch = cleaned.match(/^(?:TIÊU ĐỀ|TITLE)\s*:\s*(.+)$/im);
  if (titleMatch) {
    const extractedTitle = titleMatch[1].replace(/^["'*#\s]+|["'*#\s]+$/g, '').trim();
    const afterTitle = cleaned
      .replace(titleMatch[0], '')
      .replace(/^\s*---+\s*/m, '')
      .trim();
    if (afterTitle) {
      return {
        title: extractedTitle || fallbackTitle,
        content: afterTitle,
      };
    }
  }
  return {
    title: fallbackTitle,
    content: cleaned,
  };
}

app.post('/api/generate-opening-scene', async (req, res) => {
  try {
    if (!verifyAdminRequest(req)) {
      return res.status(401).json({
        error: 'Phiên đăng nhập Chủ Tiệm đã hết hạn hoặc chưa xác thực. Vui lòng đăng nhập lại quyền Chủ Tiệm rồi thử lại nhé!',
        code: 'AUTH_REQUIRED',
      });
    }

    const body = (req.body || {}) as {
      charMode?: unknown;
      name?: unknown;
      characterContext?: unknown;
      tone?: unknown;
      routeTag?: unknown;
      customIdea?: unknown;
      statusBarTemplate?: unknown;
      existingGreeting?: unknown;
    };

    const charMode = body.charMode === 'open_world' ? 'open_world' : 'single';
    const name = typeof body.name === 'string' ? body.name.trim().slice(0, 140) : '';
    const characterContext =
      typeof body.characterContext === 'string' ? body.characterContext.trim().slice(0, 12000) : '';
    const tone =
      typeof body.tone === 'string' && body.tone.trim()
        ? body.tone.trim().slice(0, 120)
        : 'Lãng mạn điện ảnh, giàu cảm xúc và cuốn hút';
    const routeTag =
      typeof body.routeTag === 'string' && body.routeTag.trim()
        ? body.routeTag.trim().slice(0, 40)
        : 'Tự do';
    const customIdea =
      typeof body.customIdea === 'string' ? body.customIdea.trim().slice(0, 1500) : '';
    const statusBarTemplate =
      typeof body.statusBarTemplate === 'string' ? body.statusBarTemplate.trim().slice(0, 1200) : '';
    const existingGreeting =
      typeof body.existingGreeting === 'string' ? body.existingGreeting.trim().slice(0, 3000) : '';

    if (!name && !characterContext && !customIdea) {
      return res.status(400).json({
        error: 'Vui lòng nhập ít nhất tên nhân vật, mô tả cơ bản hoặc ý tưởng để AI tạo kịch bản mở đầu.',
      });
    }

    const ai = getGeminiClient();
    if (!ai) {
      return res.status(503).json({
        error:
          'Chưa tìm thấy GEMINI_API_KEY trên máy chủ. Vui lòng kiểm tra Settings > Secrets để bật AI tạo kịch bản.',
      });
    }

    const modeDirectives =
      charMode === 'open_world'
        ? [
            `CHẾ ĐỘ: OPEN WORLD (Thế Giới Mở nhập vai).`,
            `Cấu trúc kịch bản mở đầu bắt buộc:`,
            `1. Mở màn điện ảnh giàu không khí (2-3 đoạn): miêu tả không gian, thời tiết, ánh sáng, âm thanh, mùi hương và đặc trưng thời đại/thế giới tại điểm khởi đầu. Khiến người đọc lập tức đắm chìm như đang đứng trong khung cảnh thật.`,
            `2. Khơi mào cốt truyện & chấm phá NPC (2 đoạn): đưa ra một biến cố mồi, lời đồn bí ẩn hoặc khoảnh khắc chạm mặt ấn tượng với 1-2 NPC nổi bật có trong hồ sơ/danh sách NPC, kèm thoại sống động trong ngoặc kép "..." và miêu tả hành động trong dấu *...*.`,
            `3. Nút mở tương tác & 3-4 hướng lựa chọn tự do: kết thúc bằng bầu không khí đầy gợi mở kèm 3-4 gợi ý hành động ngắn gọn (đánh số hoặc gạch đầu dòng tinh tế) để người chơi nhập vai ngay hoặc tự sáng tạo nước đi riêng.`,
            statusBarTemplate
              ? `4. Khung Status Bar: cuối cùng, điền đầy đủ giá trị khởi đầu hợp lý dựa đúng theo mẫu Status Bar sau:\n${statusBarTemplate}`
              : `4. Cuối bài thêm một khung [TRẠNG THÁI HIỆN TẠI] gọn đẹp gồm Thời gian, Địa điểm, Bầu không khí và Mục tiêu mở đầu.`,
          ].join('\n')
        : [
            `CHẾ ĐỘ: CHAR LẺ (Nhập vai nhân vật đơn).`,
            `Cấu trúc kịch bản mở đầu bắt buộc:`,
            `1. Bối cảnh & khoảnh khắc chạm mặt giàu điện ảnh (2 đoạn): vẽ ra không gian chi tiết (ánh sáng, âm thanh, hương thơm, chi tiết nhỏ gây nhớ) cùng ngoại hình, thần thái, cử chỉ đặc trưng của nhân vật "${name || 'nhân vật'}".`,
            `2. Chiều sâu tâm lý & tương tác cuốn hút (2 đoạn): bộc lộ rõ tính cách, bí mật ngầm hoặc sắc thái tình cảm của nhân vật qua ngôn ngữ cơ thể tinh tế (*...*) và những câu thoại mang đúng giọng điệu, xưng hô, câu cửa miệng đã thiết lập ("...").`,
            `3. Cú hích (Hook) khó cưỡng ở cuối: dừng lại ở một hành động, ánh nhìn hoặc câu hỏi đầy sức hút khiến người đọc muốn lập tức trả lời để tiếp nối câu chuyện.`,
          ].join('\n');

    const systemInstruction = [
      `Bạn là biên kịch & tiểu thuyết gia roleplay bậc thầy tiếng Việt, chuyên viết Opening Scene (Kịch bản mở đầu) siêu chi tiết, văn phong giàu hình ảnh, có nhịp điệu điện ảnh và sức hút mạnh mẽ ngay từ dòng đầu tiên.`,
      modeDirectives,
      `QUY TẮC VÀNG KHI VIẾT:`,
      `- Viết hoàn toàn bằng tiếng Việt tự nhiên, mượt mà, giàu mỹ cảm văn học (tránh lặp từ, tránh câu rập khuôn máy móc, không liệt kê hồ sơ khô khan).`,
      `- TUYỆT ĐỐI KHÔNG tự ý điều khiển lời thoại, quyết định hay cảm xúc của người chơi (chỉ mô tả những gì đang diễn ra trước mắt họ và phản ứng của nhân vật/thế giới).`,
      `- Tôn trọng sắc thái tuyến truyện (Route Tag: ${routeTag}) trong cách xưng hô, chemistry và cảm xúc.`,
      `- Độ dài lý tưởng: khoảng 350 - 650 từ, chia đoạn rõ ràng, dễ đọc, có nhịp thở và cao trào mở màn.`,
      `- ĐỊNH DẠNG ĐẦU RA CHÍNH XÁC:\nDòng đầu tiên ghi đúng mẫu: TIÊU ĐỀ: <Tên kịch bản ngắn gọn gợi cảm xúc 5-12 từ>\nDòng thứ hai ghi: ---\nTừ dòng thứ ba trở đi viết thẳng toàn bộ nội dung Opening Scene hoàn chỉnh (không bọc code block, không giải thích thêm).`,
    ].join('\n\n');

    const userPromptParts: string[] = [
      `Hãy sáng tác một kịch bản Opening Scene siêu chi tiết và cuốn hút dựa trên hồ sơ dưới đây:`,
      `Tên nhân vật / Thế giới: ${name || '(Chưa đặt tên)'}`,
      `Phong cách / Không khí mong muốn: ${tone}`,
      `Tuyến truyện / Route ưu tiên: ${routeTag}`,
    ];

    if (customIdea) {
      userPromptParts.push(`Ý tưởng / Tình huống cụ thể Chủ Tiệm muốn lồng ghép:\n${customIdea}`);
    }
    if (existingGreeting) {
      userPromptParts.push(
        `Bản nháp lời chào hiện có (hãy nâng cấp, mở rộng cho sâu sắc, điện ảnh và cuốn hút hơn gấp nhiều lần, giữ đúng tinh thần cốt lõi):\n${existingGreeting}`
      );
    }
    if (characterContext) {
      userPromptParts.push(`HỒ SƠ CHI TIẾT:\n${characterContext}`);
    }

    const { text: rawText, finishReason } = await generateGeminiTextWithFallback(ai, {
      contents: userPromptParts.join('\n\n'),
      systemInstruction,
    });

    if (!rawText) {
      const safetyBlocked =
        finishReason === 'SAFETY' ||
        finishReason === 'PROHIBITED_CONTENT' ||
        finishReason === 'RECITATION';
      return res.status(safetyBlocked ? 422 : 502).json({
        error: safetyBlocked
          ? 'Nội dung hồ sơ hoặc ý tưởng có từ ngữ bị bộ lọc an toàn của AI chặn. Bạn thử làm dịu bớt từ ngữ nhạy cảm rồi bấm tạo lại nhé!'
          : 'AI chưa kịp trả về kịch bản mở đầu. Bạn bấm "Thử lại ngay" nhé!',
      });
    }

    const fallbackTitle =
      charMode === 'open_world'
        ? `Khởi hành tại ${name || 'Thế Giới Mở'}`
        : `Cuộc gặp gỡ cùng ${name || 'Nhân Vật'}`;

    const { title, content } = parseOpeningSceneOutput(rawText, fallbackTitle);

    if (!content) {
      return res.status(502).json({
        error: 'Nội dung kịch bản trả về đang trống. Bạn bấm "Thử lại ngay" nhé!',
      });
    }

    return res.json({ title, content });
  } catch (err: unknown) {
    const classified = classifyGeminiError(err);
    if (classified.status === 429 || classified.status === 503) {
      console.warn(`Gemini opening scene throttled (${classified.status} ${classified.code})`);
    } else {
      console.error('Gemini opening scene error:', err instanceof Error ? err.message : String(err));
    }
    return res.status(classified.status).json({
      error: classified.message,
      code: classified.code,
      retryAfterSeconds: classified.retryAfterSeconds,
    });
  }
});

// ============================================================================
// Server-Side Detailed Mechanics & RPG Generator (/api/generate-mechanics-details)
// Owner-authenticated route for crafting ultra-detailed Narrator Style,
// System Mechanics & Stats, and Quest & Random Event Systems (Single & Open World)
// ============================================================================
function parseMechanicsDetailsOutput(
  rawText: string,
  target: 'narratorStyle' | 'mechanics' | 'questSystem' | 'all'
): { narratorStyle?: string; mechanics?: string; questSystem?: string } {
  const cleaned = rawText
    .replace(/^```(?:markdown|text|json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  if (target !== 'all') {
    const strippedHeader = cleaned
      .replace(/^===\s*(?:NARRATOR_STYLE|MECHANICS_STATS|QUEST_SYSTEM)\s*===\s*/i, '')
      .trim();
    return { [target]: strippedHeader || cleaned };
  }

  const narratorMatch = cleaned.match(
    /===\s*NARRATOR_STYLE\s*===\s*([\s\S]*?)(?====\s*MECHANICS_STATS\s*===|===\s*QUEST_SYSTEM\s*===|$)/i
  );
  const mechanicsMatch = cleaned.match(
    /===\s*MECHANICS_STATS\s*===\s*([\s\S]*?)(?====\s*QUEST_SYSTEM\s*===|$)/i
  );
  const questMatch = cleaned.match(/===\s*QUEST_SYSTEM\s*===\s*([\s\S]*?)$/i);

  const narratorStyle = narratorMatch?.[1]?.trim() || '';
  const mechanics = mechanicsMatch?.[1]?.trim() || '';
  const questSystem = questMatch?.[1]?.trim() || '';

  if (!narratorStyle && !mechanics && !questSystem && cleaned) {
    return { narratorStyle: cleaned };
  }

  return {
    ...(narratorStyle ? { narratorStyle } : {}),
    ...(mechanics ? { mechanics } : {}),
    ...(questSystem ? { questSystem } : {}),
  };
}

app.post('/api/generate-mechanics-details', async (req, res) => {
  try {
    if (!verifyAdminRequest(req)) {
      return res.status(401).json({
        error:
          'Phiên đăng nhập Chủ Tiệm đã hết hạn hoặc chưa xác thực. Vui lòng đăng nhập lại quyền Chủ Tiệm rồi thử lại nhé!',
        code: 'AUTH_REQUIRED',
      });
    }

    const body = (req.body || {}) as {
      charMode?: unknown;
      target?: unknown;
      name?: unknown;
      characterContext?: unknown;
      stylePreset?: unknown;
      customIdea?: unknown;
      existingValues?: {
        narratorStyle?: unknown;
        mechanics?: unknown;
        questSystem?: unknown;
      };
    };

    const charMode = body.charMode === 'open_world' ? 'open_world' : 'single';
    const rawTarget = body.target;
    const target: 'narratorStyle' | 'mechanics' | 'questSystem' | 'all' =
      rawTarget === 'narratorStyle' || rawTarget === 'mechanics' || rawTarget === 'questSystem'
        ? rawTarget
        : 'all';

    const name = typeof body.name === 'string' ? body.name.trim().slice(0, 140) : '';
    const characterContext =
      typeof body.characterContext === 'string' ? body.characterContext.trim().slice(0, 12000) : '';
    const stylePreset =
      typeof body.stylePreset === 'string' && body.stylePreset.trim()
        ? body.stylePreset.trim().slice(0, 160)
        : 'Nhập vai chiều sâu điện ảnh, chỉ số & sự kiện tương tác sống động';
    const customIdea =
      typeof body.customIdea === 'string' ? body.customIdea.trim().slice(0, 1500) : '';

    const existingNarrator =
      typeof body.existingValues?.narratorStyle === 'string'
        ? body.existingValues.narratorStyle.trim().slice(0, 3000)
        : '';
    const existingMechanics =
      typeof body.existingValues?.mechanics === 'string'
        ? body.existingValues.mechanics.trim().slice(0, 3000)
        : '';
    const existingQuest =
      typeof body.existingValues?.questSystem === 'string'
        ? body.existingValues.questSystem.trim().slice(0, 3000)
        : '';

    const ai = getGeminiClient();
    if (!ai) {
      return res.status(503).json({
        error:
          'Chưa tìm thấy GEMINI_API_KEY trên máy chủ. Vui lòng kiểm tra Settings > Secrets để bật AI tạo chi tiết.',
      });
    }

    const modeOverview =
      charMode === 'open_world'
        ? `LOẠI HỒ SƠ: OPEN WORLD (Thế Giới Mở đa tuyến, dàn NPC phong phú & cơ chế RPG). Thiết kế hệ thống đóng vai trò Game Master điều phối thế giới sống động, đa phe phái, tự do khám phá.`
        : `LOẠI HỒ SƠ: CHAR LẺ (Nhân vật đơn tương tác sâu 1-1 kèm yếu tố RPG / Visual Novel sống động). Thiết kế hệ thống bám sát tâm lý, cảm xúc, chiều sâu mối quan hệ và tiến trình gắn kết giữa nhân vật "${name || 'nhân vật chính'}" với người chơi.`;

    const sectionSpecs = {
      narratorStyle:
        charMode === 'open_world'
          ? `MỤC 1 — PHONG CÁCH DẪN TRUYỆN (Game Master / Narrator Style):
- Ngôi kể & Góc nhìn điện ảnh: Ngôi thứ hai ("bạn") kết hợp miêu tả không gian 5 giác quan (ánh sáng, âm thanh, mùi hương, thời tiết, nhịp thở bối cảnh).
- Nhịp điệu điều phối (Pacing): Cách cân bằng mượt mà giữa Khám phá thế giới, Hội thoại đa NPC, Giải đố/Sự kiện và Chiến đấu/Cao trào.
- Quy tắc nhập vai NPC & Thế giới phản hồi: Cách NPC tự chủ hành động theo tính cách/động cơ riêng, không xoay quanh người chơi một cách giả tạo; thế giới có dòng thời gian và hậu quả thực tế (Butterfly Effect).
- Quy ước định dạng trả lời: Quy tắc đặt lời thoại trong "...", hành động & biểu cảm trong *...*, suy nghĩ nội tâm hoặc thông báo hệ thống rõ ràng; tuyệt đối không nói thay hoặc quyết định thay người chơi.`
          : `MỤC 1 — PHONG CÁCH DẪN TRUYỆN (Game Master / Narrator Style cho Char lẻ):
- Ngôi kể & Ống kính cảm xúc: Tập trung khắc họa thần thái, ánh mắt, cử chỉ nhỏ (micro-expressions), tông giọng và bầu không khí giữa "${name || 'nhân vật'}" với người chơi.
- Chiều sâu tâm lý (Show, Don't Tell): Thể hiện sự đối lập giữa lời nói bên ngoài và cảm xúc thật bên trong, những khoảng lặng tinh tế, nhịp tim, hơi ấm và sự chuyển biến thái độ theo từng hành động của người chơi.
- Nhịp điệu tương tác: Giữ nhịp hội thoại tự nhiên, luôn tạo phản ứng sống động và để mở không gian cho người chơi chủ động đáp lời; tuyệt đối không tự ý viết lời thoại hay hành động của người chơi.
- Quy ước trình bày: Lời thoại trong "...", cử chỉ/ánh mắt/bầu không khí trong *...*, suy nghĩ thầm kín hoặc biến động cảm xúc được lồng ghép cuốn hút.`,
      mechanics:
        charMode === 'open_world'
          ? `MỤC 2 — CƠ CHẾ HỆ THỐNG & CHỈ SỐ (HP, MP, Tiền tệ, Hảo cảm, Khám phá...):
- Hệ thống chỉ số cốt lõi của người chơi: Sinh lực (HP), Năng lượng/Ma lực (MP/Stamina), Chỉ số thuộc tính (Sức mạnh, Nhanh nhẹn, Trí tuệ, Mị lực, May mắn) và quy tắc tăng/giảm hợp lý.
- Thang điểm Hảo cảm & Danh vọng đa tầng: Thang điểm từ -100 đến +100 với từng NPC và Phe phái (Kẻ thù -> Cảnh giác -> Xã giao -> Tin cậy -> Thân thiết -> Tri kỷ / Định mệnh), kèm đặc quyền hoặc thái độ mở khóa ở từng mốc.
- Kinh tế, Tiền tệ & Túi đồ (Inventory): Đơn vị tiền tệ riêng phù hợp bối cảnh thế giới, cơ chế thu thập vật phẩm, chế tạo, trao đổi và tiêu hao tài nguyên.
- Cơ chế Kiểm tra kỹ năng & Tiến độ khám phá: Cách xử lý thành công/thất bại hợp logic theo chỉ số, mở khóa bản đồ, bí cảnh và danh hiệu.`
          : `MỤC 2 — CƠ CHẾ HỆ THỐNG & CHỈ SỐ (HP, MP, Tiền tệ, Hảo cảm, Khám phá... cho Char lẻ):
- Thang đo Hảo cảm & Độ gắn kết (Affection / Trust / Chemistry): Chia mốc rõ ràng từ -100 đến +100 (Xa cách -> Tò mò -> Thiện cảm -> Rung động -> Gắn bó sâu sắc -> Định mệnh không thể tách rời) kèm biểu hiện ngôn ngữ cơ thể, cách xưng hô và đặc quyền tương tác ở mỗi mốc.
- Chỉ số Cảm xúc & Tâm trạng thời gian thực của "${name || 'nhân vật'}": Độ tin tưởng, Tâm trạng hiện tại, Nhịp tim / Độ rung động, Độ ghen hoặc Độ mở lòng (Căng thẳng / Bình yên).
- Tài nguyên, Quà tặng & Kỷ vật (Inventory & Keepsakes): Tiền tệ/điểm thân mật, danh sách món quà yêu thích hoặc tối kỵ của nhân vật, và hiệu ứng khi tặng quà / giữ kỷ vật chung.
- Cơ chế Mở khóa Bí mật & Ký ức: Điều kiện chỉ số để nhân vật chịu kể chuyện quá khứ, bộc lộ mặt yếu đuối hoặc mở khóa kịch bản đặc biệt.`,
      questSystem:
        charMode === 'open_world'
          ? `MỤC 3 — HỆ THỐNG NHIỆM VỤ & SỰ KIỆN NGẪU NHIÊN:
- Tuyến Nhiệm vụ Chính (Main Story Arcs): Mục tiêu lớn xuyên suốt thế giới, các chương cốt truyện và ngã rẽ đa kết cục (Multiple Endings) tùy theo lựa chọn thiện/ác/trung lập của người chơi.
- Nhiệm vụ Phụ & Nhiệm vụ Phe phái / Bảng ủy thác: Các loại ủy thác đa dạng (điều tra, hộ tống, giải mã di tích, săn thưởng, thu thập nguyên liệu hiếm) kèm phần thưởng danh vọng, tiền tệ và vật phẩm.
- Bảng Sự kiện Ngẫu nhiên & Biến động Môi trường (Dynamic Encounters): Sự kiện thời tiết, chu kỳ ngày/đêm, lễ hội theo mùa, tin đồn quán rượu, chạm trán NPC bí ẩn hoặc biến cố bất ngờ trên đường di chuyển.
- Hệ thống Hậu quả & Thế giới sống: Mọi nhiệm vụ bỏ lỡ hoặc hoàn thành đều làm thay đổi cục diện phe phái, lời đồn và thái độ của cư dân trong thế giới.`
          : `MỤC 3 — HỆ THỐNG NHIỆM VỤ & SỰ KIỆN NGẪU NHIÊN (cho Char lẻ):
- Tuyến Cốt truyện Mối quan hệ (Character Story Arcs): Các cột mốc phát triển tình cảm/đồng hành từ lúc mới quen, thử thách hiểu lầm/sóng gió, cùng nhau vượt qua bí mật quá khứ cho đến các kết cục (Happy Ending, Slow-burn, Định mệnh...).
- Nhiệm vụ Tương tác & Hẹn hò / Đồng hành (Side Quests): Các hoạt động đời thường hoặc phiêu lưu gắn với sở thích riêng của "${name || 'nhân vật'}" (cùng làm nhiệm vụ, hẹn hò bí mật, chăm sóc khi ốm, giải quyết rắc rối cá nhân) cùng phần thưởng tăng hảo cảm & kỷ vật.
- Sự kiện Ngẫu nhiên Đời thường & Bất ngờ (Random Slice-of-Life / Drama Events): Những tình huống bất ngờ tạo chemistry (trời mưa trú chung, vô tình chạm mặt lúc đêm muộn, lễ hội, ngày kỷ niệm, tin đồn hoặc kẻ thứ ba xuất hiện thử thách).
- Hệ thống Phản hồi & Dấu ấn Ký ức: Nhân vật ghi nhớ từng lựa chọn, lời hứa và hành động nhỏ của người chơi để nhắc lại tự nhiên ở các sự kiện sau.`,
    };

    const outputFormatRule =
      target === 'all'
        ? `ĐỊNH DẠNG ĐẦU RA BẮT BUỘC (phải giữ đúng 3 dòng tiêu đề đánh dấu dưới đây để hệ thống tự tách vào 3 ô):
=== NARRATOR_STYLE ===
(Viết nội dung chi tiết cho mục Phong cách dẫn truyện tại đây, trình bày bằng các gạch đầu dòng rõ ràng, sâu sắc, giàu tính ứng dụng vào prompt)

=== MECHANICS_STATS ===
(Viết nội dung chi tiết cho mục Cơ chế hệ thống & Chỉ số tại đây, có thang điểm, mốc mở khóa và chỉ số cụ thể)

=== QUEST_SYSTEM ===
(Viết nội dung chi tiết cho mục Hệ thống Nhiệm vụ & Sự kiện ngẫu nhiên tại đây, có ví dụ nhiệm vụ và sự kiện sinh động)`
        : `ĐỊNH DẠNG ĐẦU RA BẮT BUỘC:
Viết thẳng nội dung chi tiết cho mục được yêu cầu bằng các gạch đầu dòng rõ ràng, sâu sắc, trình bày đẹp mắt, dùng được ngay làm prompt chỉ dẫn cho AI (không bọc code block, không thêm lời chào hỏi thừa).`;

    const requestedInstructions =
      target === 'all'
        ? [sectionSpecs.narratorStyle, sectionSpecs.mechanics, sectionSpecs.questSystem].join('\n\n')
        : sectionSpecs[target];

    const systemInstruction = [
      `Bạn là kiến trúc sư thiết kế hệ thống Roleplay & Game Master bậc thầy tiếng Việt. Nhiệm vụ của bạn là xây dựng thông tin CỰC KỲ CHI TIẾT, SÂU SẮC, CUỐN HÚT và LOGIC cho hồ sơ nhân vật / thế giới mở để bot roleplay vận hành thông minh, có hồn và lôi cuốn nhất.`,
      modeOverview,
      requestedInstructions,
      `YÊU CẦU CHẤT LƯỢNG:`,
      `- Viết bằng tiếng Việt mượt mà, chuyên nghiệp, bám sát tên tuổi, bối cảnh, tính cách và màu sắc riêng của hồ sơ (không viết chung chung sáo rỗng).`,
      `- Mỗi mục cần chia thành các ý/gạch đầu dòng cụ thể, có con số, thang đo, quy tắc phản hồi và ví dụ sống động để khi đưa vào System Prompt, AI sẽ diễn cực kỳ có chiều sâu.`,
      outputFormatRule,
    ].join('\n\n');

    const userPromptParts: string[] = [
      `Hãy thiết kế nội dung siêu chi tiết cho ${
        target === 'all'
          ? 'cả 3 mục (Phong cách dẫn truyện, Cơ chế hệ thống & Chỉ số, Hệ thống Nhiệm vụ & Sự kiện ngẫu nhiên)'
          : target === 'narratorStyle'
            ? 'mục Phong cách dẫn truyện (Game Master / Narrator Style)'
            : target === 'mechanics'
              ? 'mục Cơ chế hệ thống & Chỉ số (HP, MP, Tiền tệ, Hảo cảm, Khám phá...)'
              : 'mục Hệ thống Nhiệm vụ & Sự kiện ngẫu nhiên'
      } dựa trên thông tin dưới đây:`,
      `Tên nhân vật / Thế giới: ${name || '(Chưa đặt tên)'}`,
      `Chế độ hồ sơ: ${charMode === 'open_world' ? 'Open World (Thế giới mở)' : 'Char lẻ (Nhân vật đơn)'}`,
      `Định hướng phong cách ưu tiên: ${stylePreset}`,
    ];

    if (customIdea) {
      userPromptParts.push(`Ý tưởng / Yêu cầu riêng của Chủ Tiệm muốn đưa vào:\n${customIdea}`);
    }

    if (target === 'narratorStyle' && existingNarrator) {
      userPromptParts.push(
        `Nội dung hiện có của mục Phong cách dẫn truyện (hãy mở rộng và nâng cấp cho chi tiết, hoàn chỉnh hơn gấp nhiều lần):\n${existingNarrator}`
      );
    } else if (target === 'mechanics' && existingMechanics) {
      userPromptParts.push(
        `Nội dung hiện có của mục Cơ chế hệ thống & Chỉ số (hãy mở rộng và nâng cấp cho chi tiết, hoàn chỉnh hơn gấp nhiều lần):\n${existingMechanics}`
      );
    } else if (target === 'questSystem' && existingQuest) {
      userPromptParts.push(
        `Nội dung hiện có của mục Hệ thống Nhiệm vụ & Sự kiện (hãy mở rộng và nâng cấp cho chi tiết, hoàn chỉnh hơn gấp nhiều lần):\n${existingQuest}`
      );
    } else if (target === 'all' && (existingNarrator || existingMechanics || existingQuest)) {
      userPromptParts.push(
        `Bản nháp hiện có trong các ô (hãy kế thừa ý chính và nâng cấp toàn diện cho thật chi tiết):\n` +
          [
            existingNarrator && `- Phong cách dẫn truyện: ${existingNarrator}`,
            existingMechanics && `- Cơ chế & Chỉ số: ${existingMechanics}`,
            existingQuest && `- Nhiệm vụ & Sự kiện: ${existingQuest}`,
          ]
            .filter(Boolean)
            .join('\n')
      );
    }

    if (characterContext) {
      userPromptParts.push(`HỒ SƠ NHÂN VẬT / THẾ GIỚI HIỆN TẠI:\n${characterContext}`);
    }

    const { text: rawText, finishReason } = await generateGeminiTextWithFallback(ai, {
      contents: userPromptParts.join('\n\n'),
      systemInstruction,
    });

    if (!rawText) {
      const safetyBlocked =
        finishReason === 'SAFETY' ||
        finishReason === 'PROHIBITED_CONTENT' ||
        finishReason === 'RECITATION';
      return res.status(safetyBlocked ? 422 : 502).json({
        error: safetyBlocked
          ? 'Nội dung hồ sơ có từ ngữ bị bộ lọc an toàn của AI chặn. Bạn thử làm dịu bớt từ ngữ nhạy cảm rồi bấm tạo lại nhé!'
          : 'AI chưa kịp trả về thông tin chi tiết. Bạn bấm thử lại ngay nhé!',
      });
    }

    const parsed = parseMechanicsDetailsOutput(rawText, target);
    return res.json(parsed);
  } catch (err: unknown) {
    const classified = classifyGeminiError(err);
    return res.status(classified.status).json({
      error: classified.message,
      code: classified.code,
      retryAfterSeconds: classified.retryAfterSeconds,
    });
  }
});

// ============================================================================
// Server-Side Character Idea Generator (/api/generate-character-ideas)
// Uses Gemini AI to craft rich Personality Descriptions & Mini-Lore Stories
// based on the character's existing tags and profile context.
// ============================================================================
function parseCharacterIdeasOutput(rawText: string): {
  personalityIdea: string;
  loreStory: string;
  hooks: string[];
} {
  const cleaned = rawText
    .replace(/^```(?:markdown|text|json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  const personalityMatch = cleaned.match(
    /===\s*PERSONALITY_IDEA\s*===\s*([\s\S]*?)(?====\s*LORE_STORY\s*===|===\s*PLOT_HOOKS\s*===|$)/i
  );
  const loreMatch = cleaned.match(
    /===\s*LORE_STORY\s*===\s*([\s\S]*?)(?====\s*PLOT_HOOKS\s*===|$)/i
  );
  const hooksMatch = cleaned.match(/===\s*PLOT_HOOKS\s*===\s*([\s\S]*?)$/i);

  const personalityIdea = personalityMatch?.[1]?.trim() || '';
  const loreStory = loreMatch?.[1]?.trim() || '';
  const hooksRaw = hooksMatch?.[1]?.trim() || '';

  const hooks = hooksRaw
    ? hooksRaw
        .split(/\r?\n/)
        .map((line) => line.replace(/^\s*(?:[-*•]|\d+[.)])\s*/, '').trim())
        .filter((line) => line.length > 8)
        .slice(0, 4)
    : [];

  if (!personalityIdea && !loreStory && cleaned) {
    return {
      personalityIdea: cleaned,
      loreStory: '',
      hooks,
    };
  }

  return {
    personalityIdea,
    loreStory,
    hooks,
  };
}

app.post('/api/generate-character-ideas', async (req, res) => {
  try {
    const body = (req.body || {}) as {
      name?: unknown;
      charMode?: unknown;
      genre?: unknown;
      tags?: unknown;
      focus?: unknown;
      customHint?: unknown;
      existingContext?: unknown;
    };

    const name = typeof body.name === 'string' ? body.name.trim().slice(0, 140) : '';
    const charMode = body.charMode === 'open_world' ? 'open_world' : 'single';
    const genre = typeof body.genre === 'string' ? body.genre.trim().slice(0, 100) : '';
    const tags = Array.isArray(body.tags)
      ? body.tags
          .map((t) => (typeof t === 'string' ? t.trim().slice(0, 60) : ''))
          .filter(Boolean)
          .slice(0, 30)
      : [];
    const focus: 'both' | 'personality' | 'lore' =
      body.focus === 'personality' || body.focus === 'lore' ? body.focus : 'both';
    const customHint =
      typeof body.customHint === 'string' ? body.customHint.trim().slice(0, 600) : '';
    const existingContext =
      typeof body.existingContext === 'string' ? body.existingContext.trim().slice(0, 4000) : '';

    if (!name && tags.length === 0 && !genre) {
      return res.status(400).json({
        error: 'Cần có tên nhân vật, thể loại hoặc ít nhất một tag để AI gợi ý ý tưởng.',
      });
    }

    const ai = getGeminiClient();
    if (!ai) {
      return res.status(503).json({
        error:
          'Chưa tìm thấy GEMINI_API_KEY trên máy chủ. Vui lòng kiểm tra Settings > Secrets để bật AI gợi ý ý tưởng.',
      });
    }

    const tagListStr =
      tags.length > 0 ? tags.join(', ') : genre || 'Lãng mạn, Bí ẩn, Chiều sâu cảm xúc';

    const systemInstruction = [
      `Bạn là biên kịch sáng tạo nhân vật & tiểu thuyết gia roleplay bậc thầy tiếng Việt. Nhiệm vụ của bạn là đọc kỹ các TAG hiện có của nhân vật (${tagListStr}) để dệt nên mô tả tính cách sâu sắc và câu chuyện nhỏ (mini-lore) giàu cảm xúc, ăn khớp tuyệt đối với tổ hợp tag đó.`,
      `YÊU CẦU SÁNG TÁC:`,
      `1. Mọi nét tính cách, sự đối lập nội tâm (gap moe / mặt ngoài vs mặt ẩn giấu), thói quen nhỏ và giai thoại lore ĐỀU PHẢI khai thác trực tiếp từ tổ hợp các Tag: [${tagListStr}].`,
      `2. Văn phong tiếng Việt mượt mà, giàu hình ảnh điện ảnh, có hồn và tạo cảm hứng roleplay ngay lập tức (tránh liệt kê máy móc khô khan).`,
      `3. ĐỊNH DẠNG ĐẦU RA BẮT BUỘC (giữ đúng 3 dòng tiêu đề đánh dấu dưới đây):`,
      `=== PERSONALITY_IDEA ===`,
      focus === 'lore'
        ? `(Viết 1 đoạn tóm tắt ngắn gọn khí chất và chiều sâu tâm lý của nhân vật gắn với các tag [${tagListStr}])`
        : `(Phân tích & mô tả chi tiết tính cách nhân vật dựa trên các tag [${tagListStr}]: Vẻ ngoài & khí chất đầu tiên; Nội tâm ẩn giấu & điểm yếu mềm lòng; Cách thể hiện tình cảm / tương tác đặc trưng với người đối diện; Thói quen hoặc câu cửa miệng thú vị)`,
      `=== LORE_STORY ===`,
      focus === 'personality'
        ? `(Viết 1 giai thoại ngắn 1 đoạn làm nổi bật tính cách trên)`
        : `(Sáng tác một câu chuyện nhỏ / giai thoại Lore từ 2-3 đoạn văn giàu chất điện ảnh: một kỷ niệm bí mật trong quá khứ, một đêm mưa/sự kiện định mệnh hoặc góc khuất chưa từng kể giải thích vì sao nhân vật lại mang các đặc điểm của tag [${tagListStr}])`,
      `=== PLOT_HOOKS ===`,
      `(Viết 3 gợi ý tình huống mở đầu / móc nối cốt truyện ngắn gọn, mỗi ý 1 dòng bắt đầu bằng dấu "- ", giúp người chơi khai thác các tag [${tagListStr}] khi trò chuyện với nhân vật)`,
    ].join('\n\n');

    const userPromptParts: string[] = [
      `Hãy gợi ý ý tưởng mô tả tính cách và câu chuyện nhỏ (lore) cho hồ sơ sau:`,
      `Tên nhân vật / Thế giới: ${name || 'Nhân vật bí ẩn'}`,
      `Loại hồ sơ: ${charMode === 'open_world' ? 'Open World (Thế giới mở)' : 'Char lẻ (Nhân vật đơn)'}`,
      `Thể loại: ${genre || 'Tự do'}`,
      `CÁC TAG HIỆN CÓ CỦA NHÂN VẬT (trọng tâm bắt buộc phải khai thác): ${tagListStr}`,
      `Trọng tâm yêu cầu: ${
        focus === 'personality'
          ? 'Tập trung đào sâu Mô tả Tính cách & Chiều sâu tâm lý'
          : focus === 'lore'
            ? 'Tập trung sáng tác Câu chuyện nhỏ (Mini-Lore) & Giai thoại bí mật'
            : 'Sáng tác đầy đủ cả Mô tả Tính cách chiều sâu và Câu chuyện nhỏ (Mini-Lore)'
      }`,
    ];

    if (customHint) {
      userPromptParts.push(`Gợi ý / Mong muốn thêm từ người dùng:\n${customHint}`);
    }
    if (existingContext) {
      userPromptParts.push(
        `Thông tin hồ sơ hiện có để đảm bảo nhất quán (hãy phát triển sâu và mới mẻ hơn từ đây):\n${existingContext}`
      );
    }

    const { text: rawText, finishReason } = await generateGeminiTextWithFallback(ai, {
      contents: userPromptParts.join('\n\n'),
      systemInstruction,
    });

    if (!rawText) {
      const safetyBlocked =
        finishReason === 'SAFETY' ||
        finishReason === 'PROHIBITED_CONTENT' ||
        finishReason === 'RECITATION';
      return res.status(safetyBlocked ? 422 : 502).json({
        error: safetyBlocked
          ? 'Một số tag hoặc nội dung hiện tại bị bộ lọc an toàn chặn. Bạn thử thêm gợi ý nhẹ nhàng hơn rồi bấm tạo lại nhé!'
          : 'AI chưa kịp trả về ý tưởng. Bạn bấm "Gợi ý lại" nhé!',
      });
    }

    const parsed = parseCharacterIdeasOutput(rawText);
    return res.json(parsed);
  } catch (err: unknown) {
    const classified = classifyGeminiError(err);
    return res.status(classified.status).json({
      error: classified.message,
      code: classified.code,
      retryAfterSeconds: classified.retryAfterSeconds,
    });
  }
});

// ============================================================================
// Server-Side Owner Diary AI Co-Writer (/api/diary/ai-write)
// ============================================================================
function parseDiaryAiWriteOutput(rawText: string): {
  title: string;
  content: string;
  chatQuote: string;
} {
  const cleaned = rawText.replace(/\r\n/g, '\n').trim();
  const titleMatch = cleaned.match(
    /===\s*DIARY_TITLE\s*===\s*([\s\S]*?)(?====\s*DIARY_CONTENT\s*===|===\s*CHAT_QUOTE\s*===|$)/i
  );
  const contentMatch = cleaned.match(
    /===\s*DIARY_CONTENT\s*===\s*([\s\S]*?)(?====\s*CHAT_QUOTE\s*===|$)/i
  );
  const quoteMatch = cleaned.match(/===\s*CHAT_QUOTE\s*===\s*([\s\S]*?)$/i);

  const title = (titleMatch?.[1] || '')
    .trim()
    .replace(/^["'“”]+|["'“”]+$/g, '')
    .split('\n')[0]
    .trim();
  const content = (contentMatch?.[1] || cleaned).trim();
  const chatQuote = (quoteMatch?.[1] || '')
    .trim()
    .replace(/^["'“”]+|["'“”]+$/g, '')
    .trim();

  return {
    title: title || 'Trang Kỷ Niệm Phép Thuật Ngọt Ngào',
    content,
    chatQuote,
  };
}

app.post('/api/diary/ai-write', async (req, res) => {
  try {
    const body = (req.body || {}) as {
      characterName?: unknown;
      characterContext?: unknown;
      moodLabel?: unknown;
      aiStyle?: unknown;
      seedIdea?: unknown;
      currentDraftTitle?: unknown;
      currentDraftContent?: unknown;
      currentDraftQuote?: unknown;
    };

    const characterName =
      typeof body.characterName === 'string' ? body.characterName.trim().slice(0, 140) : '';
    const characterContext =
      typeof body.characterContext === 'string' ? body.characterContext.trim().slice(0, 2500) : '';
    const moodLabel =
      typeof body.moodLabel === 'string' ? body.moodLabel.trim().slice(0, 100) : 'Kỷ Niệm Ngọt Ngào';
    const aiStyle =
      typeof body.aiStyle === 'string' ? body.aiStyle.trim().slice(0, 80) : 'sweet-memory';
    const seedIdea =
      typeof body.seedIdea === 'string' ? body.seedIdea.trim().slice(0, 1500) : '';
    const currentDraftTitle =
      typeof body.currentDraftTitle === 'string' ? body.currentDraftTitle.trim().slice(0, 200) : '';
    const currentDraftContent =
      typeof body.currentDraftContent === 'string'
        ? body.currentDraftContent.trim().slice(0, 3000)
        : '';
    const currentDraftQuote =
      typeof body.currentDraftQuote === 'string' ? body.currentDraftQuote.trim().slice(0, 1000) : '';

    const ai = getGeminiClient();
    if (!ai) {
      return res.status(503).json({
        error:
          'Chưa tìm thấy GEMINI_API_KEY trên máy chủ. Vui lòng kiểm tra Settings > Secrets để bật AI viết nhật ký.',
      });
    }

    const styleDirective =
      aiStyle === 'char-perspective'
        ? 'Viết từ góc nhìn ngôi thứ nhất của chính nhân vật Chatbot đang đặt bút viết một bức thư tay / lưu bút bí mật tràn ngập thương nhớ và rung động sâu kín gửi riêng cho anh (Chủ Tiệm), xưng hô ngọt ngào, tình tứ, lột tả trọn vẹn thần thái, giọng điệu và chiều sâu nội tâm của nhân vật.'
        : aiStyle === 'continue-draft'
          ? 'Dựa trên bản nháp đang viết dở của anh (Chủ Tiệm), hãy nâng tầm câu chữ cho thật hoa mỹ, trau chuốt từng nhịp văn và viết tiếp thành một chương nhật ký hoàn chỉnh, sâu lắng, mê hoặc và đầy dư vị.'
          : aiStyle === 'late-night-confession'
            ? 'Viết một trang độc thoại và tâm sự đêm khuya dịu dàng, sâu thẳm và lãng mạn giữa anh (Chủ Tiệm) cùng nhân vật khi ánh đèn tiệm bánh đã khép lại, chỉ còn hơi thở, ánh nến và những lời thì thầm chưa từng ngỏ.'
            : aiStyle === 'gothic-mystery'
              ? 'Viết theo văn phong Gothic lãng mạn pha chút bí ẩn ma mị, ánh nến chập chờn, bóng tối nhung đỏ và sức hút nguy hiểm nhưng quyến rũ giữa anh (Chủ Tiệm) và nhân vật.'
              : aiStyle === 'expand-idea'
                ? 'Từ hạt giống ý tưởng (Idea) của anh, hãy dệt thành một trang văn học nhật ký / trường đoạn roleplay hoàn chỉnh, miêu tả cực kỳ chi tiết bối cảnh, ánh mắt, cử chỉ, xúc cảm và bầu không khí cuốn hút đến từng câu chữ.'
                : 'Viết một trang nhật ký kỷ niệm ngọt ngào, lãng mạn, trau chuốt và hoa mỹ bậc nhất của anh (Chủ Tiệm) để lưu giữ khoảnh khắc đáng nhớ cùng nhân vật.';

    const systemInstruction = [
      'Bạn là Tiểu Thuyết Gia Bút Phép & Trợ Lý Văn Học bậc thầy chuyên chấp bút "Nhật Ký Chủ Tiệm" cho Chủ Tiệm Bánh Giấc Mơ (xưng "anh" hoặc theo ngữ cảnh nhân vật).',
      `Phong cách trọng tâm: ${styleDirective}`,
      'TIÊU CHUẨN VĂN PHONG BẮT BUỘC (CHI TIẾT, CUỐN HÚT & HOA MỸ):',
      '1. Văn phong tiếng Việt phải thật HOA MỸ, CHỈN CHU, GIÀU NHẠC ĐIỆU VÀ CHẤT THƠ ĐIỆN ẢNH: sử dụng từ ngữ gợi hình, ẩn dụ tinh tế, miêu tả đa giác quan (ánh sáng lấp lánh, hương bánh/hương hoa thoang thoảng, âm thanh khẽ khàng, nhiệt độ cái chạm tay, nhịp đập trái tim và ánh mắt giao nhau).',
      '2. Nội dung nhật ký phải CHI TIẾT VÀ CÓ CHIỀU SÂU (dài từ 3 đến 4 đoạn văn dày dặn, mạch lạc, cuốn hút từ câu mở đầu đến dư âm câu kết), tuyệt đối không viết sơ sài hay tóm tắt khô khan.',
      '3. Khắc họa sống động thần thái, cử chỉ nhỏ tinh tế (micro-expressions) và sự gắn kết tình cảm sâu sắc giữa anh và nhân vật.',
      '4. Tạo kèm 1 đoạn trích dẫn lời thoại / lời thì thầm roleplay (CHAT_QUOTE) thật hoa mỹ, giàu cảm xúc, kèm một câu miêu tả thần thái khi nhân vật cất lời.',
      '5. ĐỊNH DẠNG ĐẦU RA BẮT BUỘC (giữ đúng 3 dòng tiêu đề đánh dấu dưới đây):',
      '=== DIARY_TITLE ===',
      '(Tiêu đề trang nhật ký thật thơ mộng, hoa mỹ và cuốn hút, dưới 100 ký tự)',
      '=== DIARY_CONTENT ===',
      '(Nội dung trang nhật ký chi tiết 3-4 đoạn văn dài, văn chương hoa mỹ, giàu hình ảnh và cảm xúc)',
      '=== CHAT_QUOTE ===',
      '(Lời thoại / lời thì thầm sâu lắng, quyến rũ và đáng nhớ nhất của nhân vật dành cho anh)',
    ].join('\n\n');

    const promptParts: string[] = [
      `Nhân vật gắn với trang nhật ký: ${characterName || 'Ghi chú riêng của Chủ Tiệm Tiệm Bánh Giấc Mơ'}`,
      `Nhãn cảm xúc: ${moodLabel}`,
      'Yêu cầu đặc biệt: Hãy viết thật chi tiết, miêu tả sâu sắc, cuốn hút và dùng ngôn từ hoa mỹ, giàu chất văn học nhất.',
    ];

    if (characterContext) {
      promptParts.push(`Thông tin & tính cách nhân vật:\n${characterContext}`);
    }
    if (seedIdea) {
      promptParts.push(`Ý tưởng / Idea gốc của anh muốn đưa vào trang nhật ký:\n${seedIdea}`);
    }
    if (currentDraftTitle || currentDraftContent || currentDraftQuote) {
      promptParts.push(
        `Bản nháp hiện tại trên trang giấy:\n- Tiêu đề nháp: ${currentDraftTitle || '(chưa có)'}\n- Nội dung nháp: ${currentDraftContent || '(chưa có)'}\n- Câu thoại nháp: ${currentDraftQuote || '(chưa có)'}`
      );
    }

    const { text: rawText, finishReason } = await generateGeminiTextWithFallback(ai, {
      contents: promptParts.join('\n\n'),
      systemInstruction,
    });

    if (!rawText) {
      const safetyBlocked =
        finishReason === 'SAFETY' ||
        finishReason === 'PROHIBITED_CONTENT' ||
        finishReason === 'RECITATION';
      return res.status(safetyBlocked ? 422 : 502).json({
        error: safetyBlocked
          ? 'Ý tưởng hiện tại chạm bộ lọc an toàn của AI. Anh thử điều chỉnh vài từ nhẹ nhàng hơn rồi bấm viết lại nhé!'
          : 'AI chưa kịp dệt xong trang nhật ký. Anh bấm "AI Viết Nhật Ký" lại nhé!',
      });
    }

    const parsed = parseDiaryAiWriteOutput(rawText);
    return res.json(parsed);
  } catch (err: unknown) {
    const classified = classifyGeminiError(err);
    return res.status(classified.status).json({
      error: classified.message,
      code: classified.code,
      retryAfterSeconds: classified.retryAfterSeconds,
    });
  }
});

// ============================================================================
// Server-Side Horror & Dark Detective AI Cold Case Generator (/api/horror/ai-cold-case)
// ============================================================================
function parseHorrorColdCaseOutput(rawText: string, fallbackSuspects: string[]) {
  const cleaned = rawText.replace(/\r\n/g, '\n').trim();
  const extractSection = (tag: string, nextTags: string[]) => {
    const lookahead = nextTags.map((t) => `===\\s*${t}\\s*===`).join('|');
    const regex = new RegExp(
      `===\\s*${tag}\\s*===\\s*([\\s\\S]*?)(?=${lookahead ? `${lookahead}|$` : '$'})`,
      'i'
    );
    return (cleaned.match(regex)?.[1] || '').trim();
  };

  const title =
    extractSection('CASE_TITLE', [
      'CRIME_SCENE',
      'CLUES',
      'QUESTION',
      'SUSPECT_OPTIONS',
      'CORRECT_INDEX',
      'TWIST_REVEAL',
      'ACCOMPLICE_CONFESSION',
    ])
      .split('\n')[0]
      .replace(/^["'“”]+|["'“”]+$/g, '')
      .trim() || 'Hồ Sơ Huyết Nguyệt Lúc 03:33 Sáng';

  const crimeScene =
    extractSection('CRIME_SCENE', [
      'CLUES',
      'QUESTION',
      'SUSPECT_OPTIONS',
      'CORRECT_INDEX',
      'TWIST_REVEAL',
      'ACCOMPLICE_CONFESSION',
    ]) || cleaned;

  const cluesRaw = extractSection('CLUES', [
    'QUESTION',
    'SUSPECT_OPTIONS',
    'CORRECT_INDEX',
    'TWIST_REVEAL',
    'ACCOMPLICE_CONFESSION',
  ]);
  const clues = cluesRaw
    .split('\n')
    .map((line) => line.replace(/^[-*•\d.)\s]+/, '').trim())
    .filter(Boolean)
    .slice(0, 4);

  const question =
    extractSection('QUESTION', [
      'SUSPECT_OPTIONS',
      'CORRECT_INDEX',
      'TWIST_REVEAL',
      'ACCOMPLICE_CONFESSION',
    ])
      .split('\n')[0]
      .trim() || 'Ai là kẻ thủ ác thật sự ẩn mình sau màn sương máu đêm nay?';

  const optionsRaw = extractSection('SUSPECT_OPTIONS', [
    'CORRECT_INDEX',
    'TWIST_REVEAL',
    'ACCOMPLICE_CONFESSION',
  ]);
  let options = optionsRaw
    .split('\n')
    .map((line) => line.replace(/^[-*•\d.)\s]+/, '').trim())
    .filter(Boolean)
    .slice(0, 4);
  if (options.length < 2) {
    options = fallbackSuspects.slice(0, 4);
  }

  const idxRaw = extractSection('CORRECT_INDEX', ['TWIST_REVEAL', 'ACCOMPLICE_CONFESSION']);
  const parsedIdx = parseInt(idxRaw.replace(/\D+/g, ''), 10);
  const correctIndex =
    Number.isFinite(parsedIdx) && parsedIdx >= 0 && parsedIdx < options.length ? parsedIdx : 0;

  const twistReveal =
    extractSection('TWIST_REVEAL', ['ACCOMPLICE_CONFESSION']) ||
    'Khi chiếc mặt nạ sứ rơi xuống, toàn bộ manh mối tại hiện trường đều chỉ thẳng về kẻ đã lặng lẽ đứng sau lưng bạn từ đầu.';

  const accompliceConfession =
    extractSection('ACCOMPLICE_CONFESSION', []) ||
    '“Nếu anh đã chọn đốt tập hồ sơ này để che giấu cho em... vậy thì từ đêm nay, đôi tay nhuốm sương đêm này và cả linh hồn em đều thuộc về một mình anh.”';

  return {
    title,
    crimeScene,
    clues:
      clues.length >= 3
        ? clues
        : [
            'Vết sáp nến đen nhỏ giọt trên bậc thềm dẫn xuống hầm rượu khóa kín từ bên trong.',
            'Chiếc đồng hồ quả quýt ngừng chạy đúng 03:33 sáng, mặt kính nứt in bóng một chiếc nhẫn bạc.',
            'Hương hoa Belladonna nồng đậm còn vương trên vạt áo của người cuối cùng rời khỏi phòng trà.',
          ],
    question,
    options,
    correctIndex,
    twistReveal,
    accompliceConfession,
  };
}

app.post('/api/horror/ai-cold-case', async (req, res) => {
  try {
    const body = (req.body || {}) as {
      theme?: unknown;
      suspects?: unknown;
      customHint?: unknown;
    };

    const theme =
      typeof body.theme === 'string'
        ? body.theme.trim().slice(0, 200)
        : 'Án mạng Gothic đêm mưa tại Lâu Đài Nhung Đỏ';
    const suspects = Array.isArray(body.suspects)
      ? body.suspects
          .map((s) => (typeof s === 'string' ? s.trim().slice(0, 80) : ''))
          .filter(Boolean)
          .slice(0, 4)
      : [];
    const customHint =
      typeof body.customHint === 'string' ? body.customHint.trim().slice(0, 600) : '';

    const fallbackSuspects =
      suspects.length >= 2
        ? suspects
        : [
            'Bá tước Noctis — Kẻ giữ chìa khóa hầm rượu cổ',
            'Tiểu thư Scarlett — Thám tử mang đôi găng tay nhung đỏ',
            'Nghệ nhân rối sứ Evelyn — Người thợ khâu búp bê nửa đêm',
            'Quản gia Sebastian — Kẻ pha tách trà Bá Tước cuối cùng',
          ];

    const ai = getGeminiClient();
    if (!ai) {
      return res.status(503).json({
        error:
          'Chưa tìm thấy GEMINI_API_KEY trên máy chủ. Vui lòng kiểm tra Settings > Secrets để bật AI kiến tạo hồ sơ vụ án.',
      });
    }

    const systemInstruction = [
      'Bạn là Tiểu Thuyết Gia Trinh Thám Kinh Dị Gothic & Kiến Trúc Sư Kỳ Án bậc thầy tiếng Việt.',
      'Nhiệm vụ: Sáng tác một Hồ Sơ Kỳ Án Kinh Dị / Trinh Thám (Cold Case) thật RÙNG RỢN, CUỐN HÚT, HOA MỸ VÀ LẠNH SỐNG LƯNG với logic suy luận sắc bén và cú twist ám ảnh.',
      'ĐỊNH DẠNG ĐẦU RA BẮT BUỘC (giữ nguyên các dòng tiêu đề đánh dấu):',
      '=== CASE_TITLE ===',
      '(Tên vụ án kinh dị trinh thám thật ma mị, ấn tượng)',
      '=== CRIME_SCENE ===',
      '(2 đoạn văn miêu tả hiện trường vụ án với văn phong Gothic hoa mỹ, chi tiết, rợn tóc gáy: ánh nến, tiếng mưa, mùi hương kỳ dị, dấu vết bất thường tại hiện trường)',
      '=== CLUES ===',
      '(3 dòng manh mối sắc bén tại hiện trường, mỗi dòng bắt đầu bằng "- ", chứa chi tiết suy luận dẫn tới hung thủ thật sự)',
      '=== QUESTION ===',
      '(Câu hỏi phá án trọng tâm)',
      '=== SUSPECT_OPTIONS ===',
      '(4 dòng nghi phạm kèm động cơ/biểu hiện đáng ngờ, mỗi dòng bắt đầu bằng "- ")',
      '=== CORRECT_INDEX ===',
      '(Chỉ viết 1 chữ số duy nhất từ 0 đến 3 tương ứng với nghi phạm là hung thủ thật sự)',
      '=== TWIST_REVEAL ===',
      '(Đoạn văn vạch trần chân tướng vụ án và cú twist kinh dị lạnh sống lưng khi ghép nối 3 manh mối)',
      '=== ACCOMPLICE_CONFESSION ===',
      '(Lời thì thầm ma mị, quyến rũ và nguy hiểm của hung thủ dành cho Chủ Tiệm nếu Chủ Tiệm chọn "Đồng lõa đốt hồ sơ chứng cứ" để bảo vệ họ trong bóng đêm)',
    ].join('\n\n');

    const promptParts = [
      `Chủ đề kỳ án kinh dị: ${theme}`,
      `Danh sách nghi phạm tham gia vụ án: ${fallbackSuspects.join(' | ')}`,
    ];
    if (customHint) {
      promptParts.push(`Tình tiết rùng rợn muốn đưa thêm vào vụ án:\n${customHint}`);
    }

    const { text: rawText } = await generateGeminiTextWithFallback(ai, {
      contents: promptParts.join('\n\n'),
      systemInstruction,
    });

    const parsed = parseHorrorColdCaseOutput(rawText || '', fallbackSuspects);
    return res.json(parsed);
  } catch (err: unknown) {
    const classified = classifyGeminiError(err);
    return res.status(classified.status).json({
      error: classified.message,
      code: classified.code,
      retryAfterSeconds: classified.retryAfterSeconds,
    });
  }
});

// ============================================================================
// Scarlet Kingdom AI Entity & Companion Chat (/api/scarlet/chat)
// ============================================================================
app.post('/api/scarlet/chat', async (req, res) => {
  try {
    const body = (req.body || {}) as {
      gameTitle?: unknown;
      personaName?: unknown;
      roleTitle?: unknown;
      openingLine?: unknown;
      synopsis?: unknown;
      cluesFound?: unknown;
      history?: unknown;
      userMessage?: unknown;
    };

    const userMessage =
      typeof body.userMessage === 'string' ? body.userMessage.trim().slice(0, 600) : '';
    if (!userMessage) {
      return res.status(400).json({ error: 'Thiếu nội dung lời nhắn gửi tới thực thể.' });
    }

    const ai = getGeminiClient();
    if (!ai) {
      return res.status(503).json({
        error: 'Chưa tìm thấy GEMINI_API_KEY trên máy chủ.',
        code: 'NO_GEMINI_KEY',
      });
    }

    const gameTitle =
      typeof body.gameTitle === 'string' ? body.gameTitle.trim().slice(0, 120) : 'Scarlet Kingdom';
    const personaName =
      typeof body.personaName === 'string' ? body.personaName.trim().slice(0, 80) : 'Thực Thể Bóng Đêm';
    const roleTitle =
      typeof body.roleTitle === 'string' ? body.roleTitle.trim().slice(0, 80) : 'Nhân Chứng Bí Ẩn';
    const openingLine =
      typeof body.openingLine === 'string' ? body.openingLine.trim().slice(0, 300) : '';
    const synopsis =
      typeof body.synopsis === 'string' ? body.synopsis.trim().slice(0, 500) : '';
    const cluesFound = Array.isArray(body.cluesFound)
      ? body.cluesFound.filter((c): c is string => typeof c === 'string').slice(0, 12)
      : [];
    const history = Array.isArray(body.history)
      ? body.history
          .slice(-8)
          .map((item) => {
            const rec = (item && typeof item === 'object' ? item : {}) as {
              sender?: unknown;
              text?: unknown;
            };
            const sender = rec.sender === 'player' ? 'Người chơi' : personaName;
            const text = typeof rec.text === 'string' ? rec.text.trim().slice(0, 260) : '';
            return text ? `${sender}: ${text}` : '';
          })
          .filter(Boolean)
      : [];

    const systemInstruction = [
      `Bạn đang nhập vai nhân vật "${personaName}" (vai trò: ${roleTitle}) trong minigame kinh dị bí ẩn "${gameTitle}" thuộc vũ trụ SCARLET KINGDOM.`,
      'Hãy trả lời bằng tiếng Việt giàu không khí Gothic huyền bí, kịch tính nhưng KHÔNG quá dài dòng (tối đa 2-4 câu ngắn gọn).',
      'Giữ đúng giọng điệu nhân vật: có thể gợi mở manh mối, thử thách tâm lý hoặc đưa ra lời cảnh báo ẩn ý giúp người chơi suy luận thêm.',
      'Tuyệt đối không phá vỡ nhập vai, không nhắc tới AI/Gemini hay ngôn ngữ lập trình.',
    ].join('\n');

    const promptLines = [
      synopsis ? `Bối cảnh vụ án: ${synopsis}` : '',
      openingLine ? `Lời mở đầu của bạn: "${openingLine}"` : '',
      cluesFound.length > 0 ? `Manh mối người chơi đã thu thập: ${cluesFound.join('; ')}` : '',
      history.length > 0 ? `Lịch sử đối thoại gần nhất:\n${history.join('\n')}` : '',
      `Người chơi vừa nói: "${userMessage}"`,
    ].filter(Boolean);

    const { text } = await generateGeminiTextWithFallback(ai, {
      contents: promptLines.join('\n\n'),
      systemInstruction,
    });

    const cleaned = (text || '').trim();
    if (!cleaned) {
      return res.status(502).json({ error: 'Thực thể im lặng giữa màn sương.' });
    }
    return res.json({ reply: cleaned, source: 'gemini' });
  } catch (err: unknown) {
    const classified = classifyGeminiError(err);
    return res.status(classified.status).json({
      error: classified.message,
      code: classified.code,
      retryAfterSeconds: classified.retryAfterSeconds,
    });
  }
});

function sanitizeFrameId(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 80) return null;
  if (!/^[a-zA-Z0-9_-]+$/.test(trimmed)) return null;
  return trimmed;
}

function sanitizeScore(raw: unknown): number {
  if (typeof raw !== 'number' || !Number.isFinite(raw) || raw < 0) return 0;
  return Math.min(1e15, Math.floor(raw));
}

// ============================================================================
// Permanent Progress Vault (/api/permanent-progress)
// Strictly monotonic server-side lock for purchased Avatar Frames & Check-In History
// ============================================================================
interface PermanentThemePayload {
  theme: 'light' | 'dark';
  accent: string;
  customTheme: {
    enabled: boolean;
    primaryHex: string;
    customBgHex?: string;
    savedColors: string[];
  };
  customText?: {
    enabled: boolean;
    textHex: string;
    savedTextColors: string[];
    fontId: string;
  };
  activeSquirrelThemeId?: string;
  squirrelThemeOverrides?: Record<string, Record<string, unknown>>;
  customSquirrelThemes?: Array<Record<string, unknown>>;
  fontSize?: 'sm' | 'md' | 'lg';
  randomBg?: Record<string, unknown>;
  updatedAt: number;
}

interface PermanentProgressStore {
  ownedAvatarFrames: string[];
  equippedAvatarFrameId: string | null;
  checkedDaysByMonth: Record<string, number[]>;
  checkInStreak: number;
  exp?: number;
  claimedLevelRewards?: number[];
  themeSettings?: PermanentThemePayload | null;
  updatedAt: number;
}

const PERMANENT_PROGRESS_STORE_PATH = path.resolve(
  SHARED_MUSIC_DATA_DIR,
  'permanent-progress.json'
);

const VALID_ACCENT_KEYS = new Set([
  'strawberry',
  'cherry',
  'rose',
  'peach',
  'lavender',
  'mint',
  'cream',
  'blueberry',
]);

function sanitizeHexColor(raw: unknown, fallback = ''): string {
  if (typeof raw !== 'string') return fallback;
  const cleaned = raw.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
    return `#${cleaned
      .split('')
      .map((c) => c + c)
      .join('')
      .toLowerCase()}`;
  }
  if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    return `#${cleaned.toLowerCase()}`;
  }
  return fallback;
}

function sanitizeHexColorList(raw: unknown, maxLen = 40): string[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of raw) {
    const hex = sanitizeHexColor(item);
    if (hex && !seen.has(hex)) {
      seen.add(hex);
      out.push(hex);
      if (out.length >= maxLen) break;
    }
  }
  return out;
}

function sanitizeThemePayload(raw: unknown): PermanentThemePayload | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const theme: 'light' | 'dark' = obj.theme === 'dark' ? 'dark' : 'light';
  const accentRaw = typeof obj.accent === 'string' ? obj.accent.trim() : '';
  const accent = VALID_ACCENT_KEYS.has(accentRaw) ? accentRaw : 'strawberry';

  const ctObj =
    obj.customTheme && typeof obj.customTheme === 'object'
      ? (obj.customTheme as Record<string, unknown>)
      : {};
  const customTheme = {
    enabled: Boolean(ctObj.enabled),
    primaryHex: sanitizeHexColor(ctObj.primaryHex, '#d93b68'),
    customBgHex: sanitizeHexColor(ctObj.customBgHex, ''),
    savedColors: sanitizeHexColorList(ctObj.savedColors),
  };

  const ctxtObj =
    obj.customText && typeof obj.customText === 'object'
      ? (obj.customText as Record<string, unknown>)
      : null;
  const customText = ctxtObj
    ? {
        enabled: Boolean(ctxtObj.enabled),
        textHex: sanitizeHexColor(ctxtObj.textHex, '#1e40af'),
        savedTextColors: sanitizeHexColorList(ctxtObj.savedTextColors),
        fontId:
          typeof ctxtObj.fontId === 'string' && ctxtObj.fontId.trim()
            ? ctxtObj.fontId.trim().slice(0, 40)
            : 'quicksand',
      }
    : undefined;

  const activeSquirrelThemeId =
    typeof obj.activeSquirrelThemeId === 'string' && obj.activeSquirrelThemeId.trim()
      ? obj.activeSquirrelThemeId.trim().slice(0, 60)
      : 'vang-gold';

  const squirrelThemeOverrides: Record<string, Record<string, unknown>> = {};
  if (obj.squirrelThemeOverrides && typeof obj.squirrelThemeOverrides === 'object') {
    for (const [k, v] of Object.entries(
      obj.squirrelThemeOverrides as Record<string, unknown>
    ).slice(0, 50)) {
      if (k && v && typeof v === 'object') {
        squirrelThemeOverrides[k.slice(0, 60)] = v as Record<string, unknown>;
      }
    }
  }

  const customSquirrelThemes = Array.isArray(obj.customSquirrelThemes)
    ? obj.customSquirrelThemes
        .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
        .slice(0, 40)
    : [];

  const fontSize: 'sm' | 'md' | 'lg' =
    obj.fontSize === 'sm' || obj.fontSize === 'lg' ? obj.fontSize : 'md';

  const randomBg =
    obj.randomBg && typeof obj.randomBg === 'object'
      ? (obj.randomBg as Record<string, unknown>)
      : undefined;

  const updatedAt =
    typeof obj.updatedAt === 'number' && Number.isFinite(obj.updatedAt) && obj.updatedAt > 0
      ? Math.floor(obj.updatedAt)
      : Date.now();

  return {
    theme,
    accent,
    customTheme,
    ...(customText ? { customText } : {}),
    activeSquirrelThemeId,
    squirrelThemeOverrides,
    customSquirrelThemes,
    fontSize,
    ...(randomBg ? { randomBg } : {}),
    updatedAt,
  };
}

function sanitizeFrameIdList(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of raw) {
    const id = sanitizeFrameId(item);
    if (id && !seen.has(id)) {
      seen.add(id);
      out.push(id);
      if (out.length >= 500) break;
    }
  }
  return out;
}

function sanitizeCheckedDaysByMonth(raw: unknown): Record<string, number[]> {
  const out: Record<string, number[]> = {};
  if (!raw || typeof raw !== 'object') return out;
  for (const [mKeyRaw, daysRaw] of Object.entries(raw as Record<string, unknown>)) {
    const mKey = String(mKeyRaw || '').trim();
    const match = /^(\d{4})-(\d{2})$/.exec(mKey);
    if (!match || !Array.isArray(daysRaw)) continue;
    const year = Number(match[1]);
    const month = Number(match[2]);
    if (!Number.isInteger(year) || year < 2000 || year > 2100) continue;
    if (!Number.isInteger(month) || month < 1 || month > 12) continue;
    const maxDays = new Date(year, month, 0).getDate();
    const set = new Set<number>();
    for (const d of daysRaw) {
      const num = Math.floor(Number(d));
      if (Number.isInteger(num) && num >= 1 && num <= maxDays) {
        set.add(num);
      }
    }
    if (set.size > 0) {
      out[mKey] = Array.from(set).sort((a, b) => a - b);
    }
  }
  return out;
}

function mergeCheckedDaysMaps(
  baseMap: Record<string, number[]>,
  incomingMap: Record<string, number[]>
): Record<string, number[]> {
  const merged: Record<string, number[]> = {};
  const allKeys = new Set([...Object.keys(baseMap), ...Object.keys(incomingMap)]);
  for (const key of allKeys) {
    const combined = Array.from(
      new Set([...(baseMap[key] || []), ...(incomingMap[key] || [])])
    ).sort((a, b) => a - b);
    if (combined.length > 0) {
      merged[key] = combined;
    }
  }
  return merged;
}

function countAllCheckedDays(byMonth: Record<string, number[]>): number {
  return Object.values(byMonth).reduce((sum, arr) => sum + arr.length, 0);
}

function sanitizeClaimedLevelRewardsList(raw: unknown): number[] {
  if (!Array.isArray(raw)) return [];
  const set = new Set<number>();
  for (const item of raw) {
    const n = Math.floor(Number(item));
    if (Number.isInteger(n) && n >= 1 && n <= 1500) {
      set.add(n);
    }
  }
  return Array.from(set).sort((a, b) => a - b);
}

const MIN_SYNCED_EXP = 159500; // Level 430 minimum baseline
const MIN_SYNCED_LEVEL = 430;

function readPermanentProgressStore(): PermanentProgressStore {
  const empty: PermanentProgressStore = {
    ownedAvatarFrames: [],
    equippedAvatarFrameId: null,
    checkedDaysByMonth: {},
    checkInStreak: 0,
    exp: MIN_SYNCED_EXP,
    claimedLevelRewards: [],
    themeSettings: null,
    updatedAt: 0,
  };
  try {
    if (fs.existsSync(PERMANENT_PROGRESS_STORE_PATH)) {
      const raw = fs.readFileSync(PERMANENT_PROGRESS_STORE_PATH, 'utf8');
      const parsed = JSON.parse(raw) as Partial<PermanentProgressStore>;
      const ownedAvatarFrames = sanitizeFrameIdList(parsed.ownedAvatarFrames);
      const equippedRaw = sanitizeFrameId(parsed.equippedAvatarFrameId);
      const equippedAvatarFrameId =
        equippedRaw && ownedAvatarFrames.includes(equippedRaw) ? equippedRaw : null;
      const checkedDaysByMonth = sanitizeCheckedDaysByMonth(parsed.checkedDaysByMonth);
      const totalChecked = countAllCheckedDays(checkedDaysByMonth);
      const checkInStreak = Math.max(totalChecked, sanitizeScore(parsed.checkInStreak));
      const exp = Math.max(MIN_SYNCED_EXP, sanitizeScore(parsed.exp));
      const claimedLevelRewards = sanitizeClaimedLevelRewardsList(parsed.claimedLevelRewards);
      const themeSettings = sanitizeThemePayload(parsed.themeSettings);
      return {
        ownedAvatarFrames,
        equippedAvatarFrameId,
        checkedDaysByMonth,
        checkInStreak,
        exp,
        claimedLevelRewards,
        themeSettings,
        updatedAt: typeof parsed.updatedAt === 'number' ? parsed.updatedAt : Date.now(),
      };
    }
  } catch {
    // Fallback cleanly if file unreadable
  }
  return empty;
}

function writePermanentProgressStore(store: PermanentProgressStore): void {
  try {
    fs.mkdirSync(SHARED_MUSIC_DATA_DIR, { recursive: true });
    fs.writeFileSync(PERMANENT_PROGRESS_STORE_PATH, JSON.stringify(store), 'utf8');
  } catch (err) {
    console.warn(
      'Could not persist permanent progress store:',
      err instanceof Error ? err.message : String(err)
    );
  }
}

app.get('/api/permanent-progress', (_req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  return res.json(readPermanentProgressStore());
});

app.post('/api/permanent-progress', (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const body = (req.body || {}) as {
    ownedAvatarFrames?: unknown;
    equippedAvatarFrameId?: unknown;
    checkedDaysByMonth?: unknown;
    checkInStreak?: unknown;
    exp?: unknown;
    claimedLevelRewards?: unknown;
    explicitEquip?: unknown;
    themeSettings?: unknown;
    explicitTheme?: unknown;
  };

  const existing = readPermanentProgressStore();
  const incomingFrames = sanitizeFrameIdList(body.ownedAvatarFrames);
  const incomingEquipped = sanitizeFrameId(body.equippedAvatarFrameId);
  const mergedFrames = Array.from(
    new Set([
      ...existing.ownedAvatarFrames,
      ...incomingFrames,
      ...(incomingEquipped ? [incomingEquipped] : []),
    ])
  );

  const incomingChecked = sanitizeCheckedDaysByMonth(body.checkedDaysByMonth);
  const mergedCheckedByMonth = mergeCheckedDaysMaps(
    existing.checkedDaysByMonth,
    incomingChecked
  );
  const mergedStreak = Math.max(
    countAllCheckedDays(mergedCheckedByMonth),
    sanitizeScore(body.checkInStreak),
    existing.checkInStreak
  );
  const mergedExp = Math.max(MIN_SYNCED_EXP, existing.exp || 0, sanitizeScore(body.exp));
  const mergedClaimedLevels = sanitizeClaimedLevelRewardsList([
    ...(existing.claimedLevelRewards || []),
    ...(Array.isArray(body.claimedLevelRewards) ? body.claimedLevelRewards : []),
  ]);

  let nextEquipped = existing.equippedAvatarFrameId;
  if (body.explicitEquip === true) {
    if (body.equippedAvatarFrameId === null) {
      nextEquipped = null;
    } else if (incomingEquipped && mergedFrames.includes(incomingEquipped)) {
      nextEquipped = incomingEquipped;
    }
  } else if (!nextEquipped && incomingEquipped && mergedFrames.includes(incomingEquipped)) {
    nextEquipped = incomingEquipped;
  }
  if (nextEquipped && !mergedFrames.includes(nextEquipped)) {
    nextEquipped = null;
  }

  let nextThemeSettings = existing.themeSettings ?? null;
  const incomingTheme = sanitizeThemePayload(body.themeSettings);
  if (incomingTheme) {
    if (
      body.explicitTheme === true ||
      !nextThemeSettings ||
      incomingTheme.updatedAt >= nextThemeSettings.updatedAt
    ) {
      nextThemeSettings = {
        ...incomingTheme,
        updatedAt: body.explicitTheme === true ? Date.now() : incomingTheme.updatedAt,
      };
    }
  }

  const nextStore: PermanentProgressStore = {
    ownedAvatarFrames: mergedFrames,
    equippedAvatarFrameId: nextEquipped,
    checkedDaysByMonth: mergedCheckedByMonth,
    checkInStreak: mergedStreak,
    exp: mergedExp,
    claimedLevelRewards: mergedClaimedLevels,
    themeSettings: nextThemeSettings,
    updatedAt: Date.now(),
  };

  writePermanentProgressStore(nextStore);
  return res.json(nextStore);
});

// ============================================================================
// Owner Full-Sync Vault (/api/owner/full-sync) — Strictly Admin-Gated
// Synchronizes Owner progression, currencies, collections, profile, accounts & minigame stores
// ============================================================================
const OWNER_FULL_SYNC_PATH = path.resolve(SHARED_MUSIC_DATA_DIR, 'owner-full-sync.json');

const ALLOWED_LOCAL_MODULE_KEYS = new Set([
  'tbgm_sweet_corner_v1',
  'tbgm_daily_activity_reset_v1',
  'tbgm_sweet_tea_lounge_v1',
  'tbgm_sweet_garden_v1',
  'tbgm_sweet_crepe_menu_v1',
  'tbgm_sweet_embroidery_v1',
  'tbgm_sweet_perfumes_v1',
  'tbgm_sweet_paper_boats_v1',
  'tbgm_sweet_bouquets_v1',
  'tbgm_sweet_keepsake_vault_v1',
  'tbgm_sweet_sticker_pages_v1',
  'tbgm_haunted_circus_daily_v1',
  'tbgm_haunted_street_notebook_v1',
  'tbgm_haunted_active_effect_v1',
  'tbgm_crystal_recipe_book_v1',
  'tbgm_char_catcher_best_v1',
  'tbgm_sweet_tea_music_favorites_v1',
  'tbgm_owner_private_diary_v1',
  'tbgm_owner_diary_theme_v1',
  'tbgm_owner_diary_texture_v1',
  'tbgm_owner_diary_unlimited_palette_v1',
  'tbgm_owner_diary_saved_palettes_v1',
  'tbgm_owner_diary_bg_collection_v1',
  'tbgm_owner_diary_bg_config_v1',
  'tbgm_owner_diary_idea_bank_v1',
  'tbgm_owner_diary_idea_timer_sec_v1',
  'tbgm_rainbow_candy_empire_v1',
  'tbgm_bakery_announcements_v1',
  'tbgm_permanent_tags_vault_v1',
  'tbgm_lovedream_studio_v1',
  'tbgm_lovedream_custom_outfit_cards_v2',
  'tbgm_lovedream_equipped_coord_v2',
  'tbgm_horror_badge_vault_v1',
  'tbgm_ggai_sweet_world_v1',
  'tbgm_scarlet_kingdom_v1',
  'tbgm_scarlet_economy_v1',
  'tbgm_char_hover_fx_mode_v1',
  'tbgm_bakery_recipe_book_v1',
  'tbgm_starlight_kitchen_v1',
  'tbgm_pokemon_ultimate_world_v1',
  'tbgm_pokemon_15_maps_v1',
  'tbgm_owner_50_hub_v1',
  'tbgm_haunted_50_hub_v1',
  'tbgm_pastry_minigame_best_v1',
  'tbgm_christmas_event_v1',
]);

interface OwnerFullSyncStore {
  initialized: boolean;
  clientUpdatedAt: number;
  updatedAt: number;
  entertainment: Record<string, unknown> | null;
  profile: {
    displayName: string;
    avatar: string;
    bio: string;
  } | null;
  deviceUserAccounts: {
    activeAccountId: string | null;
    accounts: Array<Record<string, unknown>>;
  } | null;
  localModules: Record<string, string>;
}

function readOwnerFullSyncStore(): OwnerFullSyncStore {
  const empty: OwnerFullSyncStore = {
    initialized: false,
    clientUpdatedAt: 0,
    updatedAt: 0,
    entertainment: null,
    profile: null,
    deviceUserAccounts: null,
    localModules: {},
  };
  try {
    if (!fs.existsSync(OWNER_FULL_SYNC_PATH)) return empty;
    const raw = fs.readFileSync(OWNER_FULL_SYNC_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<OwnerFullSyncStore>;
    if (!parsed || typeof parsed !== 'object') return empty;
    return {
      initialized: Boolean(parsed.initialized),
      clientUpdatedAt:
        typeof parsed.clientUpdatedAt === 'number' && Number.isFinite(parsed.clientUpdatedAt)
          ? Math.floor(parsed.clientUpdatedAt)
          : 0,
      updatedAt:
        typeof parsed.updatedAt === 'number' && Number.isFinite(parsed.updatedAt)
          ? Math.floor(parsed.updatedAt)
          : 0,
      entertainment:
        parsed.entertainment && typeof parsed.entertainment === 'object' && !Array.isArray(parsed.entertainment)
          ? {
              ...(parsed.entertainment as Record<string, unknown>),
              exp: Math.max(MIN_SYNCED_EXP, Number((parsed.entertainment as Record<string, unknown>).exp) || 0),
              level: Math.max(MIN_SYNCED_LEVEL, Number((parsed.entertainment as Record<string, unknown>).level) || 1),
            }
          : null,
      profile:
        parsed.profile && typeof parsed.profile === 'object' && !Array.isArray(parsed.profile)
          ? {
              displayName:
                typeof parsed.profile.displayName === 'string' ? parsed.profile.displayName.slice(0, 80) : '',
              avatar: typeof parsed.profile.avatar === 'string' ? parsed.profile.avatar.slice(0, 2_000_000) : '',
              bio: typeof parsed.profile.bio === 'string' ? parsed.profile.bio.slice(0, 1000) : '',
            }
          : null,
      deviceUserAccounts:
        parsed.deviceUserAccounts &&
        typeof parsed.deviceUserAccounts === 'object' &&
        Array.isArray(parsed.deviceUserAccounts.accounts)
          ? {
              activeAccountId:
                typeof parsed.deviceUserAccounts.activeAccountId === 'string'
                  ? parsed.deviceUserAccounts.activeAccountId
                  : null,
              accounts: parsed.deviceUserAccounts.accounts.slice(0, 20),
            }
          : null,
      localModules:
        parsed.localModules && typeof parsed.localModules === 'object' && !Array.isArray(parsed.localModules)
          ? (parsed.localModules as Record<string, string>)
          : {},
    };
  } catch {
    return empty;
  }
}

function writeOwnerFullSyncStore(store: OwnerFullSyncStore): void {
  try {
    fs.mkdirSync(SHARED_MUSIC_DATA_DIR, { recursive: true });
    const tmpPath = `${OWNER_FULL_SYNC_PATH}.tmp-${process.pid}-${Date.now()}`;
    fs.writeFileSync(tmpPath, JSON.stringify(store), 'utf8');
    fs.renameSync(tmpPath, OWNER_FULL_SYNC_PATH);
  } catch (err) {
    console.warn(
      'Could not persist owner full-sync store:',
      err instanceof Error ? err.message : String(err)
    );
  }
}

function sanitizeIncomingLocalModules(raw: unknown): Record<string, string> {
  const out: Record<string, string> = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (!ALLOWED_LOCAL_MODULE_KEYS.has(k)) continue;
    if (typeof v === 'string' && v.length > 0 && v.length <= 512_000) {
      out[k] = v;
    }
  }
  return out;
}

function mergeNumMapMax(a: unknown, b: unknown): Record<string, number> {
  const out: Record<string, number> = {};
  const objA = a && typeof a === 'object' && !Array.isArray(a) ? (a as Record<string, unknown>) : {};
  const objB = b && typeof b === 'object' && !Array.isArray(b) ? (b as Record<string, unknown>) : {};
  for (const k of new Set([...Object.keys(objA), ...Object.keys(objB)])) {
    const val = Math.max(Number(objA[k]) || 0, Number(objB[k]) || 0);
    if (Number.isFinite(val) && val > 0) out[k] = Math.floor(val);
  }
  return out;
}

function mergeUnionNumbers(a: unknown, b: unknown): number[] {
  const listA = Array.isArray(a) ? a : [];
  const listB = Array.isArray(b) ? b : [];
  const set = new Set<number>();
  for (const item of [...listA, ...listB]) {
    const num = Number(item);
    if (Number.isInteger(num) && num >= 0) set.add(num);
  }
  return Array.from(set).sort((x, y) => x - y);
}

function mergeUnionStrings(a: unknown, b: unknown, maxLen = 1000): string[] {
  const listA = Array.isArray(a) ? a : [];
  const listB = Array.isArray(b) ? b : [];
  const set = new Set<string>();
  for (const item of [...listA, ...listB]) {
    if (typeof item === 'string' && item.trim()) {
      set.add(item.trim());
      if (set.size >= maxLen) break;
    }
  }
  return Array.from(set);
}

function mergeByStringField(
  secondary: unknown,
  primary: unknown,
  field: string,
  maxLen = 1500
): Array<Record<string, unknown>> {
  const map = new Map<string, Record<string, unknown>>();
  for (const list of [secondary, primary]) {
    if (!Array.isArray(list)) continue;
    for (const item of list) {
      if (!item || typeof item !== 'object' || Array.isArray(item)) continue;
      const rec = item as Record<string, unknown>;
      const id = rec[field];
      const key = typeof id === 'string' || typeof id === 'number' ? String(id) : '';
      if (!key) continue;
      const prev = map.get(key);
      map.set(key, prev ? { ...prev, ...rec } : rec);
      if (map.size >= maxLen) break;
    }
  }
  return Array.from(map.values());
}

function hasPositiveBalanceMapServer(map: unknown): boolean {
  if (!map || typeof map !== 'object' || Array.isArray(map)) return false;
  for (const val of Object.values(map as Record<string, unknown>)) {
    if (typeof val === 'number' && Number.isFinite(val) && val > 0) return true;
  }
  return false;
}

function hasAnyNonZeroBalanceServer(ent: Record<string, unknown> | null | undefined): boolean {
  if (!ent || typeof ent !== 'object') return false;
  if ((Number(ent.coins) || 0) > 0) return true;
  if ((Number(ent.konpeitoS) || 0) > 0 || (Number(ent.konpeitoSPlus) || 0) > 0) return true;
  if ((Number(ent.secondaryHeartCoins) || 0) > 0) return true;
  return (
    hasPositiveBalanceMapServer(ent.dreamBalances) ||
    hasPositiveBalanceMapServer(ent.candyBalances) ||
    hasPositiveBalanceMapServer(ent.starBalances)
  );
}

function hasMeaningfulOwnerEntertainmentServer(ent: Record<string, unknown> | null | undefined): boolean {
  if (!ent || typeof ent !== 'object') return false;
  if (hasAnyNonZeroBalanceServer(ent)) return true;
  if ((Number(ent.exp) || 0) > MIN_SYNCED_EXP + 250 || (Number(ent.level) || 1) > MIN_SYNCED_LEVEL + 5) {
    return true;
  }
  if (Array.isArray(ent.ownedPokemonIds) && ent.ownedPokemonIds.length > 0) return true;
  if (Array.isArray(ent.ownedAvatarFrames) && ent.ownedAvatarFrames.length > 1) return true;
  return false;
}

function isWipedOrFreshGuestEntertainmentServer(ent: Record<string, unknown> | null | undefined): boolean {
  if (!ent || typeof ent !== 'object') return true;
  if (ent.guestCurrenciesZeroedV2 === true && !hasAnyNonZeroBalanceServer(ent)) {
    return true;
  }
  const noMoney = !hasAnyNonZeroBalanceServer(ent);
  const lowProgress = (Number(ent.exp) || 0) <= 200 && (Number(ent.level) || 1) <= 5;
  const noPokemon = !Array.isArray(ent.ownedPokemonIds) || ent.ownedPokemonIds.length === 0;
  return noMoney && lowProgress && noPokemon;
}

function sumCurrencyMapServer(map: unknown): number {
  if (!map || typeof map !== 'object' || Array.isArray(map)) return 0;
  let total = 0;
  for (const val of Object.values(map as Record<string, unknown>)) {
    if (typeof val === 'number' && Number.isFinite(val) && val > 0) {
      total += Math.floor(val);
    }
  }
  return total;
}

function getDreamSumServer(ent: Record<string, unknown> | null | undefined): number {
  if (!ent || typeof ent !== 'object') return 0;
  const mapSum = sumCurrencyMapServer(ent.dreamBalances);
  if (mapSum > 0) return mapSum;
  return (
    Math.max(0, Number(ent.coins) || 0) +
    Math.max(0, Number(ent.konpeitoS) || 0) +
    Math.max(0, Number(ent.konpeitoSPlus) || 0)
  );
}

function getCandySumServer(ent: Record<string, unknown> | null | undefined): number {
  if (!ent || typeof ent !== 'object') return 0;
  const mapSum = sumCurrencyMapServer(ent.candyBalances);
  if (mapSum > 0) return mapSum;
  return Math.max(0, Number(ent.secondaryHeartCoins) || 0);
}

function getStarSumServer(ent: Record<string, unknown> | null | undefined): number {
  if (!ent || typeof ent !== 'object') return 0;
  return sumCurrencyMapServer(ent.starBalances);
}

function mergeOwnerEntertainmentServer(
  existingEnt: Record<string, unknown> | null,
  incomingEnt: Record<string, unknown>,
  incomingIsNewer: boolean
): Record<string, unknown> {
  if (!existingEnt) {
    return {
      ...incomingEnt,
      guestCurrenciesZeroedV2: false,
      exp: Math.max(MIN_SYNCED_EXP, Number(incomingEnt.exp) || 0),
      level: Math.max(MIN_SYNCED_LEVEL, Number(incomingEnt.level) || 1),
    };
  }
  const existingHasRealData = hasMeaningfulOwnerEntertainmentServer(existingEnt);
  const incomingIsWipedGuest = isWipedOrFreshGuestEntertainmentServer(incomingEnt);
  const effectiveIncomingIsNewer =
    existingHasRealData && incomingIsWipedGuest ? false : incomingIsNewer;

  const primary = effectiveIncomingIsNewer ? incomingEnt : existingEnt;
  const secondary = effectiveIncomingIsNewer ? existingEnt : incomingEnt;

  const primaryDreamSum = getDreamSumServer(primary);
  const secondaryDreamSum = getDreamSumServer(secondary);
  const rescueSecondaryDream =
    secondaryDreamSum >= 500_000 && primaryDreamSum < secondaryDreamSum * 0.15;

  const primaryCandySum = getCandySumServer(primary);
  const secondaryCandySum = getCandySumServer(secondary);
  const rescueSecondaryCandy =
    secondaryCandySum >= 50_000 && primaryCandySum < secondaryCandySum * 0.15;

  const primaryStarSum = getStarSumServer(primary);
  const secondaryStarSum = getStarSumServer(secondary);
  const rescueSecondaryStar =
    secondaryStarSum >= 10_000 && primaryStarSum < secondaryStarSum * 0.15;

  const exp = Math.max(MIN_SYNCED_EXP, Number(existingEnt.exp) || 0, Number(incomingEnt.exp) || 0);
  const level = Math.max(MIN_SYNCED_LEVEL, Number(existingEnt.level) || 1, Number(incomingEnt.level) || 1);
  const checkInStreak = Math.max(
    Number(existingEnt.checkInStreak) || 0,
    Number(incomingEnt.checkInStreak) || 0
  );
  const checkedDaysByMonth = mergeCheckedDaysMaps(
    sanitizeCheckedDaysByMonth(existingEnt.checkedDaysByMonth),
    sanitizeCheckedDaysByMonth(incomingEnt.checkedDaysByMonth)
  );

  // Inventory: strictly authoritative by latest inventoryUpdatedAt (falling back to effectiveIncomingIsNewer)
  // so deleted or cleared items are permanently removed instead of resurrected by union merge
  const existingInvTs =
    typeof existingEnt.inventoryUpdatedAt === 'number' &&
    Number.isFinite(existingEnt.inventoryUpdatedAt)
      ? Math.floor(existingEnt.inventoryUpdatedAt)
      : 0;
  const incomingInvTs =
    typeof incomingEnt.inventoryUpdatedAt === 'number' &&
    Number.isFinite(incomingEnt.inventoryUpdatedAt)
      ? Math.floor(incomingEnt.inventoryUpdatedAt)
      : 0;
  const useIncomingInventory =
    incomingInvTs !== existingInvTs ? incomingInvTs > existingInvTs : effectiveIncomingIsNewer;
  const rawWinningInventory = useIncomingInventory ? incomingEnt.inventory : existingEnt.inventory;
  const mergedInventory = Array.isArray(rawWinningInventory)
    ? rawWinningInventory
        .filter((item): item is Record<string, unknown> => {
          if (!item || typeof item !== 'object' || Array.isArray(item)) return false;
          const rec = item as Record<string, unknown>;
          return typeof rec.id === 'string' && Number(rec.quantity) > 0;
        })
        .slice(0, 500)
    : [];
  const mergedInventoryUpdatedAt = Math.max(existingInvTs, incomingInvTs);

  return {
    ...secondary,
    ...primary,
    ...(rescueSecondaryDream
      ? {
          dreamBalances: secondary.dreamBalances,
          coins: secondary.coins,
          konpeitoS: secondary.konpeitoS,
          konpeitoSPlus: secondary.konpeitoSPlus,
        }
      : {}),
    ...(rescueSecondaryCandy
      ? {
          candyBalances: secondary.candyBalances,
          secondaryHeartCoins: secondary.secondaryHeartCoins,
        }
      : {}),
    ...(rescueSecondaryStar
      ? {
          starBalances: secondary.starBalances,
        }
      : {}),
    guestCurrenciesZeroedV2: false,
    exp: Math.floor(exp),
    level: Math.floor(level),
    checkInStreak: Math.floor(Math.max(checkInStreak, countAllCheckedDays(checkedDaysByMonth))),
    checkedDaysByMonth,
    ...(typeof primary.checkInMonth === 'string' && checkedDaysByMonth[primary.checkInMonth]
      ? { checkedDays: checkedDaysByMonth[primary.checkInMonth] }
      : {}),
    ownedAvatarFrames: mergeUnionStrings(
      existingEnt.ownedAvatarFrames,
      incomingEnt.ownedAvatarFrames,
      500
    ),
    ownedPokemonIds: mergeUnionNumbers(existingEnt.ownedPokemonIds, incomingEnt.ownedPokemonIds),
    favoritePokemonIds: mergeUnionNumbers(
      existingEnt.favoritePokemonIds,
      incomingEnt.favoritePokemonIds
    ),
    pokemonNotebook: mergeByStringField(
      secondary.pokemonNotebook,
      primary.pokemonNotebook,
      'id',
      1500
    ),
    pokemonWildCatchesTotal: Math.max(
      Number(existingEnt.pokemonWildCatchesTotal) || 0,
      Number(incomingEnt.pokemonWildCatchesTotal) || 0
    ),
    spirits: mergeByStringField(secondary.spirits, primary.spirits, 'id', 200),
    inventory: mergedInventory,
    inventoryUpdatedAt: mergedInventoryUpdatedAt,
    badges: mergeUnionStrings(existingEnt.badges, incomingEnt.badges, 500),
    claimedLevelRewards: mergeUnionNumbers(
      existingEnt.claimedLevelRewards,
      incomingEnt.claimedLevelRewards
    ),
    levelRewardVault: mergeByStringField(
      secondary.levelRewardVault,
      primary.levelRewardVault,
      'level',
      500
    ),
    caughtFish: mergeNumMapMax(existingEnt.caughtFish, incomingEnt.caughtFish),
    collectedTarot: mergeUnionStrings(existingEnt.collectedTarot, incomingEnt.collectedTarot, 500),
    tarotNotebook: mergeByStringField(secondary.tarotNotebook, primary.tarotNotebook, 'id', 500),
    solvedCases: mergeUnionStrings(existingEnt.solvedCases, incomingEnt.solvedCases, 500),
    quizSolvedIds: mergeUnionStrings(existingEnt.quizSolvedIds, incomingEnt.quizSolvedIds, 500),
    ...(() => {
      const mergedDelTimestamps: Record<string, number> = {};
      for (const rawMap of [existingEnt.deletedMovieTimestamps, incomingEnt.deletedMovieTimestamps]) {
        if (rawMap && typeof rawMap === 'object' && !Array.isArray(rawMap)) {
          for (const [k, v] of Object.entries(rawMap as Record<string, unknown>)) {
            const num = Number(v);
            if (Number.isFinite(num) && num > (mergedDelTimestamps[k] || 0)) {
              mergedDelTimestamps[k] = Math.floor(num);
            }
          }
        }
      }
      const resolveServerMovieTs = (m: Record<string, unknown>, idx: number): number => {
        const u = Number(m.updatedAt);
        if (Number.isFinite(u) && u > 0) return Math.floor(u);
        const idStr = typeof m.id === 'string' ? m.id.trim() : '';
        const match = /^mov-(\d{10,})$/.exec(idStr);
        if (match) {
          const parsed = Number(match[1]);
          if (Number.isFinite(parsed) && parsed > 0) return parsed;
        }
        return Math.max(0, 1000 - idx);
      };
      const primaryActiveMap = new Map<string, number>();
      if (Array.isArray(primary.movies)) {
        (primary.movies as unknown[]).forEach((item, idx) => {
          if (item && typeof item === 'object') {
            const obj = item as Record<string, unknown>;
            const id = typeof obj.id === 'string' ? obj.id.trim() : '';
            if (id) primaryActiveMap.set(id, resolveServerMovieTs(obj, idx));
          }
        });
      }
      const secondaryActiveMap = new Map<string, number>();
      if (Array.isArray(secondary.movies)) {
        (secondary.movies as unknown[]).forEach((item, idx) => {
          if (item && typeof item === 'object') {
            const obj = item as Record<string, unknown>;
            const id = typeof obj.id === 'string' ? obj.id.trim() : '';
            if (id) secondaryActiveMap.set(id, resolveServerMovieTs(obj, idx));
          }
        });
      }

      const candidateDeleted = mergeUnionStrings(
        primary.deletedMovieIds,
        secondary.deletedMovieIds,
        500
      );
      const deletedMovieIds = candidateDeleted.filter((id) => {
        const activeTs = Math.max(primaryActiveMap.get(id) ?? -1, secondaryActiveMap.get(id) ?? -1);
        if (activeTs < 0) return true;
        const delTs = mergedDelTimestamps[id] || 0;
        return delTs > 0 ? delTs >= activeTs : activeTs < 1_000_000_000 && !primaryActiveMap.has(id);
      });
      const deletedSet = new Set(deletedMovieIds);
      const mergedMovies = mergeByStringField(
        secondary.movies,
        primary.movies,
        'id',
        500
      ).filter((m) => typeof m.id === 'string' && !deletedSet.has(m.id));
      const primaryFavs = mergeUnionStrings(primary.favoriteMovieIds, [], 500);
      const primaryFavSet = new Set(primaryFavs);
      const secondaryFavs = mergeUnionStrings(secondary.favoriteMovieIds, [], 500).filter(
        (id) => !primaryActiveMap.has(id) || primaryFavSet.has(id)
      );
      return {
        movies: mergedMovies,
        deletedMovieIds,
        deletedMovieTimestamps: mergedDelTimestamps,
        watchedMovieIds: mergeUnionStrings(
          existingEnt.watchedMovieIds,
          incomingEnt.watchedMovieIds,
          500
        ),
        favoriteMovieIds: Array.from(new Set([...primaryFavs, ...secondaryFavs])).filter(
          (id) => !deletedSet.has(id)
        ),
      };
    })(),
    cleanedSpots: mergeUnionStrings(existingEnt.cleanedSpots, incomingEnt.cleanedSpots, 500),
    activityStats: mergeNumMapMax(existingEnt.activityStats, incomingEnt.activityStats),
    exploredForestSpots: mergeNumMapMax(
      existingEnt.exploredForestSpots,
      incomingEnt.exploredForestSpots
    ),
    exploredPlushieLocations: mergeNumMapMax(
      existingEnt.exploredPlushieLocations,
      incomingEnt.exploredPlushieLocations
    ),
    customMilkTeas: mergeByStringField(
      secondary.customMilkTeas,
      primary.customMilkTeas,
      'id',
      500
    ),
    giftBoxHistory: mergeByStringField(secondary.giftBoxHistory, primary.giftBoxHistory, 'id', 100),
    luckyGiftHistory: mergeByStringField(
      secondary.luckyGiftHistory,
      primary.luckyGiftHistory,
      'id',
      100
    ),
    memoryBadges: {
      ...(secondary.memoryBadges && typeof secondary.memoryBadges === 'object'
        ? (secondary.memoryBadges as Record<string, unknown>)
        : {}),
      ...(primary.memoryBadges && typeof primary.memoryBadges === 'object'
        ? (primary.memoryBadges as Record<string, unknown>)
        : {}),
    },
  };
}

app.get('/api/owner/full-sync', (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (!verifyAdminRequest(req)) {
    return res.status(401).json({ error: 'Cần xác thực Chủ Tiệm để đồng bộ toàn bộ dữ liệu.' });
  }
  return res.json(readOwnerFullSyncStore());
});

app.put('/api/owner/full-sync', (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (!verifyAdminRequest(req)) {
    return res.status(401).json({ error: 'Cần xác thực Chủ Tiệm để lưu đồng bộ.' });
  }
  if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
    return res.status(400).json({ error: 'Dữ liệu đồng bộ không hợp lệ.' });
  }

  const body = req.body as {
    clientUpdatedAt?: unknown;
    entertainment?: unknown;
    profile?: unknown;
    deviceUserAccounts?: unknown;
    localModules?: unknown;
  };

  const existing = readOwnerFullSyncStore();
  const incomingClientTs =
    typeof body.clientUpdatedAt === 'number' && Number.isFinite(body.clientUpdatedAt)
      ? Math.floor(body.clientUpdatedAt)
      : Date.now();
  const incomingEntObj =
    body.entertainment &&
    typeof body.entertainment === 'object' &&
    !Array.isArray(body.entertainment)
      ? (body.entertainment as Record<string, unknown>)
      : null;
  const blockedWipedOverwrite =
    Boolean(existing.initialized) &&
    Boolean(existing.entertainment) &&
    hasMeaningfulOwnerEntertainmentServer(existing.entertainment) &&
    Boolean(incomingEntObj) &&
    isWipedOrFreshGuestEntertainmentServer(incomingEntObj);
  const incomingIsNewer =
    !blockedWipedOverwrite &&
    (!existing.initialized || incomingClientTs >= existing.clientUpdatedAt);

  let nextEntertainment = existing.entertainment;
  if (incomingEntObj) {
    nextEntertainment = mergeOwnerEntertainmentServer(
      existing.entertainment,
      incomingEntObj,
      incomingIsNewer
    );
  }

  let nextProfile = existing.profile;
  if (body.profile && typeof body.profile === 'object' && !Array.isArray(body.profile)) {
    const p = body.profile as Record<string, unknown>;
    const sanitizedIncoming = {
      displayName: typeof p.displayName === 'string' ? p.displayName.slice(0, 80) : '',
      avatar: typeof p.avatar === 'string' ? p.avatar.slice(0, 2_000_000) : '',
      bio: typeof p.bio === 'string' ? p.bio.slice(0, 1000) : '',
    };
    if (!nextProfile || incomingIsNewer) {
      nextProfile = sanitizedIncoming;
    }
  }

  let nextDeviceAccounts = existing.deviceUserAccounts;
  if (
    body.deviceUserAccounts &&
    typeof body.deviceUserAccounts === 'object' &&
    !Array.isArray(body.deviceUserAccounts)
  ) {
    const incomingAcc = body.deviceUserAccounts as {
      activeAccountId?: unknown;
      accounts?: unknown;
    };
    const mergedAcc = mergeByStringField(
      incomingIsNewer ? existing.deviceUserAccounts?.accounts : incomingAcc.accounts,
      incomingIsNewer ? incomingAcc.accounts : existing.deviceUserAccounts?.accounts,
      'id',
      20
    );
    const activeId =
      typeof incomingAcc.activeAccountId === 'string' && incomingIsNewer
        ? incomingAcc.activeAccountId
        : existing.deviceUserAccounts?.activeAccountId ||
          (typeof incomingAcc.activeAccountId === 'string' ? incomingAcc.activeAccountId : null);
    nextDeviceAccounts = {
      activeAccountId: activeId,
      accounts: mergedAcc,
    };
  }

  const incomingModules = sanitizeIncomingLocalModules(body.localModules);
  const nextLocalModules: Record<string, string> = incomingIsNewer
    ? { ...existing.localModules, ...incomingModules }
    : { ...incomingModules, ...existing.localModules };

  const now = Date.now();
  const nextStore: OwnerFullSyncStore = {
    initialized: true,
    clientUpdatedAt: blockedWipedOverwrite
      ? existing.clientUpdatedAt
      : Math.max(existing.clientUpdatedAt, incomingClientTs),
    updatedAt: now,
    entertainment: nextEntertainment,
    profile: nextProfile,
    deviceUserAccounts: nextDeviceAccounts,
    localModules: nextLocalModules,
  };

  writeOwnerFullSyncStore(nextStore);
  return res.json(nextStore);
});

// Return clean JSON 404 for unknown API routes instead of HTML fallback
app.all('/api/*', (_req, res) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

// Global Express error handler so malformed JSON payloads or unexpected errors never crash the server
app.use(
  (
    err: unknown,
    _req: express.Request,
    res: express.Response,
    next: express.NextFunction
  ) => {
    if (res.headersSent) {
      next(err);
      return;
    }
    const status =
      typeof (err as { status?: unknown })?.status === 'number'
        ? ((err as { status: number }).status)
        : 500;
    console.error('Express middleware error:', err instanceof Error ? err.message : String(err));
    res.status(status).json({
      error: status === 413 ? 'Dữ liệu gửi lên vượt quá kích thước cho phép.' : 'Đã xảy ra lỗi xử lý trên máy chủ.',
    });
  }
);

process.on('unhandledRejection', (reason) => {
  console.error('Unhandled promise rejection:', reason instanceof Error ? reason.message : String(reason));
});

process.on('uncaughtException', (err) => {
  console.error('Uncaught exception:', err instanceof Error ? err.stack || err.message : String(err));
});

// ============================================================================
// Vite Dev Middleware / Static Production Assets
// ============================================================================
async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';
  const distPath = path.resolve(__dirname, 'dist');
  const distIndexPath = path.join(distPath, 'index.html');
  const useProdStatic = shouldUseDistMetadata();

  if (!useProdStatic) {
    if (isProd && !fs.existsSync(distIndexPath)) {
      console.warn('Production dist/index.html missing; falling back to Vite middleware.');
    }
    if (!process.env.DISABLE_HMR) {
      process.env.DISABLE_HMR = 'true';
    }
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false, ws: false },
      appType: 'spa',
    });
    app.get('/@vite/client', async (_req, res, next) => {
      try {
        const result = await vite.transformRequest('/@vite/client');
        if (!result?.code) {
          next();
          return;
        }
        const safeCode = result.code
          .replace(
            'transport.connect(createHMRHandler(handleMessage));',
            '/* HMR disabled in preview */ void 0;'
          )
          .replace(
            'else throw new SendBeforeConnectError("send was called before connect");',
            'else return;'
          )
          .replace(
            'else throw new SendBeforeConnectError("invoke was called before connect");',
            'else return;'
          );
        res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
        res.setHeader('Cache-Control', 'no-cache');
        res.send(safeCode);
      } catch {
        next();
      }
    });
    // Prevent stale 304 Not Modified on HTML shell, /src/* ES modules & release metadata in WebAPK/Samsung Browser
    app.use((req, res, next) => {
      const accept = String(req.headers.accept || '');
      const urlPath = req.path || '';
      const isNoStoreDevAsset =
        (req.method === 'GET' || req.method === 'HEAD') &&
        (accept.includes('text/html') ||
          urlPath === '/' ||
          urlPath.endsWith('.html') ||
          urlPath.startsWith('/src/'));
      if (isNoStoreDevAsset) {
        applyNoStoreHeaders(req, res);
        const origSetHeader = res.setHeader.bind(res);
        res.setHeader = ((name: string, value: number | string | readonly string[]) => {
          const lower = name.toLowerCase();
          if (lower === 'etag' || lower === 'last-modified') {
            return res;
          }
          if (lower === 'cache-control') {
            return origSetHeader('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0');
          }
          return origSetHeader(name, value);
        }) as typeof res.setHeader;
      }
      next();
    });
    app.use(vite.middlewares);
  } else {
    // Serve gzipped JS/CSS chunks from dist/assets cleanly to cut mobile download time by ~75%
    const distAssetsDir = path.join(distPath, 'assets');
    const GZIP_ASSET_CACHE = new Map<string, { mtimeMs: number; gzip: Buffer; contentType: string }>();
    app.get('/assets/:fileName', (req, res, next) => {
      const acceptEncoding = String(req.headers['accept-encoding'] || '');
      const fileName = path.basename(String(req.params.fileName || ''));
      if (!acceptEncoding.includes('gzip') || !/\.(?:js|css)$/i.test(fileName)) {
        next();
        return;
      }
      const fullPath = path.join(distAssetsDir, fileName);
      if (!fullPath.startsWith(distAssetsDir + path.sep) || !fs.existsSync(fullPath)) {
        next();
        return;
      }
      try {
        const stat = fs.statSync(fullPath);
        if (!stat.isFile() || stat.size < 1024 || stat.size > 8 * 1024 * 1024) {
          next();
          return;
        }
        let cached = GZIP_ASSET_CACHE.get(fileName);
        if (!cached || cached.mtimeMs !== stat.mtimeMs) {
          const raw = fs.readFileSync(fullPath);
          cached = {
            mtimeMs: stat.mtimeMs,
            gzip: zlib.gzipSync(raw, { level: 5 }),
            contentType: fileName.endsWith('.css')
              ? 'text/css; charset=utf-8'
              : 'application/javascript; charset=utf-8',
          };
          if (GZIP_ASSET_CACHE.size > 160) {
            GZIP_ASSET_CACHE.clear();
          }
          GZIP_ASSET_CACHE.set(fileName, cached);
        }
        res.setHeader('Content-Type', cached.contentType);
        res.setHeader('Content-Encoding', 'gzip');
        res.setHeader('Vary', 'Accept-Encoding');
        res.setHeader('Cache-Control', 'public, max-age=2592000, immutable');
        res.setHeader('Content-Length', String(cached.gzip.length));
        res.end(cached.gzip);
      } catch {
        next();
      }
    });
    if (fs.existsSync(SRC_ASSETS_DIR)) {
      app.use(
        '/src/assets',
        express.static(SRC_ASSETS_DIR, {
          maxAge: '7d',
          etag: true,
          lastModified: true,
        })
      );
    }
    if (fs.existsSync(PUBLIC_DIR)) {
      app.use(
        express.static(PUBLIC_DIR, {
          index: false,
          maxAge: '7d',
          etag: true,
          lastModified: true,
        })
      );
    }
    app.use(
      '/assets',
      express.static(distAssetsDir, {
        maxAge: '30d',
        immutable: true,
        etag: true,
        setHeaders: (res, filePath) => {
          if (filePath.includes(`${path.sep}backgrounds${path.sep}`)) {
            res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
          }
        },
      })
    );
    app.use((req, res, next) => {
      const p = req.path || '';
      if (
        p === '/' ||
        p.endsWith('.html') ||
        p === '/sw.js' ||
        p === '/dev-sw.js' ||
        p === '/registerSW.js' ||
        p === '/manifest.webmanifest' ||
        p === '/version.json' ||
        p === '/build-version.json' ||
        /^\/workbox-.*\.js$/.test(p)
      ) {
        applyNoStoreHeaders(req, res);
      }
      next();
    });
    app.use(
      express.static(distPath, {
        index: false,
        maxAge: '1d',
        etag: false,
        setHeaders: (res, filePath) => {
          const base = path.basename(filePath);
          if (
            filePath.endsWith('.html') ||
            base === 'sw.js' ||
            base === 'registerSW.js' ||
            base === 'manifest.webmanifest' ||
            base === 'version.json' ||
            base === 'build-version.json' ||
            /^workbox-.*\.js$/.test(base)
          ) {
            res.removeHeader('ETag');
            res.removeHeader('Last-Modified');
            res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0');
            res.setHeader('Surrogate-Control', 'no-store');
            res.setHeader('CDN-Cache-Control', 'no-store');
            res.setHeader('Pragma', 'no-cache');
            res.setHeader('Expires', '0');
          }
        },
      })
    );
    app.get('*', (req, res) => {
      const reqPath = req.path || '';
      if (
        reqPath.startsWith('/assets/') ||
        reqPath.startsWith('/src/') ||
        /\.(?:js|mjs|css|map|png|jpe?g|webp|gif|svg|ico|woff2?|ttf|json|webmanifest)$/i.test(reqPath)
      ) {
        res.status(404).type('text/plain').send('Not Found');
        return;
      }
      if (fs.existsSync(distIndexPath)) {
        applyNoStoreHeaders(req, res);
        res.sendFile(distIndexPath, { etag: false, lastModified: false });
      } else {
        res.status(503).send('Server starting up...');
      }
    });
  }

  const httpServer = app.listen(PORT, '0.0.0.0', () => {
    console.log(`Tiệm Bánh Giấc Mơ server running on http://0.0.0.0:${PORT}`);
  });

  httpServer.on('error', (err) => {
    console.error('HTTP server error:', err instanceof Error ? err.message : String(err));
    process.exit(1);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err instanceof Error ? err.stack || err.message : String(err));
  process.exit(1);
});
