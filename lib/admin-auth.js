import { createHmac, timingSafeEqual } from 'crypto';

export const ADMIN_SESSION_COOKIE = 'sheba_admin_session';
export const ADMIN_SESSION_SECONDS = 12 * 60 * 60;

function getSessionSecret() {
  // Keep deployment setup simple: the configured admin passcode is also the
  // signing key for session cookies. Changing the passcode invalidates them.
  const passcode = process.env.ADMIN_PASSCODE;
  if (!passcode) {
    throw new Error('ADMIN_PASSCODE is not configured.');
  }
  return passcode;
}

function safeEqual(left, right) {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);
  return (
    leftBuffer.length === rightBuffer.length &&
    timingSafeEqual(leftBuffer, rightBuffer)
  );
}

export function verifyAdminPasscode(passcode) {
  const configuredPasscode = process.env.ADMIN_PASSCODE;
  return (
    typeof configuredPasscode === 'string' &&
    typeof passcode === 'string' &&
    safeEqual(passcode, configuredPasscode)
  );
}

export function createAdminSessionToken() {
  const payload = Buffer.from(
    String(Date.now() + ADMIN_SESSION_SECONDS * 1000)
  ).toString('base64url');
  const signature = createHmac('sha256', getSessionSecret())
    .update(payload)
    .digest('base64url');
  return `${payload}.${signature}`;
}

export function isValidAdminSessionToken(token) {
  if (typeof token !== 'string') return false;
  const [payload, signature, extra] = token.split('.');
  if (!payload || !signature || extra) return false;

  const expectedSignature = createHmac('sha256', getSessionSecret())
    .update(payload)
    .digest('base64url');

  if (!safeEqual(signature, expectedSignature)) return false;

  const expiresAt = Number(Buffer.from(payload, 'base64url').toString('utf8'));
  return Number.isSafeInteger(expiresAt) && expiresAt > Date.now();
}

export function hasValidAdminSession(request) {
  return isValidAdminSessionToken(
    request.cookies.get(ADMIN_SESSION_COOKIE)?.value
  );
}
