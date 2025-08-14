// Analytics and monitoring service
export interface AnalyticsEvent {
  name: string;
  properties?: Record<string, any>;
  timestamp?: number;
}

export interface PerformanceMetric {
  name: string;
  value: number;
  unit: string;
  timestamp: number;
}

export interface ErrorReport {
  error: Error;
  context: string;
  userAgent: string;
  url: string;
  timestamp: number;
  userId?: string;
}

class AnalyticsService {
  private isInitialized = false;
  private queue: AnalyticsEvent[] = [];
  private performanceMetrics: PerformanceMetric[] = [];
  private errorReports: ErrorReport[] = [];

  // Initialize analytics
  init() {
    if (this.isInitialized) return;

    // Initialize Google Analytics if available
    if (import.meta.env.VITE_GOOGLE_ANALYTICS_ID) {
      this.initGoogleAnalytics();
    }

    // Initialize Sentry if available
    if (import.meta.env.VITE_SENTRY_DSN) {
      this.initSentry();
    }

    // Start performance monitoring
    this.startPerformanceMonitoring();

    // Start error monitoring
    this.startErrorMonitoring();

    this.isInitialized = true;
  }

  // Track custom events
  track(event: AnalyticsEvent) {
    if (!this.isInitialized) {
      this.queue.push(event);
      return;
    }

    // Send to Google Analytics
    if (window.gtag) {
      window.gtag('event', event.name, event.properties);
    }

    // Send to custom analytics endpoint
    this.sendToAnalytics(event);
  }

  // Track page views
  trackPageView(page: string) {
    this.track({
      name: 'page_view',
      properties: { page },
      timestamp: Date.now(),
    });
  }

  // Track user actions
  trackUserAction(action: string, properties?: Record<string, any>) {
    this.track({
      name: 'user_action',
      properties: { action, ...properties },
      timestamp: Date.now(),
    });
  }

  // Track AI feature usage
  trackAIFeature(feature: string, success: boolean, duration?: number) {
    this.track({
      name: 'ai_feature_usage',
      properties: { feature, success, duration },
      timestamp: Date.now(),
    });
  }

  // Track translation usage
  trackTranslation(fromLang: string, toLang: string, method: string) {
    this.track({
      name: 'translation_usage',
      properties: { fromLang, toLang, method },
      timestamp: Date.now(),
    });
  }

  // Track performance metrics
  trackPerformance(metric: PerformanceMetric) {
    this.performanceMetrics.push(metric);

    // Send to analytics
    this.track({
      name: 'performance_metric',
      properties: metric,
      timestamp: metric.timestamp,
    });
  }

  // Track errors
  trackError(error: Error, context: string) {
    const errorReport: ErrorReport = {
      error,
      context,
      userAgent: navigator.userAgent,
      url: window.location.href,
      timestamp: Date.now(),
    };

    this.errorReports.push(errorReport);

    // Send to Sentry
    if (window.Sentry) {
      window.Sentry.captureException(error, {
        extra: { context, url: window.location.href },
      });
    }

    // Send to analytics
    this.track({
      name: 'error',
      properties: {
        message: error.message,
        stack: error.stack,
        context,
        url: window.location.href,
      },
      timestamp: Date.now(),
    });
  }

