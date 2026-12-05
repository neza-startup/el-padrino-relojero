/* global process */
import { createHash, timingSafeEqual } from 'node:crypto';

export const ADMIN_API_KEY_HEADER = 'x-admin-api-key';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

const hashSecret = (value) => createHash('sha256').update(value, 'utf8').digest();

const secretsMatch = (provided, expected) => timingSafeEqual(hashSecret(provided), hashSecret(expected));

export const requireAdminApiKey = (req, res, next) => {
  const expected = process.env.ADMIN_API_KEY;

  if (typeof expected !== 'string' || expected.trim() === '') {
    return res.status(503).json({ error: 'ADMIN_API_KEY is not configured' });
  }

  const provided = req.get(ADMIN_API_KEY_HEADER);

  if (typeof provided !== 'string' || provided.length === 0 || !secretsMatch(provided, expected)) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  return next();
};

export const requireAdminApiKeyForWrites = (req, res, next) => {
  if (SAFE_METHODS.has(req.method)) {
    return next();
  }

  return requireAdminApiKey(req, res, next);
};
