// Rate limiting service for API calls
export interface RateLimitConfig {
  maxRequests: number;
  windowMs: number;
  keyGenerator?: (identifier: string) => string;
}

export interface RateLimitInfo {
  remaining: number;
  resetTime: number;
  isLimited: boolean;
}

export class RateLimiter {
  private requests = new Map<string, number[]>();
  private config: Required<RateLimitConfig>;

  constructor(config: RateLimitConfig) {
    this.config = {
      maxRequests: config.maxRequests,
      windowMs: config.windowMs,
      keyGenerator: config.keyGenerator || ((key: string) => key),
    };
  }

  // Check if request is allowed
  isAllowed(identifier: string): RateLimitInfo {
    const key = this.config.keyGenerator(identifier);
    const now = Date.now();
    const windowStart = now - this.config.windowMs;

    // Get existing requests for this identifier
    const requests = this.requests.get(key) || [];

    // Filter requests within the current window
    const validRequests = requests.filter(
      (timestamp) => timestamp > windowStart
    );

    // Update requests for this identifier
    this.requests.set(key, validRequests);

    const remaining = Math.max(
      0,
      this.config.maxRequests - validRequests.length
    );
    const resetTime = now + this.config.windowMs;
    const isLimited = remaining === 0;

    return {
      remaining,
      resetTime,
      isLimited,
    };
  }

  // Record a request
  recordRequest(identifier: string): RateLimitInfo {
    const key = this.config.keyGenerator(identifier);
    const now = Date.now();

    // Get existing requests
    const requests = this.requests.get(key) || [];
    requests.push(now);

    // Update requests
    this.requests.set(key, requests);

    return this.isAllowed(identifier);
  }

  // Get rate limit info without recording request
  getInfo(identifier: string): RateLimitInfo {
    return this.isAllowed(identifier);
  }

  // Reset rate limit for an identifier
  reset(identifier: string): void {
    const key = this.config.keyGenerator(identifier);
    this.requests.delete(key);
  }

  // Clean up old entries
  cleanup(): number {
    const now = Date.now();
    let removedCount = 0;

    for (const [key, requests] of this.requests.entries()) {
      const validRequests = requests.filter(
        (timestamp) => now - timestamp < this.config.windowMs
      );

      if (validRequests.length === 0) {
        this.requests.delete(key);
        removedCount++;
      } else {
        this.requests.set(key, validRequests);
      }
    }

    return removedCount;
  }

  // Get statistics
  getStats() {
    return {
      totalIdentifiers: this.requests.size,
      config: this.config,
    };
  }
}

// Specialized rate limiters for different services
export class APIRateLimiter extends RateLimiter {
  constructor() {
    super({
      maxRequests: 100, // 100 requests per window
      windowMs: 60000, // 1 minute window
      keyGenerator: (identifier: string) => `api:${identifier}`,
    });
  }
}

export class TranslationRateLimiter extends RateLimiter {
  constructor() {
    super({
      maxRequests: 50, // 50 translation requests per window
      windowMs: 60000, // 1 minute window
      keyGenerator: (identifier: string) => `translation:${identifier}`,
    });
  }
}

export class AIRateLimiter extends RateLimiter {
  constructor() {
    super({
      maxRequests: 20, // 20 AI requests per window
      windowMs: 60000, // 1 minute window
      keyGenerator: (identifier: string) => `ai:${identifier}`,
    });
  }
}

// Global rate limiter instances
export const apiRateLimiter = new APIRateLimiter();
export const translationRateLimiter = new TranslationRateLimiter();
export const aiRateLimiter = new AIRateLimiter();

// Rate limiting decorator for functions
export function rateLimited(
  limiter: RateLimiter,
  identifierExtractor: (...args: any[]) => string
) {
  return function (
    target: any,
    propertyName: string,
    descriptor: PropertyDescriptor
  ) {
    const method = descriptor.value;

    descriptor.value = async function (...args: any[]) {
      const identifier = identifierExtractor(...args);
      const rateLimitInfo = limiter.getInfo(identifier);

      if (rateLimitInfo.isLimited) {
        throw new Error(
          `Rate limit exceeded. Try again in ${Math.ceil(
            (rateLimitInfo.resetTime - Date.now()) / 1000
          )} seconds.`
        );
      }

      // Record the request
      limiter.recordRequest(identifier);

      // Execute the method
      return method.apply(this, args);
    };
  };
}

// Utility function for rate-limited operations
export const withRateLimit = async <T>(
  limiter: RateLimiter,
  identifier: string,
  operation: () => Promise<T>
): Promise<T> => {
  const rateLimitInfo = limiter.getInfo(identifier);

  if (rateLimitInfo.isLimited) {
    throw new Error(
      `Rate limit exceeded. Try again in ${Math.ceil(
        (rateLimitInfo.resetTime - Date.now()) / 1000
      )} seconds.`
    );
  }

  limiter.recordRequest(identifier);
  return operation();
};

// Rate limit middleware for React components
export const useRateLimit = (limiter: RateLimiter, identifier: string) => {
  const checkRateLimit = () => {
    return limiter.getInfo(identifier);
  };

  const executeWithRateLimit = async <T>(
    operation: () => Promise<T>
  ): Promise<T> => {
    return withRateLimit(limiter, identifier, operation);
  };

  return {
    checkRateLimit,
    executeWithRateLimit,
  };
};

// Automatic cleanup
setInterval(() => {
  apiRateLimiter.cleanup();
  translationRateLimiter.cleanup();
  aiRateLimiter.cleanup();
}, 60000); // Clean up every minute
