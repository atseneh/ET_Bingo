// hooks/useSalesDetailPrefetch.tsx
'use client';

import { useEffect, useRef } from 'react';
import { useSession } from 'next-auth/react';
import { SalesService } from '@/services/sales.service';

// Global cache - accessible across all components
export const globalSalesCache = new Map<string, any>();

interface UserSales {
  userId: string;
  shopName: string;
  fullName: string;
  games: number;
  totalCommission: number;
}

/**
 * IMMEDIATELY prefetches all user sales details when main data loads
 * This runs in parallel and caches data BEFORE user clicks "Detail"
 */
export function useSalesDetailPrefetch(date: string, userSales: UserSales[]) {
  const { data: session } = useSession();
  const prefetchingRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    // ✅ FIX: Add proper null check
    if (!session?.user?.token || !date || !userSales || userSales.length === 0) {
      return;
    }

    const prefetchAllDetails = async () => {
      console.log(`🔄 Prefetching details for ${userSales.length} users...`);
      
      const prefetchPromises = userSales.map(async (user) => {
        const cacheKey = `${date}-${user.userId}`;
        
        // Skip if already cached or currently prefetching
        if (globalSalesCache.has(cacheKey) || prefetchingRef.current.has(cacheKey)) {
          return;
        }

        // Mark as being prefetched
        prefetchingRef.current.add(cacheKey);

        try {
          const resp = await SalesService.getUserSalesPublic(
            session.user.token, 
            user.userId, 
            date
          );
          
          if (resp?.data) {
            // ✅ Cache the result for instant access later
            globalSalesCache.set(cacheKey, resp.data);
            console.log(`✅ Prefetched: ${user.fullName} (${user.userId})`);
          }
        } catch (err) {
          console.warn(`❌ Failed to prefetch ${user.fullName}:`, err);
          prefetchingRef.current.delete(cacheKey);
        }
      });

      // Don't await - let it run in background
      Promise.allSettled(prefetchPromises)
        .then(() => {
          console.log(`🎉 All prefetching completed for ${date}`);
        })
        .catch(() => {
          console.warn('Some prefetches failed');
        });
    };

    // Start prefetching immediately
    prefetchAllDetails();

    // Cleanup: clear prefetching tracking on unmount or date change
    return () => {
      prefetchingRef.current.clear();
    };
  }, [date, userSales, session?.user?.token]); // ✅ Added proper dependency

  // Function to check if specific user data is cached
  const isUserCached = (userId: string) => {
    const cacheKey = `${date}-${userId}`;
    return globalSalesCache.has(cacheKey);
  };

  return { isUserCached };
}