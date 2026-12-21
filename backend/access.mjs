import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';

export const ACCESS_COOKIE = 'replist_download_access';
export const ACCESS_LIFETIME_SECONDS = 10 * 60;

function getSecret() {
  const secret = process.env.ACCESS_TOKEN_SECRET || '';
  if (Buffer.byteLength(secret, 'utf8') < 32) {
    throw new Error('ACCESS_TOKEN_SECRET must contain at least 32 bytes.');
  }
  return secret;
}

export function assertAccessConfigured() {
  getSecret();
}

function sign(payload) {
  return createHmac('sha256', getSecret()).update(payload).digest('base64url');
}

function cookieAttributes(maxAge) {
  const secure = process.env.VERCEL_ENV === 'production'
    || process.env.VERCEL_ENV === 'preview'
    || (!process.env.VERCEL && process.env.NODE_ENV === 'production');
  return `Path=/api/download; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${secure ? '; Secure' : ''}`;
}

export function issueAccessCookie() {
  const payload = Buffer.from(JSON.stringify({
    expiresAt: Math.floor(Date.now() / 1000) + ACCESS_LIFETIME_SECONDS,
    nonce: randomBytes(16).toString('hex')
  })).toString('base64url');
  return `${ACCESS_COOKIE}=${payload}.${sign(payload)}; ${cookieAttributes(ACCESS_LIFETIME_SECONDS)}`;
}

export function clearAccessCookie() {
  return `${ACCESS_COOKIE}=; ${cookieAttributes(0)}`;
}

export function hasValidAccess(request) {
  const cookieHeader = request.headers.get('cookie') || '';
  const cookie = cookieHeader.split(';').map((part) => part.trim())
    .find((part) => part.startsWith(`${ACCESS_COOKIE}=`));
  if (!cookie) return false;

  const token = cookie.slice(ACCESS_COOKIE.length + 1);
  const separator = token.lastIndexOf('.');
  if (separator <= 0) return false;

  const payload = token.slice(0, separator);
  const supplied = Buffer.from(token.slice(separator + 1));
  const expected = Buffer.from(sign(payload));
  if (supplied.length !== expected.length || !timingSafeEqual(supplied, expected)) return false;

  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    const now = Math.floor(Date.now() / 1000);
    return Number.isSafeInteger(data.expiresAt)
      && data.expiresAt > now
      && data.expiresAt <= now + ACCESS_LIFETIME_SECONDS;
  } catch {
    return false;
  }
}
