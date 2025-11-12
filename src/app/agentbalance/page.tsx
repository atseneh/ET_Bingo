// app/agent/balance/page.tsx
"use client";

import { useState, useEffect } from "react";
import Navbar from "@/components/Navbar";
import { Grid3x3, Funnel } from "lucide-react";
import { BalanceService } from "@/services/balance.service";
import { getSession } from "next-auth/react";
import { TransactionsFilters } from "./filters";
import type { Transaction } from "@/lib/transactionsData";

export default function AgentBalancePage() {
  const [showFilters, setShowFilters] = useState(false);
  const [balance, setBalance] = useState<number | null>(null);
  const [calculatedBalance, setCalculatedBalance] = useState<number | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchBalance = async () => {
      try {
        const session = await getSession();
        const token = session?.user.token;
        const userId = session?.user.user?.id;
        if (!token || !userId) throw new Error("No authentication token found");
        const result = await BalanceService.getUserBalance(token, userId);
        setBalance(result.balance);
        // Fetch calculated balance
        const calc = await BalanceService.getCalculatedBalance(token, userId);
        setCalculatedBalance(calc.balance);
        setTransactions([]); // No backend data for transactions
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to fetch balance");
        setBalance(null);
        setCalculatedBalance(null);
        setTransactions([]);
      } finally {
        setLoading(false);
      }
    };
    fetchBalance();
  }, []);

  // dummy filter callbacks
  const applyFilters = () => {
    setShowFilters(false);
  };
  const resetFilters = () => {
    setTransactions([]);
    setShowFilters(false);
  };

  return (
    <div className="min-h-screen ">
      <Navbar />

      <div className="ml-6 max-w-[1300px] p-6 grid md:flex gap-6">
        {/* Agent Balance */}
        <div className="bg-white shadow rounded w-full max-w-md h-fit">
          <div className="px-4 py-3 border-b-2 border-blue-500 flex items-center font-semibold text-gray-800">
            <Grid3x3 size={16} className="mr-2" /> AGENT BALANCE
          </div>
          <div className="divide-y divide-gray-200 p-4 space-y-4 text-sm">
            <div className="border p-3">
              {loading ? (
                <div>Loading...</div>
              ) : error ? (
                <div className="text-red-500">{error}</div>
              ) : balance ? (
                <>
                  <div className="pb-4 border-b">
                    <div className="text-gray-700">Current Balance</div>
                    <div className="text-lg font-medium">${balance.toFixed?.(2) ?? balance}</div>
                  </div>
                  <div className="py-4 border-b">
                    <div className="text-gray-700">Credited Balance</div>
                    <div className="text-lg font-medium">${balance.toFixed?.(2) ?? balance}</div>
                  </div>
                  <div className="py-4 border-b">
                    <div className="text-gray-700">Calculated Balance</div>
                    <div className="text-lg font-medium">${calculatedBalance?.toFixed?.(2) ?? calculatedBalance}</div>
                  </div>
                  <div className="pt-4 ">
                    <div className="text-gray-700">Last Updated</div>
                    <div className="text-sm text-gray-600">{new Date().toLocaleString()}</div>
                  </div>
                </>
              ) : null}
            </div>
          </div>
        </div>

        {/* Transactions */}
        <div className="bg-white shadow rounded flex flex-col w-full">
          <div className="px-4 py-3 border-b-2 border-blue-500 flex items-center justify-between font-semibold text-gray-800">
            <div className="flex items-center">
              <Grid3x3 size={16} className="mr-2" /> TRANSACTIONS
            </div>
            <button
              onClick={() => setShowFilters((f) => !f)}
              className="flex items-center gap-1 px-3 py-1 bg-blue-600 text-sm rounded hover:bg-blue-500"
            >
              <Funnel size={14} fill="true" /> Filters
            </button>
          </div>

          {showFilters && (
            <div className="p-4 border-b border-gray-200">
              <TransactionsFilters
                onApply={applyFilters}
                onReset={resetFilters}
              />
            </div>
          )}

          <div className="p-4 flex-1 overflow-x-auto">
            <div className="text-sm mb-2">
              Showing {transactions.length} transactions
            </div>
            
            <div className="min-w-[1000px]"> 
            {loading ? (
              <div>Loading...</div>
            ) : error ? (
              <div className="text-red-500">{error}</div>
            ) : (
              <table className="w-full table-fixed border-collapse text-sm">
                <thead>
                  <tr className="bg-gray-50">
                    {[
                      "#","Date/Time","Type","Amount","Previous Balance",
                      "New Balance","Description"
                    ].map((h) => (
                      <th
                        key={h}
                        className="border border-gray-200 px-3 py-2 text-left font-medium"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {transactions.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="text-center text-gray-400 py-4">No transactions available</td>
                    </tr>
                  ) : (
                    transactions.map((tx, idx) => (
                      <tr key={tx.id || idx} className={idx % 2 ? "bg-white" : "bg-gray-50"}>
                        <td className="border border-gray-200 px-3 py-2 w-8">{idx + 1}</td>
                        <td className="border border-gray-200 px-3 py-2">{tx.dateTime}</td>
                        <td className="border border-gray-200 px-3 py-2">{tx.type}</td>
                        <td className="border border-gray-200 px-3 py-2">
                          {tx.amount < 0 ? "-" : "+"}${Math.abs(tx.amount).toFixed?.(2) ?? tx.amount}
                        </td>
                        <td className="border border-gray-200 px-3 py-2">${tx.previousBalance?.toFixed?.(2) ?? tx.previousBalance}</td>
                        <td className="border border-gray-200 px-3 py-2">${tx.newBalance?.toFixed?.(2) ?? tx.newBalance}</td>
                        <td className="border border-gray-200 px-3 py-2">{tx.description}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            )}
            </div>
            <div className="mt-3 flex justify-end space-x-3 text-sm text-gray-600">
              <button className="hover:underline">First</button>
              <button className="hover:underline">Previous</button>
              <button className="hover:underline">Next</button>
              <button className="hover:underline">Last</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
