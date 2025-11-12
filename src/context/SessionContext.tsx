'use client';

import React, { createContext, useContext, useEffect, useState, ReactNode, useCallback, useRef } from 'react';
import { useSession } from 'next-auth/react';
import { DashboardService } from '@/services/dashboard.service';

interface SessionContextType {
  session: any;
  status: 'loading' | 'authenticated' | 'unauthenticated';
  dashboardData: any;
  isLoadingDashboard: boolean;
  refreshDashboardData: () => Promise<void>;
  isInitialized: boolean;
  performanceMetrics: {
    dashboardLoadTime: number;
    apiResponseTime: number;
    cacheHitRate: number;
  };
}

const SessionContext = createContext<SessionContextType | undefined>(undefined);

export const useSessionContext = () => {
  const context = useContext(SessionContext);
  if (!context) {
    throw new Error('useSessionContext must be used within a SessionProvider');
  }
  return context;
};

// Enhanced cache with better TTL and memory management
const dashboardCache = new Map<string, { data: any; timestamp: number; etag?: string }>();
const CACHE_DURATION = 2 * 60 * 1000; // Reduced to 2 minutes for fresher data
const MAX_CACHE_SIZE = 50; // Prevent memory leaks

// Request deduplication to prevent multiple simultaneous calls
const pendingRequests = new Map<string, Promise<any>>();

// Performance metrics tracking
let dashboardLoadStartTime = 0;
let apiResponseStartTime = 0;
let cacheHits = 0;
let cacheMisses = 0;

export const SessionProvider = ({ children }: { children: ReactNode }) => {
  const { data: session, status } = useSession();
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [isLoadingDashboard, setIsLoadingDashboard] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);
  const [performanceMetrics, setPerformanceMetrics] = useState({
    dashboardLoadTime: 0,
    apiResponseTime: 0,
    cacheHitRate: 0
  });
  const abortControllerRef = useRef<AbortController | null>(null);

  // Memoized cache key based on user ID
  const cacheKey = session?.user?.id || 'anonymous';

  // Clean up cache when it gets too large
  const cleanupCache = useCallback(() => {
    if (dashboardCache.size > MAX_CACHE_SIZE) {
      const entries = Array.from(dashboardCache.entries());
      entries.sort((a, b) => a[1].timestamp - b[1].timestamp);
      const toDelete = entries.slice(0, Math.floor(MAX_CACHE_SIZE / 2));
      toDelete.forEach(([key]) => dashboardCache.delete(key));
    }
  }, []);

  // Update performance metrics
  const updatePerformanceMetrics = useCallback(() => {
    const cacheHitRate = cacheHits + cacheMisses > 0 ? (cacheHits / (cacheHits + cacheMisses)) * 100 : 0;
    setPerformanceMetrics({
      dashboardLoadTime: dashboardLoadStartTime > 0 ? Date.now() - dashboardLoadStartTime : 0,
      apiResponseTime: apiResponseStartTime > 0 ? Date.now() - apiResponseStartTime : 0,
      cacheHitRate
    });
  }, []);

  // Load dashboard data with enhanced caching and request deduplication
  const loadDashboardData = useCallback(async () => {
    if (!session?.user?.token) {
      setDashboardData(null);
      setIsInitialized(true);
      return;
    }

    // Start performance tracking
    dashboardLoadStartTime = Date.now();

    // Check cache first
    const cached = dashboardCache.get(cacheKey);
    if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
      cacheHits++;
      setDashboardData(cached.data);
      setIsInitialized(true);
      updatePerformanceMetrics();
      return;
    }

    cacheMisses++;

    // Check if there's already a pending request
    if (pendingRequests.has(cacheKey)) {
      try {
        const data = await pendingRequests.get(cacheKey);
        setDashboardData(data);
        setIsInitialized(true);
        updatePerformanceMetrics();
        return;
      } catch {
        // If pending request fails, continue with new request
        pendingRequests.delete(cacheKey);
      }
    }

    try {
      setIsLoadingDashboard(true);
      
      // Abort previous request if it exists
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      
      // Create new abort controller for request cancellation
      abortControllerRef.current = new AbortController();
      
      // Start API response time tracking
      apiResponseStartTime = Date.now();
      
      // Create the request promise and store it for deduplication
      // This prevents multiple simultaneous requests for the same user
      const requestPromise = DashboardService.getDashboardData(session.user.token);
      pendingRequests.set(cacheKey, requestPromise);
      
      // Await the request - if another component requested the same data,
      // they'll share this promise
      const data = await requestPromise;
      
      // Cache the result with timestamp
      dashboardCache.set(cacheKey, { 
        data, 
        timestamp: Date.now() 
      });
      
      // Clean up cache if needed
      cleanupCache();
      
      setDashboardData(data);
      pendingRequests.delete(cacheKey);
      updatePerformanceMetrics();
    } catch {
      console.error('Failed to load dashboard data');
      setDashboardData(null);
      pendingRequests.delete(cacheKey);
    } finally {
      setIsLoadingDashboard(false);
      setIsInitialized(true);
    }
  }, [session?.user?.token, cacheKey, cleanupCache, updatePerformanceMetrics]);

  // Refresh dashboard data (clears cache and forces reload)
  const refreshDashboardData = useCallback(async () => {
    dashboardCache.delete(cacheKey);
    pendingRequests.delete(cacheKey);
    await loadDashboardData();
  }, [cacheKey, loadDashboardData]);

  // Load dashboard data when session becomes available
  // Start fetching immediately when session is authenticated to reduce delay
  useEffect(() => {
    // Only load if session is authenticated and we have a token
    if (status === 'authenticated' && session?.user?.token) {
      // Start fetching immediately - the async nature won't block render
      // Cache check happens first, so if data exists, it's instant
      loadDashboardData();
    } else if (status === 'unauthenticated') {
      // Clear data if user logs out
      setDashboardData(null);
      setIsInitialized(true);
    }
  }, [status, session?.user?.token, loadDashboardData]);

  // Clear cache and pending requests when user changes
  useEffect(() => {
    dashboardCache.clear();
    pendingRequests.clear();
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    // Reset performance metrics
    cacheHits = 0;
    cacheMisses = 0;
    dashboardLoadStartTime = 0;
    apiResponseStartTime = 0;
  }, [session?.user?.id]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  const value: SessionContextType = {
    session,
    status,
    dashboardData,
    isLoadingDashboard,
    refreshDashboardData,
    isInitialized,
    performanceMetrics,
  };

  return (
    <SessionContext.Provider value={value}>
      {children}
    </SessionContext.Provider>
  );
};
