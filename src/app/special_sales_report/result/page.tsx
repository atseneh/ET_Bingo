/* eslint-disable no-unused-vars, @typescript-eslint/no-unused-vars */
"use client"
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { useSession } from 'next-auth/react';
import { useEffect, useState } from 'react';
import { SalesService } from '@/services/sales.service';

// Define the type for the admin sales report response
interface AdminSalesReport {
  salesReport: {
    userName: string;
    numberOfGames: number;
    totalCommission: number;
    totalBalanceTransaction: number;
  };
  users?: Array<{ id: string; userName: string }>;
}

function SalesReportContent() {
  const params = useSearchParams();
  const from = params.get("from")!;
  const upto = params.get("upto")!;
  const username = params.get("username")!;
  const { data: session } = useSession();
  const [report, setReport] = useState<AdminSalesReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchReport = async () => {
      if (!session?.user?.token || !from || !upto || !username) return;
      setLoading(true);
      setError(null);
      try {
        const data = await SalesService.getAdminSalesReport(session.user.token, from, upto, username);
        setReport(data);
      } catch (err: any) {
        setError(err.message || 'Failed to fetch admin sales report');
      } finally {
        setLoading(false);
      }
    };
    fetchReport();
  }, [session, from, upto, username]);

  if (loading) return <div>Loading...</div>;
  if (error) return <div className="text-red-500">{error}</div>;
  if (!report) return <div>No report data found.</div>;

  const sales = report.salesReport;
  const users = report.users || [];

  return (
    <div className="min-h-screen bg-white">
      <div className="mx-auto max-w-[1000px] p-6">
        {/* Header box */}
        <div className="border border-gray-400">
          <div className="text-center text-4xl py-4 font-semibold">
            Black Bingo - Sales Report
          </div>
          <div className="border-t border-gray-400 text-center py-2 text-sm">
            {`${from} TILL DATE ${upto}`}
          </div>
        </div>

        {/* Data Table */}
        <table className="w-full border-collapse border border-gray-400 text-sm mt-6">
          <thead>
            <tr className="bg-gray-100">
              {["#", "User Name", "Games", "Total Commission", "Total Balance Transaction"].map(
                (h) => (
                  <th
                    key={h}
                    className="border border-gray-400 px-4 py-2 text-left font-medium"
                  >
                    {h}
                  </th>
                )
              )}
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="border border-gray-400 px-4 py-2">1</td>
              <td className="border border-gray-400 px-4 py-2">{sales.userName}</td>
              <td className="border border-gray-400 px-4 py-2">{sales.numberOfGames}</td>
              <td className="border border-gray-400 px-4 py-2">{sales.totalCommission?.toLocaleString()} ETB</td>
              <td className="border border-gray-400 px-4 py-2">{sales.totalBalanceTransaction?.toLocaleString()} ETB</td>
            </tr>
          </tbody>
        </table>

        {/* Users List */}
        {/* {users.length > 0 && (
          <div className="mt-8">
            <div className="font-semibold mb-2">Users in this report:</div>
            <ul className="list-disc ml-6">
              {users.map((u: any) => (
                <li key={u.id}>{u.userName}</li>
              ))}
            </ul>
          </div>
        )} */}
      </div>
    </div>
  );
}

export default function SalesReportPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white flex items-center justify-center">Loading report...</div>}>
      <SalesReportContent />
    </Suspense>
  );
}