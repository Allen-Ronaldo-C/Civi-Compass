type CacheMode = 'memory' | 'localStorage' | 'none';

export interface AiClientOptions {
  /** Abort if the underlying request exceeds this duration. */
  timeoutMs?: number;
  /** Max retry attempts for transient failures. */
  retries?: number;
  /** Base delay for exponential backoff. */
  retryBaseDelayMs?: number;
  /** Cache mode and TTL. */
  cache?: {
    mode: CacheMode;
    ttlMs: number;
    namespace?: string;
  };
}

type CacheEntry<T> = { v: T; e: number };

const mem = new Map<string, CacheEntry<unknown>>();

function now() {
  return Date.now();
}

function stableKey(parts: unknown[]) {
  // Small, deterministic key safe for storage; avoids heavy hashing deps.
  const raw = JSON.stringify(parts);
  const encoded = encodeURIComponent(raw);
  return encoded.length > 180 ? `${encoded.slice(0, 180)}::${raw.length}` : encoded;
}

function readLocal<T>(k: string): CacheEntry<T> | null {
  try {
    const txt = localStorage.getItem(k);
    if (!txt) return null;
    return JSON.parse(txt) as CacheEntry<T>;
  } catch {
    return null;
  }
}

function writeLocal<T>(k: string, entry: CacheEntry<T>) {
  try {
    localStorage.setItem(k, JSON.stringify(entry));
  } catch {
    // ignore storage failures
  }
}

function isTransientError(err: unknown) {
  // Heuristic: network-ish failures, rate limits, aborted timeouts.
  const msg = String((err as any)?.message ?? err ?? '');
  return (
    msg.includes('429') ||
    msg.toLowerCase().includes('rate') ||
    msg.toLowerCase().includes('timeout') ||
    msg.toLowerCase().includes('network') ||
    msg.toLowerCase().includes('failed to fetch') ||
    msg.toLowerCase().includes('abort')
  );
}

async function sleep(ms: number) {
  await new Promise((r) => setTimeout(r, ms));
}

export async function runWithResilience<T>(
  cacheKeyParts: unknown[],
  fn: (signal: AbortSignal) => Promise<T>,
  opts: AiClientOptions = {},
): Promise<{ ok: true; value: T; cached: boolean } | { ok: false; error: string }> {
  const timeoutMs = opts.timeoutMs ?? 15000;
  const retries = opts.retries ?? 2;
  const retryBaseDelayMs = opts.retryBaseDelayMs ?? 500;
  const cache = opts.cache ?? { mode: 'memory', ttlMs: 5 * 60_000, namespace: 'ai' };

  const ns = cache.namespace ?? 'ai';
  const key = `${ns}:${stableKey(cacheKeyParts)}`;

  // Cache read
  if (cache.mode !== 'none') {
    const m = mem.get(key) as CacheEntry<T> | undefined;
    if (m && m.e > now()) return { ok: true, value: m.v as T, cached: true };
    if (cache.mode === 'localStorage') {
      const entry = readLocal<T>(key);
      if (entry && entry.e > now()) {
        mem.set(key, entry as CacheEntry<unknown>);
        return { ok: true, value: entry.v, cached: true };
      }
    }
  }

  let lastErr: unknown = null;

  for (let attempt = 0; attempt <= retries; attempt++) {
    const controller = new AbortController();
    const t = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const value = await fn(controller.signal);
      clearTimeout(t);

      if (cache.mode !== 'none') {
        const entry: CacheEntry<T> = { v: value, e: now() + cache.ttlMs };
        mem.set(key, entry as CacheEntry<unknown>);
        if (cache.mode === 'localStorage') writeLocal(key, entry);
      }

      return { ok: true, value, cached: false };
    } catch (err) {
      clearTimeout(t);
      lastErr = err;

      if (attempt === retries || !isTransientError(err)) break;
      const backoff = retryBaseDelayMs * Math.pow(2, attempt);
      // jitter
      await sleep(backoff + Math.floor(Math.random() * 200));
    }
  }

  const safeMsg =
    'I couldn’t reach the AI service right now. Please try again in a moment.';

  if (import.meta.env.DEV) {
    // eslint-disable-next-line no-console
    console.warn('AI request failed:', lastErr);
  }

  return { ok: false, error: safeMsg };
}

