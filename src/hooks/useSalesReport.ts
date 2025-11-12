/* eslint-disable no-unused-vars, @typescript-eslint/no-unused-vars */
'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { SalesService, SalesReport } from '@/services/sales.service';

export const useSalesReport = (startDate?: string | null, endDate?: string | null) => {
  const { data: session } = useSession();
  const [report, setReport] = useState<SalesReport | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchReport = async () => {
      if (session?.user?.token && startDate && endDate) {
        try {
          setIsLoading(true);
          const reportData = await SalesService.getSalesReport(session.user.token, startDate, endDate);
          setReport(reportData);
        } catch (err) {
          setError('Failed to fetch sales report');
        } finally {
          setIsLoading(false);
        }
      } else {
        setIsLoading(false);
      }
    };

    fetchReport();
  }, [session, startDate, endDate]);

  return { report, isLoading, error };
}; 