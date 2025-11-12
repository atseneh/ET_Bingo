// src/lib/performance.ts

interface PerformanceMetric {
  name: string;
  startTime: number;
  endTime?: number;
  duration?: number;
}

class PerformanceMonitor {
  private metrics: Map<string, PerformanceMetric> = new Map();
  private isEnabled = process.env.NODE_ENV === 'development';

  startTimer(name: string): void {
    if (!this.isEnabled) return;
    
    this.metrics.set(name, {
      name,
      startTime: performance.now(),
    });
  }

  endTimer(name: string): number | undefined {
    if (!this.isEnabled) return;

    const metric = this.metrics.get(name);
    if (!metric) {
      console.warn(`Performance metric "${name}" not found`);
      return;
    }

    metric.endTime = performance.now();
    metric.duration = metric.endTime - metric.startTime;

    console.log(`⏱️ ${name}: ${metric.duration.toFixed(2)}ms`);
    return metric.duration;
  }

  measureAsync<T>(name: string, fn: () => Promise<T>): Promise<T> {
    if (!this.isEnabled) return fn();

    this.startTimer(name);
    return fn().finally(() => {
      this.endTimer(name);
    });
  }

  getMetrics(): PerformanceMetric[] {
    return Array.from(this.metrics.values());
  }

  clearMetrics(): void {
    this.metrics.clear();
  }

  // Login-specific performance tracking
  trackLoginPerformance() {
    if (!this.isEnabled) return;

    const loginStart = sessionStorage.getItem('login_start_time');
    if (loginStart) {
      const duration = performance.now() - parseFloat(loginStart);
      console.log(`🚀 Total Login Time: ${duration.toFixed(2)}ms`);
      sessionStorage.removeItem('login_start_time');
    }
  }
}

export const performanceMonitor = new PerformanceMonitor();

// Performance optimization: Pre-warm critical resources
export const prewarmResources = async () => {
  if (typeof window === 'undefined') return;

  try {
    // Pre-warm API endpoints
    const endpoints = [
      '/api/auth/session',
      '/api/auth/providers'
    ];

    await Promise.allSettled(
      endpoints.map(endpoint => 
        fetch(endpoint, { method: 'HEAD' })
      )
    );
  } catch (error) {
    console.warn('Failed to pre-warm resources:', error);
  }
};

// Performance optimization: Cache critical data
export const cacheCriticalData = () => {
  if (typeof window === 'undefined') return;

  try {
    // Cache user data if available
    const userData = sessionStorage.getItem('user_data');
    if (userData) {
      const user = JSON.parse(userData);
      localStorage.setItem('cached_user', JSON.stringify({
        ...user,
        cachedAt: Date.now()
      }));
    }
  } catch (error) {
    console.warn('Failed to cache critical data:', error);
  }
};

// Performance optimization: Clear old cache
export const cleanupCache = () => {
  if (typeof window === 'undefined') return;

  try {
    const cachedUser = localStorage.getItem('cached_user');
    if (cachedUser) {
      const { cachedAt } = JSON.parse(cachedUser);
      // Clear cache older than 1 hour
      if (Date.now() - cachedAt > 60 * 60 * 1000) {
        localStorage.removeItem('cached_user');
      }
    }
  } catch (error) {
    console.warn('Failed to cleanup cache:', error);
  }
};
