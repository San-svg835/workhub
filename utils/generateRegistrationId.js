import crypto from 'crypto';

export function generateRegistrationId() {
  return `WH-${new Date().getFullYear()}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
}
