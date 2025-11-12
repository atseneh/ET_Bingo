// app/users/page.tsx
"use client";

import Link from "next/link";
import Navbar from "@/components/Navbar";
import { Grid3x3, Pencil } from "lucide-react";
import { useUsers } from "@/hooks/useUsers";
import { useAllUsersSales } from "@/hooks/useAllUsersSales";
import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { apiClient } from "@/lib/api-client";
import { UserSalesResponse } from "@/services/sales.service";

export default function UsersPage() {
  const { users, isLoading, error } = useUsers();
  const { data: session } = useSession();
  
  // Get current date for sales data fetching
  const currentDate = new Date().toISOString().split('T')[0];
  const { data: salesData, isLoading: salesLoading } = useAllUsersSales(currentDate);
  
  // State to store historical sales data for users without today's data
  const [historicalSalesData, setHistoricalSalesData] = useState<{[userId: string]: string}>({});
  const [isLoadingHistorical, setIsLoadingHistorical] = useState(false);

  // Function to fetch historical sales data for users without today's data
  const fetchHistoricalData = async () => {
    if (!session?.user?.token || !users.length) return;
    
    setIsLoadingHistorical(true);
    const historicalData: {[userId: string]: string} = {};
    
    // Get users who don't have today's sales data
    const usersWithoutTodayData = users.filter(user => 
      !salesData?.find(userSales => userSales.user.id === user.id)
    );
    
    // For each user without today's data, check the last 30 days
    for (const user of usersWithoutTodayData) {
      let latestDate = '';
      
      // Check last 30 days
      for (let i = 1; i <= 30; i++) {
        const checkDate = new Date();
        checkDate.setDate(checkDate.getDate() - i);
        const dateString = checkDate.toISOString().split('T')[0];
        
        try {
          const salesResp = await apiClient.authenticatedRequest<UserSalesResponse>('/dashboard/sales', session.user.token, {
            params: { userId: user.id, date: dateString },
          });
          
          const details = salesResp?.data?.details || [];
          if (details.length > 0) {
            // Find the most recent dateTime from this day's sales
            const latestSale = details.reduce((latest, current) => {
              const latestDate = new Date(latest.dateTime);
              const currentDate = new Date(current.dateTime);
              return currentDate > latestDate ? current : latest;
            });
            latestDate = latestSale.dateTime;
            break; // Found data for this user, stop checking further back
          }
        } catch (err) {
          // Continue to next date if this one fails
          continue;
        }
      }
      
      if (latestDate) {
        historicalData[user.id] = latestDate;
      }
    }
    
    setHistoricalSalesData(historicalData);
    setIsLoadingHistorical(false);
  };

  // Fetch historical data when sales data is loaded and we have users
  useEffect(() => {
    if (!salesLoading && salesData && users.length > 0) {
      fetchHistoricalData();
    }
  }, [salesLoading, salesData, users, session]);

  // Function to get the latest login date for a user from sales data
  const getLatestLoginDate = (userId: string): string => {
    // First check today's sales data
    if (salesData && salesData.length > 0) {
      const userSales = salesData.find(userSales => userSales.user.id === userId);
      if (userSales && userSales.sales.length > 0) {
        // Find the most recent dateTime from all sales
        const latestSale = userSales.sales.reduce((latest, current) => {
          const latestDate = new Date(latest.dateTime);
          const currentDate = new Date(current.dateTime);
          return currentDate > latestDate ? current : latest;
        });
        
        // Format the date and time
        const date = new Date(latestSale.dateTime);
        return date.toLocaleString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
          hour: 'numeric',
          minute: '2-digit',
          second: '2-digit',
          hour12: true
        });
      }
    }
    
    // If no today's data, check historical data
    if (historicalSalesData[userId]) {
      const date = new Date(historicalSalesData[userId]);
      return date.toLocaleString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
        second: '2-digit',
        hour12: true
      });
    }
    
    return '-';
  };

  return (
    <div className="min-h-screen ">
      <Navbar />

      <div className="m-8 max-w-[1300px] md:p-6 pt-2 bg-white shadow rounded">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-blue-500 p-3 ">
          <div className="px-4 py-3  flex items-center font-semibold text-gray-800">
            <Grid3x3 size={16} className="mr-2" /> USERS
          </div>
          <Link href="/specialusers/new">
            <button className="px-4 py-2 bg-blue-400 hover:bg-blue-500  rounded">
              ADD NEW USER
            </button>
          </Link>
        </div>

        {/* Table */}
        <div className="overflow-auto p-4">
          <div className="min-w-[1000px]"> 
            {isLoading ? (
              <div>Loading...</div>
            ) : error ? (
              <div className="text-red-500">{error}</div>
            ) : (
              <table className="w-full table-fixed border-collapse text-sm">
                <thead>
                  <tr className="bg-gray-100">
                    <th className="w-8 border border-gray-200 px-3 py- text-left font-medium">#</th>
                    <th className="border border-gray-200 px-4 py- text-left font-medium">Name</th>
                    <th className="border border-gray-200 px-4 py- text-left font-medium">Username</th>
                    <th className="border border-gray-200 px-4 py- text-left font-medium">Shop</th>
                    <th className="border border-gray-200 px-4 py- text-left font-medium">Phone</th>
                    <th className="w-24 border border-gray-200 px-4 py- text-left font-medium">User Role</th>
                    <th className="w-24 border border-gray-200 px-4 py- text-left font-medium">Status</th>
                    <th className="border border-gray-200 px-4 py- text-left font-medium">Last Login</th>
                    <th className="w-20 border border-gray-200 px-4 py- text-left font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u, index) => (
                    <tr key={u.id} className="even:bg-white odd:bg-gray-50">
                      <td className="border border-gray-200 px-3 py-">{index + 1}</td>
                      <td className="border border-gray-200 px-4 py-">{u.fullName ?? ''}</td>
                      <td className="border border-gray-200 px-4 py-">{u.userName ?? ''}</td>
                      <td className="border border-gray-200 px-4 py-">{u.shopName ?? ''}</td>
                      <td className="border border-gray-200 px-4 py-">{u.phoneNumber ?? ''}</td>
                      <td className="border border-gray-200 px-4 py-">{u.isAdmin ? 'Admin' : 'User'}</td>
                      <td className="border border-gray-200 px-4 py-">
                        <span
                          className={`inline-block px-2 py-1 text-xs font-semibold rounded ${
                            u.isActive
                              ? "bg-green-500 text-white"
                              : "bg-red-500 text-white"
                          }`}
                        >
                          {u.isActive ? 'Active' : 'Deactivated'}
                        </span>
                      </td>
                      <td className="border border-gray-200 px-4 py-">
                        {salesLoading || isLoadingHistorical ? 'Loading...' : getLatestLoginDate(u.id)}
                      </td>
                      <td className="border border-gray-200 px-4 py-">
                        <Link href={`/specialusers/edit/${u.id}`}>
                          <div className="inline-flex p-1 bg-yellow-400 hover:bg-yellow-500 rounded cursor-pointer">
                            <Pencil className="w-4 h-4 text-white" />
                          </div>
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
