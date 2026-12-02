/**
 * TrueNest In-Memory Query & Route Preload Cache
 *
 * Provides:
 * 1. Zero-dependency stale-while-revalidate data cache (getCachedOrFetch).
 * 2. In-flight request deduplication so concurrent requests share one promise.
 * 3. Cache prefix invalidation on mutations (liking, saving, messaging, etc.).
 * 4. Micro-task route chunk prefetching for instant page navigation (<100ms).
 */

interface CacheEntry<T> {
  data: T;
  timestamp: number;
}

const cacheMap = new Map<string, CacheEntry<unknown>>();
const inFlightMap = new Map<string, Promise<unknown>>();

/**
 * Retrieves data from memory cache.
 * If fresh, returns immediately.
 * If stale, returns cached data immediately while refreshing in background (SWR).
 * If missing, fetches with in-flight deduplication.
 */
export async function getCachedOrFetch<T>(
  key: string,
  fetcher: () => Promise<T>,
  ttlMs = 30000
): Promise<T> {
  const existing = cacheMap.get(key) as CacheEntry<T> | undefined;
  const now = Date.now();

  if (existing) {
    const isFresh = now - existing.timestamp < ttlMs;
    if (isFresh) {
      return existing.data;
    }

    // Stale-While-Revalidate: Return stale data immediately, refresh silently in background
    if (!inFlightMap.has(key)) {
      const backgroundPromise = fetcher()
        .then(freshData => {
          cacheMap.set(key, { data: freshData, timestamp: Date.now() });
          return freshData;
        })
        .catch(err => {
          // Keep stale data on background error
          console.warn(`[queryCache] Background refresh failed for ${key}:`, err);
          return existing.data;
        })
        .finally(() => {
          inFlightMap.delete(key);
        });

      inFlightMap.set(key, backgroundPromise);
    }

    return existing.data;
  }

  // No cache entry: deduplicate concurrent requests
  if (inFlightMap.has(key)) {
    return inFlightMap.get(key) as Promise<T>;
  }

  const promise = fetcher()
    .then(data => {
      cacheMap.set(key, { data, timestamp: Date.now() });
      return data;
    })
    .finally(() => {
      inFlightMap.delete(key);
    });

  inFlightMap.set(key, promise);
  return promise;
}

/**
 * Invalidates cache entries matching a prefix, or all entries if no prefix given.
 */
export function invalidateCache(prefix?: string): void {
  if (!prefix) {
    cacheMap.clear();
    return;
  }

  for (const key of cacheMap.keys()) {
    if (key.startsWith(prefix)) {
      cacheMap.delete(key);
    }
  }
}

/**
 * Manually updates or primes a cache entry.
 */
export function setCacheItem<T>(key: string, data: T): void {
  cacheMap.set(key, { data, timestamp: Date.now() });
}

/**
 * Synchronous lookup of cached item if present.
 */
export function getCacheItem<T>(key: string): T | undefined {
  const entry = cacheMap.get(key);
  return entry ? (entry.data as T) : undefined;
}

/**
 * Route Chunk Preloader
 * Dynamically loads route JS chunks on hover/touch so by the time the user clicks,
 * the chunk is already cached in browser memory, avoiding lazy loading delays.
 */
const preloadedRoutes = new Set<string>();

const routeChunkLoaders: Record<string, () => Promise<unknown>> = {
  '/discover': () => import('../pages/DiscoverPage'),
  '/explore': () => import('../pages/ExplorePage'),
  '/matches': () => import('../pages/MatchesPage'),
  '/messages': () => import('../pages/MessagesPage'),
  '/my-profile': () => import('../pages/MyProfilePage'),
  '/profile': () => import('../pages/ProfilePage'),
  '/settings': () => import('../pages/SettingsPage'),
  '/onboarding': () => import('../pages/OnboardingPage'),
  '/login': () => import('../pages/LoginPage'),
  '/signup': () => import('../pages/SignupPage'),
};

export function preloadRoute(path: string): void {
  const base = path.split('?')[0].split('#')[0];
  if (preloadedRoutes.has(base)) return;

  const loader = routeChunkLoaders[base];
  if (loader) {
    preloadedRoutes.add(base);
    // Request idle callback or microtask to avoid competing with main thread
    if (typeof window !== 'undefined') {
      const runner = window.requestIdleCallback || ((cb: () => void) => setTimeout(cb, 1));
      runner(() => {
        loader().catch(() => {
          preloadedRoutes.delete(base);
        });
      });
    }
  }
}
