'use client';

import { useState, useEffect } from 'react';

const LOCAL_STORAGE_KEY = 'customShops';

export function useCustomShops() {
  const [shops, setShops] = useState<string[]>([]);

  useEffect(() => {
    const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
    setShops(stored ? JSON.parse(stored) : []);
  }, []);

  const addShop = (shop: string) => {
    setShops((prev) => {
      const updated = Array.from(new Set([...prev, shop]));
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });
  };

  const clearShops = () => {
    localStorage.removeItem(LOCAL_STORAGE_KEY);
    setShops([]);
  };

  return { shops, addShop, clearShops };
} 