const store = new Map();
const inFlight = new Map();
const generations = new Map();

export function getCached(key) {
  const entry = store.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    return null;
  }
  return entry.value;
}

export function getStaleCached(key) {
  return store.get(key)?.value ?? null;
}

export function setCached(key, value, ttlMs = 5 * 60 * 1000) {
  store.set(key, { value, expiresAt: Date.now() + ttlMs });
}

export function invalidateCachePrefix(prefix) {
  for (const key of store.keys()) {
    if (key.startsWith(prefix)) {
      store.delete(key);
      generations.set(key, (generations.get(key) || 0) + 1);
    }
  }
  for (const key of inFlight.keys()) {
    if (key.startsWith(prefix)) {
      generations.set(key, (generations.get(key) || 0) + 1);
    }
  }
}

/**
 * Returns fresh cache if valid, or stale cache immediately while triggering a
 * single background refresh. Deduplicates concurrent cold cache misses.
 */
export async function getOrRefreshCache(key, fetcher, ttlMs = 5 * 60 * 1000) {
  const fresh = getCached(key);
  if (fresh) {
    return fresh;
  }

  const refresh = () => {
    if (!inFlight.has(key)) {
      const startGen = generations.get(key) || 0;
      const promise = Promise.resolve()
        .then(fetcher)
        .then((data) => {
          if ((generations.get(key) || 0) === startGen) {
            setCached(key, data, ttlMs);
          }
          return data;
        })
        .finally(() => {
          if (inFlight.get(key) === promise) {
            inFlight.delete(key);
          }
        });
      inFlight.set(key, promise);
    }
    return inFlight.get(key);
  };

  const stale = getStaleCached(key);
  if (stale) {
    refresh().catch(() => {});
    return stale;
  }

  return refresh();
}
