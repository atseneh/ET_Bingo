'use client';

import { useState, useEffect, useCallback } from 'react';

const LOCAL_STORAGE_KEY = 'commissionRates';

export type CommissionRange = {
  min: number;
  max: number;
  rate: number;
};

export function useCommissionRates(shopName: string) {
  const [rates, setRates] = useState<CommissionRange[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const getStoredRates = useCallback(() => {
    const allRates = JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEY) || '{}');
    return allRates[shopName] || [];
  }, [shopName]);

  useEffect(() => {
    if (shopName) {
      setIsLoading(true);
      setRates(getStoredRates());
      setIsLoading(false);
    } else {
      setRates([]);
    }
  }, [shopName, getStoredRates]);

  const saveRates = (newRates: CommissionRange[]) => {
    const allRates = JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEY) || '{}');
    allRates[shopName] = newRates;
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(allRates));
    setRates(newRates);
  };

  return { rates, setRates, saveRates, isLoading };
} 