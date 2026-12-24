type Bucket = {
  tokens: number;
  updatedAt: number;
};

const buckets = new Map<string, Bucket>();
const CLEANUP_INTERVAL_MS = 10 * 60 * 1000;
const IDLE_EVICTION_MS = 60 * 60 * 1000;

const cleanupTimer = setInterval(() => {
  const now = Date.now();
  for (const [key, bucket] of buckets) {
    if (now - bucket.updatedAt > IDLE_EVICTION_MS) buckets.delete(key);
  }
}, CLEANUP_INTERVAL_MS);

cleanupTimer.unref?.();

export type RateLimitConfig = {
  burst: number;
  refillPerMinute: number;
  windowMs: number;
};

export const CLIENT_LIMIT: RateLimitConfig = {
  burst: 30,
  refillPerMinute: 6,
  windowMs: 60_000,
};

export const IP_LIMIT: RateLimitConfig = {
  burst: 200,
  refillPerMinute: 40,
  windowMs: 60_000,
};

const MIN_RETRY_MS = 1000;

export function consume(key: string, config: RateLimitConfig): number {
  const now = Date.now();
  const refillRate = config.refillPerMinute / (config.windowMs / 60_000);
  const maxTokens = config.burst;

  const existing = buckets.get(key);
  const bucket: Bucket = existing ?? { tokens: maxTokens, updatedAt: now };

  if (existing) {
    const elapsed = now - existing.updatedAt;
    bucket.tokens = Math.min(maxTokens, existing.tokens + elapsed * refillRate);
    bucket.updatedAt = now;
  }

  if (bucket.tokens >= 1) {
    bucket.tokens -= 1;
    buckets.set(key, bucket);
    return 0;
  }

  buckets.set(key, bucket);
  const deficit = 1 - bucket.tokens;
  return Math.max(MIN_RETRY_MS, Math.ceil(deficit / refillRate));
}

export function resetBuckets() {
  buckets.clear();
}
