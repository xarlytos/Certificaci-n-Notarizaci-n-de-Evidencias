import { useState, useEffect, useCallback, useRef } from 'react';

interface CacheEntry<T> {
  data: T;
  timestamp: number;
  expiry: number;
}

interface CacheOptions {
  ttl?: number; // Time to live in milliseconds
  maxSize?: number;
  persistToStorage?: boolean;
  storageKey?: string;
}

export function useCache<T>(options: CacheOptions = {}) {
  const {
    ttl = 5 * 60 * 1000, // 5 minutes default
    maxSize = 100,
    persistToStorage = false,
    storageKey = 'app-cache'
  } = options;

  const cache = useRef<Map<string, CacheEntry<T>>>(new Map());
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    if (persistToStorage && typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem(storageKey);
        if (stored) {
          const parsedCache = JSON.parse(stored);
          const now = Date.now();
          
          Object.entries(parsedCache).forEach(([key, entry]) => {
            const cacheEntry = entry as CacheEntry<T>;
            if (cacheEntry.expiry > now) {
              cache.current.set(key, cacheEntry);
            }
          });
        }
      } catch (error) {
        console.warn('Failed to load cache from storage:', error);
      }
    }
    setIsInitialized(true);
  }, [persistToStorage, storageKey]);

  const persistCache = useCallback(() => {
    if (persistToStorage && typeof window !== 'undefined') {
      try {
        const cacheObject: Record<string, CacheEntry<T>> = {};
        cache.current.forEach((value, key) => {
          cacheObject[key] = value;
        });
        localStorage.setItem(storageKey, JSON.stringify(cacheObject));
      } catch (error) {
        console.warn('Failed to persist cache to storage:', error);
      }
    }
  }, [persistToStorage, storageKey]);

  const cleanup = useCallback(() => {
    const now = Date.now();
    const entriesToDelete: string[] = [];
    
    cache.current.forEach((entry, key) => {
      if (entry.expiry <= now) {
        entriesToDelete.push(key);
      }
    });

    entriesToDelete.forEach(key => {
      cache.current.delete(key);
    });

    if (cache.current.size > maxSize) {
      const sortedEntries = Array.from(cache.current.entries())
        .sort((a, b) => a[1].timestamp - b[1].timestamp);
      
      const entriesToRemove = sortedEntries.slice(0, cache.current.size - maxSize);
      entriesToRemove.forEach(([key]) => {
        cache.current.delete(key);
      });
    }

    if (entriesToDelete.length > 0 || cache.current.size !== sortedEntries?.length) {
      persistCache();
    }
  }, [maxSize, persistCache]);

  useEffect(() => {
    const interval = setInterval(cleanup, 60000); // Cleanup every minute
    return () => clearInterval(interval);
  }, [cleanup]);

  const set = useCallback((key: string, data: T, customTtl?: number) => {
    const now = Date.now();
    const entry: CacheEntry<T> = {
      data,
      timestamp: now,
      expiry: now + (customTtl || ttl),
    };

    cache.current.set(key, entry);
    cleanup();
    persistCache();
  }, [ttl, cleanup, persistCache]);

  const get = useCallback((key: string): T | null => {
    const entry = cache.current.get(key);
    
    if (!entry) {
      return null;
    }

    if (entry.expiry <= Date.now()) {
      cache.current.delete(key);
      persistCache();
      return null;
    }

    return entry.data;
  }, [persistCache]);

  const has = useCallback((key: string): boolean => {
    const entry = cache.current.get(key);
    
    if (!entry) {
      return false;
    }

    if (entry.expiry <= Date.now()) {
      cache.current.delete(key);
      persistCache();
      return false;
    }

    return true;
  }, [persistCache]);

  const remove = useCallback((key: string): boolean => {
    const existed = cache.current.delete(key);
    if (existed) {
      persistCache();
    }
    return existed;
  }, [persistCache]);

  const clear = useCallback(() => {
    cache.current.clear();
    if (persistToStorage && typeof window !== 'undefined') {
      localStorage.removeItem(storageKey);
    }
  }, [persistToStorage, storageKey]);

  const size = cache.current.size;

  const getStats = useCallback(() => {
    const now = Date.now();
    let expired = 0;
    let valid = 0;

    cache.current.forEach(entry => {
      if (entry.expiry <= now) {
        expired++;
      } else {
        valid++;
      }
    });

    return {
      total: cache.current.size,
      valid,
      expired,
      maxSize,
    };
  }, [maxSize]);

  return {
    set,
    get,
    has,
    remove,
    clear,
    size,
    getStats,
    isInitialized,
  };
}

export function useCachedData<T, Args extends any[]>(
  key: string,
  fetcher: (...args: Args) => Promise<T>,
  options: CacheOptions & {
    staleWhileRevalidate?: boolean;
    optimisticUpdate?: boolean;
  } = {}
) {
  const { staleWhileRevalidate = true, optimisticUpdate = false, ...cacheOptions } = options;
  const cache = useCache<T>(cacheOptions);
  
  const [data, setData] = useState<T | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isValidating, setIsValidating] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const fetchData = useCallback(async (...args: Args): Promise<T> => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await fetcher(...args);
      cache.set(key, result);
      setData(result);
      return result;
    } catch (err) {
      const error = err instanceof Error ? err : new Error(String(err));
      setError(error);
      throw error;
    } finally {
      setIsLoading(false);
      setIsValidating(false);
    }
  }, [fetcher, key, cache]);

  const revalidate = useCallback(async (...args: Args) => {
    if (staleWhileRevalidate && data) {
      setIsValidating(true);
    }
    return fetchData(...args);
  }, [fetchData, staleWhileRevalidate, data]);

  const mutate = useCallback((newData: T, shouldRevalidate = true) => {
    if (optimisticUpdate) {
      setData(newData);
      cache.set(key, newData);
    }
    
    if (shouldRevalidate) {
      // Note: This would need args to be passed in a real implementation
      // For now, we just update the cache
      cache.set(key, newData);
      setData(newData);
    }
  }, [key, cache, optimisticUpdate]);

  useEffect(() => {
    if (cache.isInitialized) {
      const cachedData = cache.get(key);
      if (cachedData) {
        setData(cachedData);
      }
    }
  }, [cache.isInitialized, key, cache]);

  return {
    data,
    isLoading,
    isValidating,
    error,
    fetchData,
    revalidate,
    mutate,
  };
}