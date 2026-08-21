/**
 * In-memory sliding window rate limiter.
 * Suitable for serverless / Next.js edge and node environments to prevent brute-force attacks.
 */

interface RateLimitRecord {
  timestamps: number[];
}

const rateLimitStore = new Map<string, RateLimitRecord>();

// Cleanup stale entries every 5 minutes
const cleanupTimer = setInterval(() => {
  const now = Date.now();
  for (const [key, record] of rateLimitStore.entries()) {
    record.timestamps = record.timestamps.filter((ts) => now - ts < 60_000);
    if (record.timestamps.length === 0) {
      rateLimitStore.delete(key);
    }
  }
}, 5 * 60_000);

if (typeof cleanupTimer.unref === "function") {
  cleanupTimer.unref();
}

export interface RateLimitOptions {
  /**
   * Maximum allowed requests in the window. Default: 10
   */
  limit?: number;
  /**
   * Time window in milliseconds. Default: 60,000ms (1 minute)
   */
  windowMs?: number;
}

/**
 * Check if an identifier (IP address, token, etc.) has exceeded rate limit.
 *
 * @param identifier - Key to rate limit by (e.g. client IP)
 * @param options - Rate limit configurations
 * @returns { success: boolean, remaining: number, resetInMs: number }
 */
export function checkRateLimit(
  identifier: string,
  options: RateLimitOptions = {}
): {
  success: boolean;
  remaining: number;
  resetInMs: number;
} {
  const limit = options.limit ?? 10;
  const windowMs = options.windowMs ?? 60_000;
  const now = Date.now();

  let record = rateLimitStore.get(identifier);
  if (!record) {
    record = { timestamps: [] };
    rateLimitStore.set(identifier, record);
  }

  // Filter timestamps within the current sliding window
  record.timestamps = record.timestamps.filter((ts) => now - ts < windowMs);

  if (record.timestamps.length >= limit) {
    const oldestTimestamp = record.timestamps[0];
    const resetInMs = Math.max(0, windowMs - (now - oldestTimestamp));
    return {
      success: false,
      remaining: 0,
      resetInMs,
    };
  }

  record.timestamps.push(now);
  return {
    success: true,
    remaining: limit - record.timestamps.length,
    resetInMs: windowMs,
  };
}
