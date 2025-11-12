'use client';

import BingoGame from '@/components/bingo/BingoGame';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

export default function BingoCallerPage() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  useEffect(() => {
    // Prevent direct access: if no commission result, redirect to /bingo
    if (!sessionStorage.getItem('bingo_commission_result')) {
      router.push('/bingo');
      return;
    }
    setReady(true);
    // Clear the cookie so refreshing will redirect
    document.cookie = "fromBingo=; path=/; max-age=0";
  }, [router]);
  if (!ready) return null;
  return <BingoGame />;
}