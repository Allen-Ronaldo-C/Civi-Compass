import { useEffect, useRef, useCallback } from 'react';

interface PerformanceMetrics {
  renderTime: number;
  componentCount: number;
  reRenderCount: number;
  lastRenderTime: number;
}

export function usePerformanceMonitor(componentName: string) {
  const metricsRef = useRef<PerformanceMetrics>({
    renderTime: 0,
    componentCount: 0,
    reRenderCount: 0,
    lastRenderTime: 0,
  });

  const startTimeRef = useRef<number>(0);

  useEffect(() => {
    startTimeRef.current = performance.now();
    metricsRef.current.reRenderCount++;
  });

  useEffect(() => {
    const endTime = performance.now();
    const renderTime = endTime - startTimeRef.current;
    
    metricsRef.current.renderTime = renderTime;
    metricsRef.current.lastRenderTime = endTime;

    // Log performance warnings in development
    if (import.meta.env.DEV) {
      if (renderTime > 16) { // More than one frame
        console.warn(`⚠️ ${componentName} took ${renderTime.toFixed(2)}ms to render`);
      }
      
      if (metricsRef.current.reRenderCount > 10) {
        console.warn(`⚠️ ${componentName} has re-rendered ${metricsRef.current.reRenderCount} times`);
      }
    }
  });

  return metricsRef.current;
}

export function useDebounce<T extends (...args: any[]) => any>(
  callback: T,
  delay: number
): T {
  const timeoutRef = useRef<number | null>(null);

  return useCallback((...args: Parameters<T>) => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    timeoutRef.current = setTimeout(() => {
      callback(...args);
    }, delay);
  }, [callback, delay]) as T;
}

export function useThrottle<T extends (...args: any[]) => any>(
  callback: T,
  delay: number
): T {
  const lastCallRef = useRef<number>(0);

  return useCallback((...args: Parameters<T>) => {
    const now = Date.now();
    
    if (now - lastCallRef.current >= delay) {
      lastCallRef.current = now;
      callback(...args);
    }
  }, [callback, delay]) as T;
}

export function useMemoize<T extends (...args: any[]) => ReturnType<T>>(
  fn: T,
  deps?: React.DependencyList
): T {
  const memoRef = useRef<Map<string, ReturnType<T>>>(new Map());

  return useCallback((...args: Parameters<T>) => {
    const key = JSON.stringify(args);
    
    if (memoRef.current.has(key)) {
      return memoRef.current.get(key)!;
    }

    const result = fn(...args);
    memoRef.current.set(key, result);
    
    // Limit cache size to prevent memory leaks
    if (memoRef.current.size > 100) {
      const firstKey = memoRef.current.keys().next().value;
      if (firstKey) {
        memoRef.current.delete(firstKey);
      }
    }

    return result;
  }, deps || []) as T;
}

export function useIdleCallback<T extends (...args: any[]) => any>(
  callback: T,
  deps?: React.DependencyList
): void {
  const callbackRef = useRef(callback);
  callbackRef.current = callback;

  useEffect(() => {
    const idleCallback = () => {
      callbackRef.current();
    };

    if ('requestIdleCallback' in window) {
      const id = requestIdleCallback(idleCallback);
      return () => cancelIdleCallback(id);
    } else {
      // Fallback for browsers that don't support requestIdleCallback
      const timeoutId = setTimeout(idleCallback, 0);
      return () => clearTimeout(timeoutId);
    }
  }, deps || []);
}

// Performance monitoring utilities
export class PerformanceTracker {
  private static instance: PerformanceTracker;
  private metrics: Map<string, number[]> = new Map();
  private observers: PerformanceObserver[] = [];

  static getInstance(): PerformanceTracker {
    if (!PerformanceTracker.instance) {
      PerformanceTracker.instance = new PerformanceTracker();
    }
    return PerformanceTracker.instance;
  }

  startTiming(name: string): () => void {
    const startTime = performance.now();
    
    return () => {
      const endTime = performance.now();
      const duration = endTime - startTime;
      
      if (!this.metrics.has(name)) {
        this.metrics.set(name, []);
      }
      
      this.metrics.get(name)!.push(duration);
      
      // Keep only last 50 measurements to prevent memory leaks
      const measurements = this.metrics.get(name)!;
      if (measurements.length > 50) {
        measurements.shift();
      }
    };
  }

  getMetrics(name: string): { avg: number; min: number; max: number; count: number } | null {
    const measurements = this.metrics.get(name);
    
    if (!measurements || measurements.length === 0) {
      return null;
    }

    const avg = measurements.reduce((sum, time) => sum + time, 0) / measurements.length;
    const min = Math.min(...measurements);
    const max = Math.max(...measurements);

    return { avg, min, max, count: measurements.length };
  }

  getAllMetrics(): Record<string, { avg: number; min: number; max: number; count: number }> {
    const result: Record<string, { avg: number; min: number; max: number; count: number }> = {};
    
    for (const [name] of this.metrics) {
      const metrics = this.getMetrics(name);
      if (metrics) {
        result[name] = metrics;
      }
    }
    
    return result;
  }

  observeLongTasks(): void {
    if ('PerformanceObserver' in window) {
      try {
        const observer = new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            if (entry.duration > 50) { // Long tasks are > 50ms
              console.warn(`⚠️ Long task detected: ${entry.duration.toFixed(2)}ms`, entry);
            }
          }
        });
        
        observer.observe({ entryTypes: ['longtask'] });
        this.observers.push(observer);
      } catch (error) {
        console.warn('PerformanceObserver for longtasks not supported:', error);
      }
    }
  }

  cleanup(): void {
    this.observers.forEach(observer => observer.disconnect());
    this.observers = [];
    this.metrics.clear();
  }
}

// Hook to track component render performance
export function useRenderTracker(componentName: string) {
  const tracker = PerformanceTracker.getInstance();
  
  useEffect(() => {
    const endTiming = tracker.startTiming(`render-${componentName}`);
    
    return () => {
      endTiming();
    };
  });
}

// Hook to monitor API call performance
export function useApiPerformance() {
  const tracker = PerformanceTracker.getInstance();

  const trackApiCall = useCallback((apiName: string, fn: () => Promise<any>) => {
    const endTiming = tracker.startTiming(`api-${apiName}`);
    
    return fn().finally(() => {
      endTiming();
    });
  }, []);

  return { trackApiCall, getMetrics: tracker.getMetrics.bind(tracker) };
}
