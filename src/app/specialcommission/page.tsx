/* eslint-disable no-unused-vars, @typescript-eslint/no-unused-vars */
"use client";

import { useState, useEffect } from 'react';
import Navbar from '@/components/Navbar';
import { Edit, Grid3x3 } from 'lucide-react';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { DashboardService } from '@/services/dashboard.service';
import { apiClient } from '@/lib/api-client';
import { CommissionService, CommissionRange } from '@/services/commission.service';
import { BalanceService, BalanceData } from '@/services/balance.service';

interface ShopData {
  id: string;
  name: string;
  address: string;
  percent: number;
  credit: number;
  balance: number;
  lastEdited: string;
  statusLabel: 'Excellent' | 'Good' | 'Bad';
  statusPercent: number;
  fullName?: string;
  userName?: string;
}

export default function SpecialCommissionPage() {
  const { data: session } = useSession();
  const [selectedShop, setSelectedShop] = useState('');
  const [creditAmount, setCreditAmount] = useState<number>(0);
  const [shops, setShops] = useState<ShopData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [commissionRanges, setCommissionRanges] = useState<CommissionRange[]>([]);

  // Function to refresh shops data (extracted for reuse)
  const fetchShopsWithRealData = async () => {
    if (session?.user?.token) {
      try {
        setLoading(true);
        setError(null);
        
                  // Fetch users data
          const usersData = await DashboardService.getUsers(session.user.token);
          setUsers(usersData);
          
          console.log('All users data:', usersData);
          console.log('Current user from session:', session?.user?.user);
          
          // Get unique shops from users
          const uniqueShops = Array.from(new Set(usersData.map((u) => u.shopName).filter(Boolean)));
          console.log('Unique shops:', uniqueShops);
        
                 // Fetch real balance data for each shop/user
         const shopDataPromises = uniqueShops.map(async (shopName) => {
           const user = usersData.find(u => u.shopName === shopName);
           if (!user) return null;
           
           try {
             // Use the existing working endpoints
             const balanceData = await BalanceService.getUserBalance(session.user.token, user.id);
             const calculatedBalance = await BalanceService.getCalculatedBalance(session.user.token, user.id);
             
             console.log(`Balance data for user ${user.id} (${user.userName}):`, balanceData);
             console.log(`Calculated balance for user ${user.id} (${user.userName}):`, calculatedBalance);
             
             // Let's also try to get the current user's balance for comparison
             if (user.id === session?.user?.user?.id) {
               console.log(`This is the current user, trying getLatestTopupDetails...`);
               const currentUserBalance = await BalanceService.getLatestTopupDetails(session.user.token);
               console.log(`Current user balance details:`, currentUserBalance);
             }
             
             // Map the data correctly:
             // balanceData.balance is the credit amount (like balance.credit in balance page)
             // calculatedBalance.balance is the calculated balance (like balance.balance in balance page)
             const credit = balanceData.balance;
             const balance = calculatedBalance.balance;
             
             // Calculate status based on balance percentage
             const statusPercent = credit > 0 ? (balance / credit) * 100 : 0;
             let statusLabel: 'Excellent' | 'Good' | 'Bad' = 'Bad';
             if (statusPercent > 75) statusLabel = 'Excellent';
             else if (statusPercent > 25) statusLabel = 'Good';
             
             return {
               id: user.id,
               name: shopName,
               address: user.address || 'N/A', 
               percent: statusPercent,
               credit: credit,
               balance: balance,
               lastEdited: new Date().toLocaleString(),
               statusLabel,
               statusPercent,
               fullName: user.fullName,
               userName: user.userName,
             } as ShopData;
           } catch (balanceErr) {
             console.error(`Failed to fetch balance for user ${user.id}:`, balanceErr);
             // Return fallback data if balance fetch fails
             return {
               id: user.id,
               name: shopName,
               address: user.address || 'N/A',
               percent: 0,
               credit: 0,
               balance: 0,
               lastEdited: new Date().toLocaleString(),
               statusLabel: 'Bad' as const,
               statusPercent: 0,
               fullName: user.fullName,
               userName: user.userName,
             } as ShopData;
           }
         });
        
        const shopDataResults = await Promise.all(shopDataPromises);
        const validShopData = shopDataResults.filter((shop): shop is ShopData => shop !== null);
        
        setShops(validShopData);
      } catch (err) {
        console.error('Failed to fetch shops data:', err);
        setError('Failed to fetch shops data from backend');
      } finally {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    fetchShopsWithRealData();
  }, [session]);

  const addBalance = async () => {
    setError(null);
    setSuccess(null);
    if (!selectedShop || creditAmount <= 0) return;
    // Find userId for the selected shop
    const user = users.find(u => u.id === selectedShop);
    if (!user) {
      setError('User for selected shop not found.');
      return;
    }
    try {
      if (!session?.user?.token) throw new Error('No authentication token found');
      // Call the topup endpoint
      const response = await apiClient.authenticatedRequest('/balance/topup', session.user.token, {
        method: 'POST',
        params: { userId: user.id, balance: creditAmount },
      });
      let isSuccess = false;
      let message = '';
      if (response && typeof response === 'object') {
        if ('data' in response && response.data && typeof response.data === 'object') {
          isSuccess = (response.data as any).success;
          message = (response.data as any).message;
        } else {
          isSuccess = (response as any).success;
          message = (response as any).message;
        }
      }
      if (isSuccess) {
        setSuccess('Balance added successfully!');
        // Update local shop balance
        setShops((prev) =>
          prev.map((s) =>
            s.id === selectedShop
              ? {
                  ...s,
                  credit: s.credit + creditAmount,
                  balance: s.balance + creditAmount,
                  lastEdited: new Date().toLocaleString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                    hour: 'numeric',
                    minute: '2-digit',
                  }),
                }
              : s
          )
        );
        setCreditAmount(0);
        setSelectedShop('');
        // Refresh the shops data to show updated balance
        fetchShopsWithRealData();
      } else {
        setError(message || 'Failed to add balance');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to add balance');
    }
  };

  // Save commission for selected shop
  const saveCommission = async () => {
    setError(null);
    setSuccess(null);
    if (!selectedShop) {
      setError('Please select a shop.');
      return;
    }
    const user = users.find(u => u.id === selectedShop);
    if (!user) {
      setError('User for selected shop not found.');
      return;
    }
    if (!session?.user?.token) {
      setError('No authentication token found');
      return;
    }
    try {
      const result = await CommissionService.saveUserCommissions(session.user.token, user.id, commissionRanges);
      if (result.success) {
        setSuccess('Commission saved successfully!');
      } else {
        setError(result.message || 'Failed to save commission');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to save commission');
    }
  };

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="max-w-[1300px] mx-auto p-4 lg:p-6 flex flex-col lg:flex-row gap-4 lg:gap-6">
        {/* ADD BALANCE */}
        <div className="bg-white shadow rounded w-full lg:max-w-lg h-fit flex-shrink-0">
          <div className="px-4 py-3 border-b-2 border-blue-500 flex items-center font-semibold text-gray-800">
            <Grid3x3 size={16} className="mr-2" /> ADD BALANCE
          </div>
          <div className="p-4 sm:p-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Shop*
              </label>
              <select
                className="w-full rounded border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                value={selectedShop}
                onChange={(e) => setSelectedShop(e.target.value)}
              >
                <option value="">Select Shop</option>
                {shops.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Credit Amount
              </label>
              <input
                type="number"
                min="0"
                step="1"
                className="w-full rounded border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                value={creditAmount}
                onChange={(e) => setCreditAmount(+e.target.value)}
              />
            </div>
            <button
              onClick={addBalance}
              className="mt-2 px-4 py-2 bg-[#84c5ee] text-sm rounded hover:cursor-pointer hover:bg-[#84bdee]"
            >
              Add Balance
            </button>
          </div>
        </div>

        {/* SHOPS TABLE */}
        <div className="bg-white shadow rounded overflow-hidden flex-1 min-w-0">
          <div className="px-4 py-3 border-b-2 border-blue-500 flex items-center font-semibold text-gray-800">
            <Grid3x3 size={16} className="mr-2" /> SHOPS
          </div>
          <div className="p-2 sm:p-4">
            {loading ? (
              <div>Loading...</div>
            ) : error ? (
              <div className="text-red-500">{error}</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-xs sm:text-sm min-w-[800px]">
                <thead>
                  <tr className="bg-gray-100">
                    {[
                      '#',
                      'Name',
                      '%',
                      'Address',
                      'Credit',
                      'Balance',
                      'Last Edited',
                      'Status',
                      'Actions',
                    ].map((h) => (
                      <th
                        key={h}
                        className="border border-gray-200 px-1 py-2 text-center font-medium whitespace-nowrap"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {shops.map((s, index) => (
                    <tr key={s.id} className="even:bg-gray-50">
                      <td className="border border-gray-200 px-1 py-2 text-center whitespace-nowrap">{index + 1}</td>
                      <td className="border border-gray-200 px-1 py-2 whitespace-nowrap">{s.name}</td>
                                             <td className="border border-gray-200 px-1 py-2 text-center whitespace-nowrap">20</td>
                      <td className="border border-gray-200 px-1 py-2 whitespace-nowrap max-w-[120px] truncate" title={s.address}>{s.address}</td>
                      <td className="border border-gray-200 px-1 py-2 text-center whitespace-nowrap">{s.credit}</td>
                      <td className="border border-gray-200 px-1 py-2 text-center whitespace-nowrap">{s.balance}</td>
                      <td className="border border-gray-200 px-1 py-2 whitespace-nowrap text-xs">{s.lastEdited}</td>
                      <td className="border border-gray-200 px-1 py-2">
                        <span
                          className={`inline-block px-2 text-xs font-bold rounded ${
                            s.statusLabel === 'Excellent'
                              ? 'bg-green-500'
                              : s.statusLabel === 'Good'
                              ? 'bg-yellow-400'
                              : 'bg-red-500'
                          }`}
                        >
                          {s.statusLabel}
                        </span>{' '}
                        ({s.statusPercent.toFixed(2)}%)
                      </td>
                      <td className="border border-gray-200 px-2 py-2 text-center whitespace-nowrap">
                        <Link
                          href={`/specialcategorie/edit/${s.id}`}
                          className="inline-block bg-yellow-400 hover:bg-yellow-500 p-1 rounded"
                        >
                          <Edit className="h-3 w-3" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
