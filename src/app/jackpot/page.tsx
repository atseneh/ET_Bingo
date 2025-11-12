// app/jackpot/page.tsx
"use client";

import { useState } from "react";
import Navbar from "@/components/Navbar";
import { Gift } from "lucide-react";
import { useJackpot } from "@/hooks/useJackpot";
import { JackpotTransaction } from "@/services/dashboard.service";

function getTodayDateString(): string {
  const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, '0');
  const dd = String(today.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function formatDateTime(dateTime: string): string {
  if (!dateTime) return '';
  const date = new Date(dateTime);
  return date.toLocaleString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).replace(" at", ",");
}

export default function JackpotPage() {
  const [date, setDate] = useState<string>(getTodayDateString());
  const [fetchTrigger, setFetchTrigger] = useState(0);

  // Use custom hook to fetch jackpot data
  const { transactions, loading, error, totalAmount } = useJackpot(date, fetchTrigger);

  return (
    <div className="min-h-screen">
      <Navbar />

      <div className="ml-5 max-w-[1300px] md:p-6 pt-2">
        {/* Header */}
        <div className="bg-white shadow rounded-t px-4 py-4 w-full border-b-2 border-blue-500 font-semibold text-md flex items-start justify-between">
          <div className="flex items-center">
            <Gift size={16} className="mr-2" /> JACKPOT - TODAY SALES
          </div>
          <div className="flex items-center space-x-3">
            <span className="text-sm text-gray-700 font-bold">
              {totalAmount.toFixed(2)}-(ETB)
            </span>

            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="h-10 rounded border border-gray-300 bg-white px-2 text-sm text-gray-800 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
            <button
              className="h-10 rounded border border-gray-300 bg-gray-100 px-3 text-sm font-medium text-gray-700 hover:bg-gray-200"
              onClick={() => setFetchTrigger((v) => v + 1)}
            >
              Fetch
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto border-l border-r border-b rounded-b bg-white p-4 pb-7">
          <div className="min-w-[1000px]">
            <table className="w-full table-fixed border-collapse text-center">
              <thead>
                <tr className="text-center text-sm text-gray-600">
                  <th className="w-16 border border-gray-200 px-4 py-3">#</th>
                  <th className="border border-gray-200 px-4 py-3">Date Time</th>
                  <th className="border border-gray-200 px-4 py-3">Shop Name</th>
                  <th className="border border-gray-200 px-4 py-3">Price</th>
                  <th className="border border-gray-200 px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-gray-500">Loading...</td>
                  </tr>
                ) : error ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-red-500">{error}</td>
                  </tr>
                ) : transactions.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-gray-500">No jackpot transactions found for this date.</td>
                  </tr>
                ) : (
                  transactions.map((transaction, idx) => (
                    <tr
                      key={transaction.id || idx}
                      className={idx % 2 === 0 ? "bg-gray-50" : "bg-white"}
                    >
                      <td className="border border-gray-200 px-4 py-3 text-sm text-gray-700">
                        {idx + 1}
                      </td>
                      <td className="border border-gray-200 px-4 py-3 text-sm text-gray-700">
                        {formatDateTime(transaction.dateTime)}
                      </td>
                      <td className="border border-gray-200 px-4 py-3 text-sm text-gray-700">
                        {transaction.shopName}
                      </td>
                      <td className="border border-gray-200 px-4 py-3 text-sm text-gray-700">
                        {transaction.price}
                      </td>
                      <td className={`border border-gray-200 px-4 py-3 text-sm font-bold ${
                        transaction.status === "Deposit" 
                          ? "bg-green-600 text-black" 
                          : "bg-red-600 text-black"
                      }`}>
                        {transaction.status}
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

