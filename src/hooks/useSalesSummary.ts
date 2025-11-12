'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { apiClient } from '@/lib/api-client';

// ✅ Type for sales summary
export type SalesSummaryItem = {
  userId: string;
  userName: string;
  fullName: string;
  shopName: string;
  games: number;
  totalCommission: number;
  totalPercent: number;
};

// ✅ Main hook
export function useSalesSummary(date: string) {
  const { data: session, status } = useSession();
  const [data, setData] = useState<SalesSummaryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (status !== 'authenticated' || !date) return;

    let isMounted = true;

    const fetchSummary = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const res = await apiClient.authenticatedRequest<{ data: SalesSummaryItem[] }>(
          '/dashboard/sales/summary',
          session!.user.token,
          { params: { date } }
        );

        if (!isMounted) return;
        setData(res?.data || []);
      } catch (err: any) {
        if (!isMounted) return;
        setError(err.message || 'Failed to fetch sales summary');
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    fetchSummary();

    return () => {
      isMounted = false;
    };
  }, [status, session, date]);

  return { data, isLoading, error };
}
