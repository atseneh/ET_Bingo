/* eslint-disable no-unused-vars, @typescript-eslint/no-unused-vars */
'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { DashboardService, User } from '@/services/dashboard.service';

export function useShopNamesFromUsers() {
  const { data: session } = useSession();
  const [shopNames, setShopNames] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchShops = async () => {
      if (session?.user?.token) {
        try {
          setIsLoading(true);
          const users: User[] = await DashboardService.getUsers(session.user.token);
          const uniqueShops = Array.from(new Set(users.map(u => u.shopName).filter(Boolean)));
          setShopNames(uniqueShops);
        } catch (err) {
          setError('Failed to fetch shops from users');
        } finally {
          setIsLoading(false);
        }
      } else {
        setIsLoading(false);
      }
    };
    fetchShops();
  }, [session]);

  return { shopNames, isLoading, error };
} 