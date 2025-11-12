'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { DashboardService, User } from '@/services/dashboard.service';
import { apiClient } from '@/lib/api-client';
import { UserSalesResponse } from '@/services/sales.service';

export type SaleDetail = {
  userId: string;
  userName: string;
  winningAmount: number;
  amount: number;
  dateTime: string;
  startedTime: string | null;
  endedTime: string | null;
  shopName: string | null;
  onCall: number;
  noCards: number;
  collected: number;
  commission: number;
  totalCommission: number;
};

export type UserSales = {
  user: User;
  sales: SaleDetail[];
  totalCommissionBalance: number;
};

export function useAllUsersSales(date: string) {
  const { data: session } = useSession();
  const [data, setData] = useState<UserSales[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchAll = async () => {
      if (!session?.user?.token) {
        setIsLoading(false);
        setError('No authentication token found');
        return;
      }
      setIsLoading(true);
      setError(null);
      try {
        const users = await DashboardService.getUsers(session.user.token);
        const results: UserSales[] = [];
        for (const user of users) {
          const salesResp = await apiClient.authenticatedRequest<UserSalesResponse>('/dashboard/sales', session.user.token, {
            params: { userId: user.id, date },
          });
          const details = salesResp?.data?.details || [];
          const totalCommissionBalance = salesResp?.data?.totalCommissionBalance || 0;
          
          // Only include users who have played games (totalGames > 0)
          if (details.length > 0) {
            results.push({ user, sales: details, totalCommissionBalance });
          }
        }
        setData(results);
      } catch (err: any) {
        setError(err.message || 'Failed to fetch sales');
      } finally {
        setIsLoading(false);
      }
    };
    if (date) fetchAll();
  }, [session, date]);

  return { data, isLoading, error };
} 