"use client";

import React, { useEffect } from 'react';
import { useSessionContext } from '@/context/SessionContext';

interface PerformanceOptimizerProps {
  isAuthenticated: boolean;
  token?: string;
}

export const PerformanceOptimizer: React.FC<PerformanceOptimizerProps> = ({ 
  isAuthenticated, 
  token 
}) => {
  const { session } = useSessionContext();
  
  useEffect(() => {
    // Only preload if we have a valid session with token
    const authToken = token || session?.user?.token;
    if (!isAuthenticated || !authToken) return;

    // Preload critical dashboard components
    const preloadCriticalResources = async () => {
      try {
        // Preload critical API endpoints with proper authentication
        const criticalEndpoints = [
          '/dashboard/index',
          '/dashboard/summary',
          '/dashboard/profile',
          '/dashboard/users'
        ];

        // Use Promise.allSettled to not block on failures
        await Promise.allSettled(
          criticalEndpoints.map(endpoint => 
            fetch(`https://blakbingo.com/api${endpoint}`, {
              headers: {
                'Authorization': `Bearer ${authToken}`,
                'Content-Type': 'application/json'
              },
              method: 'HEAD' // Just check if endpoint is available
            }).catch(() => {}) // Silently fail
          )
        );

        // Preload critical images
        const criticalImages = [
          '/BlackBingo.png'
        ];

        criticalImages.forEach(src => {
          const img = new Image();
          img.src = src;
        });

        // Preload critical fonts if using custom fonts
        if ('fonts' in document) {
          try {
            await document.fonts.ready;
          } catch {}
        }

      } catch (error) {
        // Silently fail - this is just optimization
        console.debug('Performance optimization failed:', error);
      }
    };

    // Delay preloading slightly to not interfere with immediate navigation
    const timer = setTimeout(preloadCriticalResources, 100);
    
    return () => clearTimeout(timer);
  }, [isAuthenticated, token, session]);

  // This component doesn't render anything
  return null;
};
