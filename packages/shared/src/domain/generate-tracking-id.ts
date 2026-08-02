import * as crypto from 'crypto';

export const generateTrackingId = () => {
  return crypto.randomBytes(16).toString('hex');
};
