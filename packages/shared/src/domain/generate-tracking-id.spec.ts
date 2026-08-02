import { generateTrackingId } from './generate-tracking-id';

describe('generateTrackingId', () => {
  it('returns a 32-char lowercase hex string', () => {
    const id = generateTrackingId();
    expect(id).toMatch(/^[0-9a-f]{32}$/);
  });

  it('returns unique values across calls', () => {
    const ids = new Set(Array.from({ length: 20 }, () => generateTrackingId()));
    expect(ids.size).toBe(20);
  });
});
