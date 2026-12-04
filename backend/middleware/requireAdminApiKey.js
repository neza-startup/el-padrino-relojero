/* global process */
import { createHash, timingSafeEqual } from 'node:crypto';

const hashSecret = (value) => createHash('sha256').update(value, 'utf8').digest();

const secretsMatch = (provided, expected) => timingSafeEqual(hashSecret(provided), hashSecret(expected));

export const requireAdminApiKey = (req, res, next) => {
  const expected = process.env.ADMIN_API_KEY;

  if (typeof expected !== 'string' || expected.trim() === '') {
    return res.status(503).json({ error: 'ADMIN_API_KEY is not configured' });
  }

  const provided = req.get('x-admin-api-key');

  if (typeof provided !== 'string' || provided.length === 0 || !secretsMatch(provided, expected)) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  return next();
};
