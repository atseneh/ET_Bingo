/* eslint-disable no-unused-vars, @typescript-eslint/no-unused-vars */
"use client";

import { useState, useEffect } from "react";
import Navbar from "@/components/Navbar";
import { Grid3x3 } from "lucide-react";
import Link from "next/link";
import { useSalesSummary } from "@/hooks/useSalesSummary";
import { useSalesDetailPrefetch } from "@/hooks/useSalesDetailPrefetch"; // New hook

export default function SalesByUserPage() {
  const today = new Date().toISOString().slice(0, 10);
  const [date, setDate] = useState(today);
  const { data: allUserSales, isLoading: loading, error } = useSalesSummary(date);
  
  // ✅ Start prefetching ALL user details immediately when main data loads
  useSalesDetailPrefetch(date, allUserSales);

  const [metrics, setMetrics] = useState<string>("");
 
  useEffect(() => {
    if (!loading && allUserSales.length > 0) {
      const totalGames = allUserSales
        .reduce((sum, r) => sum + r.games, 0)
        .toLocaleString();
      const totalComm = allUserSales
        .reduce((sum, r) => sum + r.totalCommission, 0)
        .toLocaleString();
      const totalAmt = (
        allUserSales.reduce((sum, r) => sum + r.totalCommission, 0) * 8
      ).toLocaleString();
      setMetrics(`${totalGames} / ${totalComm} / ${totalAmt}-(ETB)`);
    } else {
      setMetrics("");
    }
  }, [allUserSales, loading]);

  return (
    <div className="min-h-screen">
      <Navbar />

      <div className="ml-5 max-w-[1300px] p-6">
        {/* Header */}
        <div className="bg-white shadow rounded-t px-4 py-3 flex items-center justify-between border-b-2 border-blue-500 text-sm font-semibold text-gray-800">
          <div className="flex items-center">
            <Grid3x3 size={16} className="mr-2" />
            {date} SALES
          </div>

          <div className="flex items-center space-x-3">
            <span className="text-sm">{metrics}</span>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="h-8 w-36 rounded border border-gray-300 bg-white px-2 text-sm text-gray-800 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
            <button
              onClick={() => setDate(date)}
              className="h-8 px-3 bg-gray-100 rounded border border-gray-300 text-sm hover:bg-gray-200"
            >
              Fetch
            </button>
          </div>
        </div>

        {/* Table Section */}
        <div className="overflow-x-auto border-l border-r border-b rounded-b bg-white p-4 pb-7">
          <div className="min-w-[1000px]">
            {loading ? (
              <div className="text-center py-8 text-gray-500">Loading data...</div>
            ) : error ? (
              <div className="text-red-500 text-center py-8">{error}</div>
            ) : allUserSales.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                No users have played games on {date}
              </div>
            ) : (
              <table className="w-full table-fixed border-collapse text-center text-sm">
                <thead>
                  <tr>
                    <th style={{ width: "5%" }} className="border border-gray-200 font-bold">
                      #
                    </th>
                    {[
                      "Date",
                      "Shop Name",
                      "Games",
                      "Total Commission",
                      "Total Percent",
                      "By",
                      "Actions",
                    ].map((h) => (
                      <th
                        key={h}
                        className="border border-gray-200 px-4 py-2 font-bold"
                        style={{ width: "15%" }}
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {allUserSales.map((row, idx) => (
                    <tr
                      key={row.userId}
                      className={idx % 2 === 1 ? "bg-gray-50" : "bg-white"}
                    >
                      <td className="border border-gray-200 py-2">{idx + 1}</td>
                      <td className="border border-gray-200 px-4 py-2">{date}</td>
                      <td className="border border-gray-200 px-4 py-2">{row.shopName}</td>
                      <td className="border border-gray-200 px-4 py-2">
                        {row.games.toLocaleString()}
                      </td>
                      <td className="border border-gray-200 px-4 py-2">
                        {row.totalCommission.toLocaleString()}
                      </td>
                      <td className="border border-gray-200 px-4 py-2">
                        {0}
                      </td>
                      <td className="border border-gray-200 px-4 py-2">{row.fullName}</td>
                      <td className="border border-gray-200 px-4 py-2">
                        <Link 
                          href={`/salebyspecial/${date}/${row.userId}`}
                          className="px-2 py-1 bg-yellow-500 text-xs rounded text-white hover:bg-yellow-600 transition-colors"
                        >
                          Detail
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