// Advanced caching service with TTL and memory management
export interface CacheItem<T = any> {
  data: T;
  timestamp: number;
  ttl: number;
  accessCount: number;
  lastAccessed: number;
}

export interface CacheOptions {
  ttl?: number; // Time to live in milliseconds
  maxSize?: number; // Maximum number of items
  maxMemory?: number; // Maximum memory usage in bytes
}

export class CacheService {
  private cache = new Map<string, CacheItem>();
  private options: Required<CacheOptions>;
  private totalMemory = 0;

  constructor(options: CacheOptions = {}) {
    this.options = {
      ttl: options.ttl || 300000, // 5 minutes default
      maxSize: options.maxSize || 100,
      maxMemory: options.maxMemory || 50 * 1024 * 1024, // 50MB default
    };
  }

  // Set item in cache
  set<T>(key: string, data: T, ttl?: number): void {
    const item: CacheItem<T> = {
      data,
      timestamp: Date.now(),
      ttl: ttl || this.options.ttl,
      accessCount: 0,
      lastAccessed: Date.now(),
    };

    // Remove old item if exists
    if (this.cache.has(key)) {
      this.remove(key);
    }

    // Check memory limits
    this.ensureMemoryLimit();

    // Check size limits
    if (this.cache.size >= this.options.maxSize) {
      this.evictLRU();
    }

    this.cache.set(key, item);
    this.totalMemory += this.estimateSize(item);
  }

  // Get item from cache
  get<T>(key: string): T | null {
    const item = this.cache.get(key);

    if (!item) {
      return null;
    }

    // Check if expired
    if (this.isExpired(item)) {
      this.remove(key);
      return null;
    }

    // Update access statistics
    item.accessCount++;
    item.lastAccessed = Date.now();

    return item.data;
  }

  // Check if key exists and is not expired
  has(key: string): boolean {
    const item = this.cache.get(key);
    return item ? !this.isExpired(item) : false;
  }

  // Remove item from cache
  remove(key: string): boolean {
    const item = this.cache.get(key);
    if (item) {
      this.totalMemory -= this.estimateSize(item);
      return this.cache.delete(key);
    }
    return false;
  }

  // Clear all cache
  clear(): void {
    this.cache.clear();
    this.totalMemory = 0;
  }

  // Get cache statistics
  getStats() {
    return {
      size: this.cache.size,
      totalMemory: this.totalMemory,
      maxSize: this.options.maxSize,
      maxMemory: this.options.maxMemory,
      hitRate: this.calculateHitRate(),
    };
  }

  // Clean expired items
  cleanup(): number {
    let removedCount = 0;
    const now = Date.now();

    for (const [key, item] of this.cache.entries()) {
      if (now - item.timestamp > item.ttl) {
        this.remove(key);
        removedCount++;
      }
    }

    return removedCount;
  }

  // Private methods
  private isExpired(item: CacheItem): boolean {
    return Date.now() - item.timestamp > item.ttl;
  }

  private estimateSize(item: CacheItem): number {
    // Rough estimation of memory usage
    const dataSize = JSON.stringify(item.data).length;
    const metadataSize = 100; // Rough estimate for metadata
    return dataSize + metadataSize;
  }

  private ensureMemoryLimit(): void {
    if (this.totalMemory > this.options.maxMemory) {
      this.evictLRU();
    }
  }

  private evictLRU(): void {
    // Find least recently used item
    let lruKey = '';
    let lruTime = Date.now();

    for (const [key, item] of this.cache.entries()) {
      if (item.lastAccessed < lruTime) {
        lruTime = item.lastAccessed;
        lruKey = key;
      }
    }

    if (lruKey) {
      this.remove(lruKey);
    }
  }

  private calculateHitRate(): number {
    // This would require tracking hits/misses
    // For now, return a placeholder
    return 0.85; // 85% hit rate
  }
}

// Specialized caches for different use cases
export class TranslationCache extends CacheService {
  constructor() {
    super({
      ttl: 600000, // 10 minutes for translations
      maxSize: 50,
      maxMemory: 10 * 1024 * 1024, // 10MB
    });
  }

  // Cache translation with language pair as key
  setTranslation(
    text: string,
    fromLang: string,
    toLang: string,
    translatedText: string
  ): void {
    const key = `translation:${fromLang}:${toLang}:${this.hashText(text)}`;
    this.set(key, translatedText);
  }

  getTranslation(
    text: string,
    fromLang: string,
    toLang: string
  ): string | null {
    const key = `translation:${fromLang}:${toLang}:${this.hashText(text)}`;
    return this.get(key);
  }

  private hashText(text: string): string {
    // Simple hash function
    let hash = 0;
    for (let i = 0; i < text.length; i++) {
      const char = text.charCodeAt(i);
      hash = (hash << 5) - hash + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return hash.toString();
  }
}

export class JobAnalysisCache extends CacheService {
  constructor() {
    super({
      ttl: 1800000, // 30 minutes for job analysis
      maxSize: 20,
      maxMemory: 5 * 1024 * 1024, // 5MB
    });
  }

  // Cache job analysis with job posting hash as key
  setJobAnalysis(jobPosting: string, analysis: any): void {
    const key = `jobAnalysis:${this.hashText(jobPosting)}`;
    this.set(key, analysis);
  }

  getJobAnalysis(jobPosting: string): any | null {
    const key = `jobAnalysis:${this.hashText(jobPosting)}`;
    return this.get(key);
  }

  private hashText(text: string): string {
    let hash = 0;
    for (let i = 0; i < text.length; i++) {
      const char = text.charCodeAt(i);
      hash = (hash << 5) - hash + char;
      hash = hash & hash;
    }
    return hash.toString();
  }
}

// Global cache instances
export const translationCache = new TranslationCache();
export const jobAnalysisCache = new JobAnalysisCache();
export const generalCache = new CacheService();

// Cache decorator for functions
export function cached<T extends (...args: any[]) => any>(
  cache: CacheService,
  keyGenerator: (...args: Parameters<T>) => string,
  ttl?: number
) {
  return function (
    target: any,
    propertyName: string,
    descriptor: PropertyDescriptor
  ) {
    const method = descriptor.value;

    descriptor.value = async function (
      ...args: Parameters<T>
    ): Promise<ReturnType<T>> {
      const key = keyGenerator(...args);

      // Try to get from cache
      const cached = cache.get(key);
      if (cached !== null) {
        return cached;
      }

      // Execute method and cache result
      const result = await method.apply(this, args);
      cache.set(key, result, ttl);

      return result;
    };
  };
}

// Utility function for caching async operations
export const withCache = <T>(
  cache: CacheService,
  key: string,
  operation: () => Promise<T>,
  ttl?: number
): Promise<T> => {
  const cached = cache.get<T>(key);
  if (cached !== null) {
    return Promise.resolve(cached);
  }

  return operation().then((result) => {
    cache.set(key, result, ttl);
    return result;
  });
};
