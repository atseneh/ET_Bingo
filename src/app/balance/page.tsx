// app/balance/page.tsx
"use client";

import Navbar from "@/components/Navbar";
import { Grid3x3 } from "lucide-react";
import { useBalance } from "@/hooks/useBalance";

export default function BalancePage() {
  const { balance, isLoading, error } = useBalance();

  const getStatus = (percentage: number) => {
    if (percentage > 75) return "Good";
    if (percentage > 25) return "Warning";
    return "Bad";
  };

  return (
    <div className="min-h-screen ">
      <Navbar />

      <div className=" ml-5  max-w-[1300px] md:p-6 pt-2 pr-1">
        {/* Header */}
        <div className="bg-white shadow rounded-t px-4 py-4 flex items-start justify-between border-b-2 border-blue-500">
          <div className="flex items-center text-md font-semibold text-gray-800">
            <Grid3x3 size={16} className="mr-2" /> BALANCE
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto border-l border-r border-b rounded-b bg-white p-4 pb-7">
          <div className="min-w-[1000px]">
            {isLoading ? (
              <div>Loading...</div>
            ) : error ? (
              <div className="text-red-500">{error}</div>
            ) : balance ? (
              
              <table className="w-full table-fixed border-collapse text-center">
                <thead>
                  <tr className=" text-sm text-gray-600">
                    <th className="w-8 border border-gray-200 px-2 py-3">#</th>
                    {[
                      "Name",
                      "User Name",
                      "Shop Name",
                      "Credit",
                      "Balance",
                      "Percent",
                      "Status",
                      "Last Edited Date",
                    ].map((col) => (
                      <th
                        key={col}
                        className="border border-gray-200 px-4 py-3"
                      >
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr className={"bg-gray-50"}>
                    <td className="w-8 border border-gray-200 px-2  text-sm text-gray-700">
                      1
                    </td>
                    <td className="border border-gray-200 px-4  text-sm text-gray-700">
                      {balance.fullName}
                    </td>
                    <td className="border border-gray-200 px-4  text-sm text-gray-700">
                      {balance.userName}
                    </td>
                    <td className="border border-gray-200 px-4  text-sm text-gray-700">
                      {balance.shopName}
                    </td>
                    <td className="border border-gray-200 px-4  text-sm text-gray-700">
                      {balance.credit?.toLocaleString?.() ?? balance.credit}
                    </td>
                    <td className="border border-gray-200 px-4  text-sm text-gray-700">
                      {balance.balance?.toLocaleString?.(undefined, {
                        minimumFractionDigits: 1,
                        maximumFractionDigits: 1,
                      }) ?? balance.balance}
                    </td>
                    <td className="border border-gray-200 px-4  text-sm text-gray-700">
                      {balance.percentage}
                    </td>
                    <td className="border border-gray-200 px-4  text-sm">
                      <span
                        className={`inline-block px-1 text-xs font-semibold ${
                          getStatus(balance.status) === "Good"
                            ? "bg-[#8bc34a]"
                            : getStatus(balance.status) === "Warning"
                            ? "bg-yellow-100 text-yellow-800"
                            : "bg-red-100 text-red-800"
                        }`}
                      >
                        {getStatus(balance.status)}
                      </span>{" "}
                      <span className="text-gray-600">
                        ({balance.status.toFixed(2)}%)
                      </span>
                    </td>
                    <td className="border border-gray-200 px-4  text-sm text-gray-700">
                      {new Date(balance.lastTopUpDate).toLocaleString()}
                    </td>
                  </tr>
                </tbody>
              </table>
            ) : (
              <div>No balance data found.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
