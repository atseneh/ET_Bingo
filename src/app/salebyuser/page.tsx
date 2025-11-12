// app/sales/page.tsx
"use client";

import { useState, useEffect } from "react";
import Navbar from "@/components/Navbar";
import { Grid3x3 } from "lucide-react";
import { DashboardService } from "@/services/dashboard.service";
import { getSession } from "next-auth/react";

interface Sale {
  userId: string;
  userName: string;
  winningAmount: number;
  amount: number;
  dateTime: string;
  startedTime: string;
  endedTime?: string | null;
  shopName: string;
  onCall: number;
  noCards: number;
  price: number;
  collected: number;
  commission: number;
  totalCommission: number;
}

function getTodayDateString(): string {
  const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, '0');
  const dd = String(today.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

// Helper to format date string to 'YYYY-MM-DD HH:mm:ss'
function formatDateTime(dateTime: string | undefined | null): string {
  if (!dateTime) return '';
  // Remove trailing tab or whitespace
  const clean = dateTime.trim();
  // Split at 'T'
  const [date, time] = clean.split('T');
  if (!date || !time) return clean;
  // Remove milliseconds and anything after '.' or 'Z'
  const timePart = time.split(/[.Z]/)[0];
  return `${date} ${timePart}`;
}

export default function SalesPage() {
  const [date, setDate] = useState<string>(getTodayDateString());
  const [sales, setSales] = useState<Sale[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [fetchTrigger, setFetchTrigger] = useState(0);

  // Calculate total sales for the current date
  const totalSales = sales.reduce((sum, sale) => sum + sale.commission, 0);

  useEffect(() => {
    const fetchSales = async () => {
      setLoading(true);
      setError(null);
      try {
        const session = await getSession();
        const token = session?.user.token;
        const userId = session?.user.id;
        console.log('userId:', userId, 'date:', date);
        if (!token || !userId || !date) {
          setSales([]);
          setLoading(false);
          return;
        }
        const response = await DashboardService.getSalesData(token, {
          userId,
          date,
          filterType: "topup",
        });
        console.log('API response 2:', response.data.details);
        let details: Sale[] = [];
        if (response && Array.isArray(response.data.details)) {
          details = response.data.details;
        } else {
          console.error('Unexpected API response structure', response);
        }
        setSales(Array.isArray(details) ? details : []);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to fetch sales data");
        setSales([]);
      } finally {
        setLoading(false);
      }
    };
    fetchSales();
  }, [date, fetchTrigger]);

  return (
    <div className="min-h-screen ">
      <Navbar />

      <div className="ml-5 max-w-[1300px] md:p-6 pt-2">
        {/* Header */}
        
        <div className="bg-gray-100 shadow rounded px-4 py-4 w-full border-b border-blue-500 font-semibold text-md flex items-start justify-between">
          <div className="flex items-center">
            <Grid3x3 size={16} className="mr-2" /> TODAY SALES
          </div>
          <div className="flex items-center space-x-3">
            <span className="text-sm text-gray-700">{totalSales.toFixed(2)}-(ETB)</span>

            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="h-12 rounded border border-gray-300 bg-white px-2 text-sm text-gray-800 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
            <button
              className="h-8 rounded border border-gray-300 bg-gray-100 px-3 text-sm font-medium text-gray-700 hover:bg-gray-200"
              onClick={() => setFetchTrigger((v) => v + 1)}
            >
              Fetch
            </button>
          </div>
        </div>

        {/* Table */}
    <div className="overflow-x-auto border-l border-r border-b rounded-b bg-white p-4 pb-7">
  <div className="min-w-[1000px]"> {/* Adjust this min-width as needed */}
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
            <th
              key={col}
              className="border border-gray-200 py-3"
            >
              {col}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {loading ? (
          <tr><td colSpan={10}>Loading...</td></tr>
        ) : error ? (
          <tr><td colSpan={10} className="text-red-500">{error}</td></tr>
        ) : sales.length === 0 ? (
          <tr><td colSpan={10}>No sales data found.</td></tr>
        ) : sales.map((row, idx) => (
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
              {row.collected.toFixed(2)}
            </td>
            <td className="border border-gray-200 px-4 py-3 text-sm text-gray-700">
              {row.commission.toFixed(2)}
            </td>
            <td className="border border-gray-200 px-4 py-3 text-sm text-gray-700">
              {row.userName}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
</div>
      </div>
    </div>
  );
}
