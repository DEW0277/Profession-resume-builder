import React, { useState, useEffect } from 'react';
import {
  Activity,
  Database,
  Shield,
  Zap,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  Clock,
} from 'lucide-react';
import {
  translationCache,
  jobAnalysisCache,
  generalCache,
} from '../utils/cacheService';
import {
  translationRateLimiter,
  aiRateLimiter,
  apiRateLimiter,
} from '../utils/rateLimiter';

interface PerformanceStats {
  cache: {
    translation: any;
    jobAnalysis: any;
    general: any;
  };
  rateLimits: {
    translation: any;
    ai: any;
    api: any;
  };
  performance: {
    memoryUsage: number;
    loadTime: number;
    errors: number;
  };
}

export default function PerformanceMonitor() {
  const [stats, setStats] = useState<PerformanceStats | null>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());

  const updateStats = () => {
    const newStats: PerformanceStats = {
      cache: {
        translation: translationCache.getStats(),
        jobAnalysis: jobAnalysisCache.getStats(),
        general: generalCache.getStats(),
      },
      rateLimits: {
        translation: translationRateLimiter.getStats(),
        ai: aiRateLimiter.getStats(),
        api: apiRateLimiter.getStats(),
      },
      performance: {
        memoryUsage: performance.memory?.usedJSHeapSize || 0,
        loadTime:
          performance.timing?.loadEventEnd -
            performance.timing?.navigationStart || 0,
        errors: 0, // This would be tracked by error handler
      },
    };

    setStats(newStats);
    setLastUpdate(new Date());
  };

  useEffect(() => {
    updateStats();
    const interval = setInterval(updateStats, 5000); // Update every 5 seconds
    return () => clearInterval(interval);
  }, []);

  const getCacheHealth = (cacheStats: any) => {
    const usage = (cacheStats.totalMemory / cacheStats.maxMemory) * 100;
    if (usage > 80) return 'critical';
    if (usage > 60) return 'warning';
    return 'good';
  };

  const getRateLimitHealth = (rateLimitStats: any) => {
    const usage = (rateLimitStats.totalIdentifiers / 100) * 100; // Assuming max 100 identifiers
    if (usage > 80) return 'critical';
    if (usage > 60) return 'warning';
    return 'good';
  };

  if (!stats) return null;

  return (
    <>
      {/* Toggle Button */}
      <button
        onClick={() => setIsVisible(!isVisible)}
        className='fixed bottom-4 right-4 z-50 bg-gray-800 text-white p-3 rounded-full shadow-lg hover:bg-gray-700 transition-colors'
        title='Performance Monitor'
      >
        <Activity className='h-5 w-5' />
      </button>

      {/* Monitor Panel */}
      {isVisible && (
        <div className='fixed bottom-16 right-4 z-50 bg-white rounded-lg shadow-xl border border-gray-200 w-80 max-h-96 overflow-y-auto'>
          <div className='p-4 border-b border-gray-200'>
            <div className='flex items-center justify-between'>
              <h3 className='text-lg font-semibold text-gray-900 flex items-center'>
                <Activity className='h-5 w-5 mr-2 text-blue-600' />
                Performance Monitor
              </h3>
              <div className='flex items-center text-xs text-gray-500'>
                <Clock className='h-3 w-3 mr-1' />
                {lastUpdate.toLocaleTimeString()}
              </div>
            </div>
          </div>

          <div className='p-4 space-y-4'>
            {/* Cache Status */}
            <div>
              <h4 className='text-sm font-medium text-gray-900 mb-2 flex items-center'>
                <Database className='h-4 w-4 mr-1 text-green-600' />
                Cache Status
              </h4>
              <div className='space-y-2'>
                {Object.entries(stats.cache).map(([name, cacheStats]) => {
                  const health = getCacheHealth(cacheStats);
                  return (
                    <div
                      key={name}
                      className='flex items-center justify-between text-xs'
                    >
                      <span className='capitalize'>{name}</span>
                      <div className='flex items-center space-x-2'>
                        <span
                          className={`px-2 py-1 rounded-full text-xs ${
                            health === 'good'
                              ? 'bg-green-100 text-green-800'
                              : health === 'warning'
                              ? 'bg-yellow-100 text-yellow-800'
                              : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {cacheStats.size}/{cacheStats.maxSize}
                        </span>
                        {health === 'good' && (
                          <CheckCircle className='h-3 w-3 text-green-600' />
                        )}
                        {health === 'warning' && (
                          <AlertTriangle className='h-3 w-3 text-yellow-600' />
                        )}
                        {health === 'critical' && (
                          <AlertTriangle className='h-3 w-3 text-red-600' />
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Rate Limits */}
            <div>
              <h4 className='text-sm font-medium text-gray-900 mb-2 flex items-center'>
                <Shield className='h-4 w-4 mr-1 text-blue-600' />
                Rate Limits
              </h4>
              <div className='space-y-2'>
                {Object.entries(stats.rateLimits).map(
                  ([name, rateLimitStats]) => {
                    const health = getRateLimitHealth(rateLimitStats);
                    return (
                      <div
                        key={name}
                        className='flex items-center justify-between text-xs'
                      >
                        <span className='capitalize'>{name}</span>
                        <div className='flex items-center space-x-2'>
                          <span
                            className={`px-2 py-1 rounded-full text-xs ${
                              health === 'good'
                                ? 'bg-green-100 text-green-800'
                                : health === 'warning'
                                ? 'bg-yellow-100 text-yellow-800'
                                : 'bg-red-100 text-red-800'
                            }`}
                          >
                            {rateLimitStats.totalIdentifiers} active
                          </span>
                          {health === 'good' && (
                            <CheckCircle className='h-3 w-3 text-green-600' />
                          )}
                          {health === 'warning' && (
                            <AlertTriangle className='h-3 w-3 text-yellow-600' />
                          )}
                          {health === 'critical' && (
                            <AlertTriangle className='h-3 w-3 text-red-600' />
                          )}
                        </div>
                      </div>
                    );
                  }
                )}
              </div>
            </div>

            {/* Performance Metrics */}
            <div>
              <h4 className='text-sm font-medium text-gray-900 mb-2 flex items-center'>
                <Zap className='h-4 w-4 mr-1 text-purple-600' />
                Performance
              </h4>
              <div className='space-y-2 text-xs'>
                <div className='flex justify-between'>
                  <span>Memory Usage:</span>
                  <span className='font-medium'>
                    {Math.round(stats.performance.memoryUsage / 1024 / 1024)}MB
                  </span>
                </div>
                <div className='flex justify-between'>
                  <span>Load Time:</span>
                  <span className='font-medium'>
                    {Math.round(stats.performance.loadTime)}ms
                  </span>
                </div>
                <div className='flex justify-between'>
                  <span>Errors:</span>
                  <span className='font-medium text-red-600'>
                    {stats.performance.errors}
                  </span>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className='pt-2 border-t border-gray-200'>
              <div className='flex space-x-2'>
                <button
                  onClick={() => {
                    translationCache.clear();
                    jobAnalysisCache.clear();
                    generalCache.clear();
                    updateStats();
                  }}
                  className='flex-1 px-3 py-1 bg-red-100 text-red-700 rounded text-xs hover:bg-red-200 transition-colors'
                >
                  Clear Cache
                </button>
                <button
                  onClick={() => {
                    translationRateLimiter.cleanup();
                    aiRateLimiter.cleanup();
                    apiRateLimiter.cleanup();
                    updateStats();
                  }}
                  className='flex-1 px-3 py-1 bg-blue-100 text-blue-700 rounded text-xs hover:bg-blue-200 transition-colors'
                >
                  Cleanup
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
