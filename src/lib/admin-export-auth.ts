import { createHmac, timingSafeEqual } from "node:crypto";

export const ADMIN_EXPORT_COOKIE_NAME = "admin_export_auth";

const TOKEN_SEPARATOR = ".";

function createSignature(expiresAt: string, secret: string) {
  return createHmac("sha256", secret).update(expiresAt).digest("hex");
}

function parseTokenParts(token: string) {
  const parts = token.split(TOKEN_SEPARATOR);
  if (parts.length !== 2) {
    return null;
  }

  const [expiresAt, signature] = parts;
  if (!expiresAt || !signature) {
    return null;
  }

  return { expiresAt, signature };
}

export function createAdminExportToken(secret: string, ttlSeconds: number) {
  const expiresAt = String(Date.now() + ttlSeconds * 1000);
  const signature = createSignature(expiresAt, secret);
  return `${expiresAt}${TOKEN_SEPARATOR}${signature}`;
}

export function verifyAdminExportToken(token: string, secret: string) {
  const parsed = parseTokenParts(token);
  if (!parsed) {
    return false;
  }

  const { expiresAt, signature } = parsed;

  const expiresAtNumber = Number(expiresAt);
  if (!Number.isFinite(expiresAtNumber) || expiresAtNumber <= Date.now()) {
    return false;
  }

  const expectedSignature = createSignature(expiresAt, secret);

  const signatureBuffer = Buffer.from(signature, "utf8");
  const expectedBuffer = Buffer.from(expectedSignature, "utf8");

  if (signatureBuffer.length !== expectedBuffer.length) {
    return false;
  }

  return timingSafeEqual(signatureBuffer, expectedBuffer);
}

export function getAdminExportTokenExpiresAt(token: string) {
  const parsed = parseTokenParts(token);
  if (!parsed) {
    return null;
  }

  const expiresAtNumber = Number(parsed.expiresAt);
  if (!Number.isFinite(expiresAtNumber)) {
    return null;
  }

  return expiresAtNumber;
}
