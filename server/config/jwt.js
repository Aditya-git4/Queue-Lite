import crypto from 'crypto';

// Uses JWT_SECRET from environment variables when provided.
// Falls back to an ephemeral in-memory key for local development so secrets are never hardcoded.
const fallbackSecret = crypto.randomBytes(32).toString('hex');

export function getJwtSecret() {
  if (process.env.JWT_SECRET && process.env.JWT_SECRET.trim().length > 0) {
    return process.env.JWT_SECRET.trim();
  }
  return fallbackSecret;
}
