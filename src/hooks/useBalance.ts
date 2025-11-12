/* eslint-disable no-unused-vars, @typescript-eslint/no-unused-vars */
'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { BalanceService, BalanceData } from '@/services/balance.service';

export const useBalance = () => {
  const { data: session } = useSession();
  const [balance, setBalance] = useState<BalanceData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchBalance = async () => {
      if (session?.user?.token) {
        try {
          setIsLoading(true);
          const balanceData = await BalanceService.getLatestTopupDetails(session.user.token);
          console.log("Fetched Balance Data:", balanceData);
          setBalance(balanceData);
        } catch (err) {
          setError('Failed to fetch balance');
        } finally {
          setIsLoading(false);
        }
      } else {
        setIsLoading(false);
      }
    };

    fetchBalance();
  }, [session]);

  return { balance, isLoading, error };
}; 