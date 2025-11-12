// app/report/result/page.tsx
"use client"
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { useSalesReport } from "@/hooks/useSalesReport";

function ReportResultContent() {
  const params = useSearchParams();
  const from = params.get("from");
  const to = params.get("to");

  const { report, isLoading, error } = useSalesReport(from, to);

  const fmt = (iso: string) =>
    new Date(iso).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });

  if (isLoading) {
    return <div>Loading report...</div>;
  }

  if (error) {
    return <div className="text-red-500">{error}</div>;
  }

  if (!report) {
    return <div>No report data available for the selected dates.</div>;
  }

  return (
    <div className="min-h-screen bg-white pt-10">
      <main className="max-w-5xl mx-auto">
        {/* Report Header */}
        <table className="w-full table-fixed border-collapse text-center">
          <thead>
            <tr>
              <th
                colSpan={4}
                className="bg-gray-100 text-4xl font-semibold py-4 border border-black"
              >
                Black Bingo – Sales Report
              </th>
            </tr>
            <tr>
              <th colSpan={4} className="py-2 text-sm border border-black">
                {from && fmt(from).toUpperCase()} TILL DATE {to && fmt(to).toUpperCase()}
              </th>
            </tr>
          </thead>
        </table>

        {/* Data Table */}
        <table className="w-full table-fixed border-collapse text-center mt-6">
          <thead>
            <tr className="bg-gray-100 text-sm font-semibold">
              <th className="w-1/4 border border-black py-2">User Name</th>
              <th className="w-1/6 border border-black py-2">Games</th>
              <th className="w-1/3 border border-black py-2">Total Balance Transaction</th>
              <th className="w-1/4 border border-black py-2">Total Commission</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="border border-black py-3">{report.userName}</td>
              <td className="border border-black py-3">{report.numberOfGames}</td>
              <td className="border border-black py-3">${report.totalBalanceTransaction.toLocaleString()}</td>
              <td className="border border-black py-3">${report.totalCommission.toLocaleString()}</td>
            </tr>
          </tbody>
        </table>
      </main>
    </div>
  );
}

export default function ReportResultPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <ReportResultContent />
    </Suspense>
  );
}