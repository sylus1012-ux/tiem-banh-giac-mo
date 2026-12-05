import crypto from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';

const ADMIN_SESSION_COOKIE = 'tbgm_owner_session';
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

function getConfiguredEnvPasscode(): string | null {
  const raw = process.env.ADMIN_PASSCODE;
  if (!raw) return null;
  const cleaned = stripMatchingQuotes(raw);
  if (!cleaned) return null;
  if (PLACEHOLDER_PASSCODE_PATTERNS.some((re) => re.test(cleaned))) return null;
  return cleaned;
}

function getSessionSecret(envPasscode: string): string {
  const explicit = process.env.ADMIN_SESSION_SECRET?.trim();
  if (explicit && explicit.length >= 32) return explicit;
  return crypto.createHmac('sha256', envPasscode).update('tbgm-vercel-session-v1').digest('hex');
}

function timingSafeCompareStr(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function verifySignedToken(token: string | undefined, secret: string, ownerEmail: string): boolean {
  if (!token) return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payloadB64, sig] = parts;
  if (!payloadB64 || !sig) return false;
  const expectedSig = crypto.createHmac('sha256', secret).update(payloadB64).digest('base64url');
  if (!timingSafeCompareStr(sig, expectedSig)) return false;
  try {
    const parsed = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8')) as {
      role?: unknown;
      owner?: unknown;
    };
    return (
      parsed.role === 'admin' &&
      typeof parsed.owner === 'string' &&
      timingSafeCompareStr(parsed.owner, ownerEmail)
    );
  } catch {
    return false;
  }
}

function readCookie(req: IncomingMessage, name: string): string | undefined {
  const header = req.headers.cookie;
  if (!header) return undefined;
  for (const pair of header.split(';')) {
    const eqIdx = pair.indexOf('=');
    if (eqIdx <= 0) continue;
    if (pair.slice(0, eqIdx).trim() === name) {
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

function sendJson(res: ServerResponse, status: number, body: unknown): void {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(body));
}

export default function handler(req: IncomingMessage, res: ServerResponse): void {
  const envPasscode = getConfiguredEnvPasscode();
  if (!envPasscode) {
    // No Vercel ADMIN_PASSCODE configured — keep static Google login mode active
    sendJson(res, 404, { staticOnly: true });
    return;
  }
  const ownerEmail = resolveOwnerEmail();
  const secret = getSessionSecret(envPasscode);
  const authHeader = req.headers.authorization;
  let authenticated = false;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    authenticated = verifySignedToken(authHeader.slice(7).trim(), secret, ownerEmail);
  }
  if (!authenticated) {
    authenticated = verifySignedToken(readCookie(req, ADMIN_SESSION_COOKIE), secret, ownerEmail);
  }
  sendJson(res, 200, {
    authenticated,
    needsFirstRunClaim: false,
    envConfigured: true,
  });
}
