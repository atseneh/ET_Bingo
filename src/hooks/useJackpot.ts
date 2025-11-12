// hooks/useJackpot.ts
import { useState, useEffect } from 'react';
import { DashboardService, JackpotTransaction } from '@/services/dashboard.service';
import { useSessionContext } from '@/context/SessionContext';

export function useJackpot(date: string, trigger: number = 0) {
  const { session } = useSessionContext();
  const [transactions, setTransactions] = useState<JackpotTransaction[]>([]);
  const [totalAmount, setTotalAmount] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchJackpotTransactions = async () => {
      setLoading(true);
      setError(null);
      
      try {
        const token = session?.user?.token;
        const userId = session?.user?.id;
        
        if (!token || !userId || !date) {
          setTransactions([]);
          setLoading(false);
          return;
        }

        const response = await DashboardService.getJackpotTransactions(token, {
          userId,
          date,
        });

        if (response && response.success && Array.isArray(response.data)) {
          setTransactions(response.data);
          setTotalAmount(response.totalBonus || 0);
        } else {
          console.error('Unexpected API response structure', response);
          setTransactions([]);
          setTotalAmount(0);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch jackpot transactions');
        setTransactions([]);
        setTotalAmount(0);
      } finally {
        setLoading(false);
      }
    };

    fetchJackpotTransactions();
  }, [session, date, trigger]);

  return {
    transactions,
    loading,
    error,
    totalAmount,
  };
}