  // Initialize Google Analytics
  private initGoogleAnalytics() {
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${
      import.meta.env.VITE_GOOGLE_ANALYTICS_ID
    }`;
    document.head.appendChild(script);

    window.dataLayer = window.dataLayer || [];
    window.gtag = function () {
      window.dataLayer.push(arguments);
    };

    window.gtag('js', new Date());
    window.gtag('config', import.meta.env.VITE_GOOGLE_ANALYTICS_ID, {
      page_title: document.title,
      page_location: window.location.href,
    });
  }

  // Initialize Sentry
  private initSentry() {
    // This would require Sentry SDK
    console.log('Sentry would be initialized here');
  }

  // Start performance monitoring
  private startPerformanceMonitoring() {
    // Monitor Core Web Vitals
    if ('PerformanceObserver' in window) {
      // LCP (Largest Contentful Paint)
      new PerformanceObserver((list) => {
        const entries = list.getEntries();
        const lastEntry = entries[entries.length - 1];
        this.trackPerformance({
          name: 'LCP',
          value: lastEntry.startTime,
          unit: 'ms',
          timestamp: Date.now(),
        });
      }).observe({ entryTypes: ['largest-contentful-paint'] });

      // FID (First Input Delay)
      new PerformanceObserver((list) => {
        const entries = list.getEntries();
        entries.forEach((entry) => {
          this.trackPerformance({
            name: 'FID',
            value: entry.processingStart - entry.startTime,
            unit: 'ms',
            timestamp: Date.now(),
          });
        });
      }).observe({ entryTypes: ['first-input'] });

      // CLS (Cumulative Layout Shift)
      new PerformanceObserver((list) => {
        let clsValue = 0;
        const entries = list.getEntries();
        entries.forEach((entry: any) => {
          if (!entry.hadRecentInput) {
            clsValue += entry.value;
          }
        });
        this.trackPerformance({
          name: 'CLS',
          value: clsValue,
          unit: 'score',
          timestamp: Date.now(),
        });
      }).observe({ entryTypes: ['layout-shift'] });
    }

    // Monitor API performance
    this.monitorAPIPerformance();
  }

  // Monitor API performance
  private monitorAPIPerformance() {
    const originalFetch = window.fetch;
    window.fetch = async (...args) => {
      const startTime = performance.now();
      try {
        const response = await originalFetch(...args);
        const duration = performance.now() - startTime;

        this.trackPerformance({
          name: 'API_CALL',
          value: duration,
          unit: 'ms',
          timestamp: Date.now(),
        });

        return response;
      } catch (error) {
        const duration = performance.now() - startTime;
        this.trackError(error as Error, 'API_CALL');

        this.trackPerformance({
          name: 'API_CALL_ERROR',
          value: duration,
          unit: 'ms',
          timestamp: Date.now(),
        });

        throw error;
      }
    };
  }

  // Start error monitoring
  private startErrorMonitoring() {
    // Global error handler
    window.addEventListener('error', (event) => {
      this.trackError(event.error, 'GLOBAL_ERROR');
    });

    // Unhandled promise rejection
    window.addEventListener('unhandledrejection', (event) => {
      this.trackError(new Error(event.reason), 'UNHANDLED_REJECTION');
    });
  }

  // Send analytics data to backend
  private async sendToAnalytics(event: AnalyticsEvent) {
    try {
      await fetch('/api/analytics', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(event),
      });
    } catch (error) {
      console.error('Failed to send analytics:', error);
    }
  }

  // Get analytics summary
  getSummary() {
    return {
      eventsCount: this.queue.length,
      performanceMetricsCount: this.performanceMetrics.length,
      errorReportsCount: this.errorReports.length,
      isInitialized: this.isInitialized,
    };
  }

  // Clear analytics data
  clear() {
    this.queue = [];
    this.performanceMetrics = [];
    this.errorReports = [];
  }
}

// Global analytics instance
export const analytics = new AnalyticsService();

// Initialize analytics on app start
if (import.meta.env.VITE_ENABLE_ANALYTICS === 'true') {
  analytics.init();
}

// Export utility functions
export const trackEvent = (event: AnalyticsEvent) => analytics.track(event);
export const trackPageView = (page: string) => analytics.trackPageView(page);
export const trackUserAction = (
  action: string,
  properties?: Record<string, any>
) => analytics.trackUserAction(action, properties);
export const trackAIFeature = (
  feature: string,
  success: boolean,
  duration?: number
) => analytics.trackAIFeature(feature, success, duration);
export const trackTranslation = (
  fromLang: string,
  toLang: string,
  method: string
) => analytics.trackTranslation(fromLang, toLang, method);
export const trackError = (error: Error, context: string) =>
  analytics.trackError(error, context);
