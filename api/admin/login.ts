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

async function readJsonBody(req: IncomingMessage & { body?: unknown }): Promise<Record<string, unknown>> {
  if (req.body && typeof req.body === 'object' && !Array.isArray(req.body)) {
    return req.body as Record<string, unknown>;
  }
  if (typeof req.body === 'string') {
    try {
      const parsed = JSON.parse(req.body) as unknown;
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
        ? (parsed as Record<string, unknown>)
        : {};
    } catch {
      return {};
    }
  }
  const chunks: Buffer[] = [];
  let total = 0;
  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk));
    total += buf.length;
    if (total > 65536) return {};
    chunks.push(buf);
  }
  try {
    const raw = Buffer.concat(chunks).toString('utf8');
    const parsed = raw ? (JSON.parse(raw) as unknown) : {};
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
      ? (parsed as Record<string, unknown>)
      : {};
  } catch {
    return {};
  }
}

function sendJson(res: ServerResponse, status: number, body: unknown): void {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(body));
}

export default async function handler(
  req: IncomingMessage & { body?: unknown },
  res: ServerResponse
): Promise<void> {
  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }
  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Method not allowed.' });
    return;
  }

  const envPasscode = getConfiguredEnvPasscode()?.normalize('NFC') || null;
  if (!envPasscode) {
    sendJson(res, 400, {
      error:
        'Trên Vercel chưa cấu hình biến ADMIN_PASSCODE. Anh vào Vercel → Project Settings → Environment Variables thêm ADMIN_PASSCODE (mật khẩu Chủ Tiệm) rồi Redeploy để mở khóa nhé!',
    });
    return;
  }

  const body = await readJsonBody(req);
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const passcode = typeof body.passcode === 'string' ? body.passcode.trim().normalize('NFC') : '';
  if (!email || !passcode) {
    sendJson(res, 400, { error: 'Vui lòng nhập đầy đủ Email và mật khẩu Chủ Tiệm.' });
    return;
  }

  const ownerEmail = resolveOwnerEmail();
  if (!timingSafeCompareStr(email, ownerEmail)) {
    sendJson(res, 401, { error: 'Email không khớp tài khoản Chủ Tiệm đã khóa vĩnh viễn.' });
    return;
  }

  const rawEnvPasscode = (process.env.ADMIN_PASSCODE?.trim() || '').normalize('NFC');
  const passOk =
    timingSafeCompareStr(passcode, envPasscode) ||
    (rawEnvPasscode !== envPasscode && timingSafeCompareStr(passcode, rawEnvPasscode));

  if (!passOk) {
    sendJson(res, 401, {
      error: 'Email đã đúng, nhưng mật khẩu chưa khớp với ADMIN_PASSCODE đang lưu trên máy chủ.',
    });
    return;
  }

  const secret = getSessionSecret(envPasscode);
  const payload = {
    role: 'admin',
    owner: ownerEmail,
    iat: Date.now(),
    jti: crypto.randomBytes(12).toString('hex'),
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(payloadB64).digest('base64url');
  const token = `${payloadB64}.${sig}`;

  const fwdProto = String(req.headers['x-forwarded-proto'] || '')
    .split(',')[0]
    .trim()
    .toLowerCase();
  const isHttps = fwdProto === 'https' || Boolean(process.env.VERCEL);
  const maxAgeSec = 60 * 60 * 24 * 365 * 10;
  const attrs = isHttps
    ? `Path=/; Max-Age=${maxAgeSec}; HttpOnly; Secure; SameSite=None; Partitioned`
    : `Path=/; Max-Age=${maxAgeSec}; HttpOnly; SameSite=Lax`;
  res.setHeader('Set-Cookie', `${ADMIN_SESSION_COOKIE}=${encodeURIComponent(token)}; ${attrs}`);

  sendJson(res, 200, {
    authenticated: true,
    token,
    message: 'Chào mừng Chủ Tiệm quay trở lại — Quyền quản lý đã khóa cố định vĩnh viễn!',
  });
}
