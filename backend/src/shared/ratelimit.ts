// RATE LIMIT (simple, in memory): good enough for one server.
// LIMIT: resets on restart and is not shared between servers. Phase 3 (safety) moves this to Redis.
const buckets = new Map<string, number[]>();
export function allow(key: string, max: number, windowMs: number): boolean {
  const now = Date.now();
  const hits = (buckets.get(key) || []).filter((t) => now - t < windowMs);
  if (hits.length >= max) { buckets.set(key, hits); return false; }
  hits.push(now);
  buckets.set(key, hits);
  return true;
}
