// app/salebyspecial/[date]/[id]/page.tsx
"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Navbar from "@/components/Navbar";
import { Grid3x3 } from "lucide-react";
import { SalesService } from '@/services/sales.service';
import { useSession } from 'next-auth/react';
import { globalSalesCache } from '@/hooks/useSalesDetailPrefetch';

function formatDateTime(dateTime: string | undefined | null): string {
  if (!dateTime) return '';
  const clean = dateTime.trim();
  const [date, time] = clean.split('T');
  if (!date || !time) return clean;
  const timePart = time.split(/[.Z]/)[0];
  return `${date} ${timePart}`;
}

export default function SalesDetailPage() {
  const params = useParams();
  const userId = params.id as string;
  const date = params.date as string;
  const { data: session } = useSession();
  const [sales, setSales] = useState<any[]>([]);
  const [totalCommissionBalance, setTotalCommissionBalance] = useState<number>(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dataSource, setDataSource] = useState<'cache' | 'api' | 'none'>('none');

  useEffect(() => {
    const loadSalesData = async () => {
      if (!session?.user?.token) {
        setError('No authentication token found');
        return;
      }

      const cacheKey = `${date}-${userId}`;
      
      // ✅ STEP 1: Check cache FIRST (this should be populated from main page)
      const cachedData = globalSalesCache.get(cacheKey);
      
      if (cachedData) {
        console.log('🚀 Loading from cache (instant!)');
        setDataSource('cache');
        setSales(cachedData.details || []);
        setTotalCommissionBalance(cachedData.totalCommissionBalance || 0);
        
        // ✅ Optional: Refresh in background to ensure data freshness
        refreshDataInBackground(cacheKey);
      } else {
        // ❌ Cache miss - fetch from API
        console.log('📡 Cache miss, fetching from API...');
        setDataSource('api');
        setLoading(true);
        
        try {
          const resp = await SalesService.getUserSalesPublic(session.user.token, userId, date);
          setSales(resp?.data?.details || []);
          setTotalCommissionBalance(resp?.data?.totalCommissionBalance || 0);
          
          // Cache for next time
          if (resp?.data) {
            globalSalesCache.set(cacheKey, resp.data);
          }
        } catch (err: any) {
          setError(err.message || 'Failed to fetch sales');
        } finally {
          setLoading(false);
        }
      }
    };

    const refreshDataInBackground = async (cacheKey: string) => {
      // ✅ FIX: Add proper null check for session
      if (!session?.user?.token) {
        return; // Skip background refresh if no session
      }

      try {
        const resp = await SalesService.getUserSalesPublic(session.user.token, userId, date);
        if (resp?.data) {
          // Only update if data changed
          const currentData = globalSalesCache.get(cacheKey);
          if (JSON.stringify(currentData) !== JSON.stringify(resp.data)) {
            setSales(resp.data.details || []);
            setTotalCommissionBalance(resp.data.totalCommissionBalance || 0);
            globalSalesCache.set(cacheKey, resp.data);
            setDataSource('api'); // Switch to indicate fresh data
          }
        }
      } catch (err) {
        // Silent fail - we have cached data
        console.warn('Background refresh failed');
      }
    };

    if (userId && date && session?.user?.token) {
      loadSalesData();
    }
  }, [userId, date, session]);

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="ml-5 max-w-[1300px] p-6">
        <div className="bg-white shadow rounded-t px-4 py-3 flex items-center justify-between border-b-2 border-blue-500 text-sm font-semibold text-gray-800">
          <div className="flex items-center">
            <Grid3x3 size={16} className="mr-2"/>
            {date} SALES 
            {dataSource === 'cache' && (
              <span className="text-xs text-green-600 ml-2">(Instant from cache)</span>
            )}
            {dataSource === 'api' && (
              <span className="text-xs text-blue-600 ml-2">(Live data)</span>
            )}
          </div>
          <span className="text-sm">
            Total Commission: {totalCommissionBalance.toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </span>
        </div>
        
        <div className="overflow-x-auto border-l border-r border-b rounded-b bg-white p-4 pb-7">
          <div className="min-w-[1000px]">
            <table className="w-full table-fixed border-collapse text-center">
              <thead>
                <tr className="text-center text-sm text-gray-600">
                  <th className="w-8 border border-gray-200 px-4 py-3">#</th>
                  {[
                    "Started Time",
                    "Ended Time", 
                    "Shop Name",
                    "On Call",
                    "No. Cards",
                    "Price",
                    "Collected",
                    "Commission",
                    "By",
                  ].map((col) => (
                    <th key={col} className="border border-gray-200 py-3">
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={9} className="text-center py-4">
                      Loading data from API...
                    </td>
                  </tr>
                ) : error ? (
                  <tr>
                    <td colSpan={9} className="text-red-500 text-center py-4">
                      {error}
                    </td>
                  </tr>
                ) : sales.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="text-center py-4">
                      No sales data found.
                    </td>
                  </tr>
                ) : (
                  sales.map((row, idx) => (
                    <tr
                      key={idx}
                      className={idx % 2 === 0 ? "bg-gray-50" : "bg-white"}
                    >
                      <td className="w-8 border border-gray-200 px-4 py-3 text-sm text-gray-700">
                        {idx + 1}
                      </td>
                      <td className="border border-gray-200 px-4 py-3 text-sm text-gray-700">
                        {formatDateTime(row.startedTime)}
                      </td>
                      <td className="border border-gray-200 px-4 py-3 text-sm text-gray-700">
                        {formatDateTime(row.endedTime)}
                      </td>
                      <td className="border border-gray-200 px-4 py-3 text-sm text-gray-700">
                        {row.shopName}
                      </td>
                      <td className="border border-gray-200 px-4 py-3 text-sm text-gray-700">
                        {row.onCall}
                      </td>
                      <td className="border border-gray-200 px-4 py-3 text-sm text-gray-700">
                        {row.noCards}
                      </td>
                      <td className="border border-gray-200 px-4 py-3 text-sm text-gray-700">
                        {row.price?.toFixed?.(2) ?? '-'}
                      </td>
                      <td className="border border-gray-200 px-4 py-3 text-sm text-gray-700">
                        {row.collected?.toFixed?.(2) ?? '-'}
                      </td>
                      <td className="border border-gray-200 px-4 py-3 text-sm text-gray-700">
                        {row.commission?.toFixed?.(2) ?? '-'}
                      </td>
                      <td className="border border-gray-200 px-4 py-3 text-sm text-gray-700">
                        {row.userName}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}