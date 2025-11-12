/* eslint-disable no-unused-vars, @typescript-eslint/no-unused-vars */
"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import Navbar from "@/components/Navbar";
import { useUsers } from '@/hooks/useUsers';

export default function ReportFormPage() {
  const router = useRouter();
  const [from, setFrom] = useState("");
  const [upto, setUpto] = useState("");
  const [username, setUsername] = useState("");
  const { users, isLoading: usersLoading } = useUsers();

  const generate = () => {
    router.push(
      `/special_sales_report/result?from=${encodeURIComponent(from)}&upto=${encodeURIComponent(upto)}&username=${encodeURIComponent(username)}`
    );
  };

  return (
    <div className="min-h-screen">
      <Navbar />

      <div className="max-w-[800px] p-6">
        <div className="bg-white shadow rounded w-full max-w-2xl">
          <div className="p-3 space-y-4">
            {/* From */}
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">
                From
              </label>
              <input
                type="date"
                value={from}
                onChange={(e) => setFrom(e.target.value)}
                placeholder="mm / dd / yyyy"
                className="w-full rounded border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>

            {/* Upto */}
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">
                Upto
              </label>
              <input
                type="date"
                value={upto}
                onChange={(e) => setUpto(e.target.value)}
                placeholder="mm / dd / yyyy"
                className="w-full rounded border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>

            {/* Username */}
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">
                Username (Shop)
              </label>
              <select
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full rounded border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
              >
                <option value="">Select User</option>
                {users.map((u) => (
                  <option key={u.id} value={u.userName}>
                    {u.userName} ({u.shopName})
                  </option>
                ))}
              </select>
            </div>

            {/* Button */}
            <button
              onClick={generate}
              className="px-4 py-2 bg-blue-300  text-sm rounded hover:bg-blue-600"
            >
              Generate Report
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
