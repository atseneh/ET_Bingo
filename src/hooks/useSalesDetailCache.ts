// hooks/useSalesDetailCache.tsx
'use client';

import { useEffect, useRef } from 'react';
import { useSession } from 'next-auth/react';
import { apiClient } from '@/lib/api-client';
import { UserSalesResponse } from '@/services/sales.service';

// Global cache accessible across components
const globalCache = new Map<string, UserSalesResponse>();

/**
 * Enhanced background prefetcher for user sales details.
 * Caches responses globally for instant access.
 */
export function useSalesDetailCache(date: string, userIds: string[]) {
  const { data: session } = useSession();
  const cacheRef = useRef<Map<string, UserSalesResponse>>(globalCache);

  // Prefetch all user details in background
  useEffect(() => {
    if (!session?.user?.token || !date || userIds.length === 0) return;

    const controller = new AbortController();
    
    const fetchDetails = async () => {
      const promises = userIds.map(async (id) => {
        const cacheKey = `${date}-${id}`;
        
        // Skip if already cached
        if (cacheRef.current.has(cacheKey)) return;

        try {
          const res = await apiClient.authenticatedRequest<UserSalesResponse>(
            '/dashboard/sales',
            session.user.token,
            {
              params: { userId: id, date },
              signal: controller.signal,
            }
          );
          
          if (res?.data) {
            cacheRef.current.set(cacheKey, res);
          }
        } catch (err) {
          // Silent background fetch — ignore errors
          console.warn(`Failed to prefetch user ${id}`, err);
        }
      });

      await Promise.allSettled(promises);
    };

    fetchDetails();

    return () => controller.abort();
  }, [date, session, userIds]);

  // Function to get cached detail instantly
  const getCachedDetail = (userId: string) => {
    const cacheKey = `${date}-${userId}`;
    return cacheRef.current.get(cacheKey);
  };

  return { getCachedDetail, cache: cacheRef.current };
}