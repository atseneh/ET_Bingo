// app/report/page.tsx
"use client";

import { useState } from "react";
import Navbar from "@/components/Navbar";
// import { Calendar } from "lucide-react";
import { useRouter } from "next/navigation";

export default function ReportPage() {
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
   const router = useRouter();

  const generateReport = () => {
    // TODO: fetch + display the report for [fromDate…toDate]
   router.push(`/user_sales_report/result?from=${fromDate}&to=${toDate}`);
  };

  return (
    <div className="min-h-screen ">
      <Navbar />

      <main className="max-w-2xl  p-6 ml-10">
        <div className="bg-white shadow rounded-sm p-6 ">
          <div className="grid grid-cols-1 gap-6 ">
            {/* From */}
            <div>
              <label
                htmlFor="from"
                className="block text-sm font-bold text-gray-700 mb-1"
              >
                From
              </label>
              <div className="relative">
                <input
                  id="from"
                  type="date"
                  value={fromDate}
                  onChange={(e) => setFromDate(e.target.value)}
                  placeholder="mm/dd/yyyy"
                  className="block w-full border border-gray-300 py-2  pl-3 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                />
              
              </div>
            </div>

            {/* To */}
            <div>
              <label
                htmlFor="to"
                className="block text-sm font-bold text-gray-700 mb-1"
              >
                Upto
              </label>
              <div className="relative">
                <input
                  id="to"
                  type="date"
                  value={toDate}
                  onChange={(e) => setToDate(e.target.value)}
                  placeholder="mm/dd/yyyy"
                  className="block w-full border border-gray-300 py-2  pl-3 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                />
                
              </div>
            </div>
          </div>

          <div className="mt-6">
            <button
             onClick={generateReport}
              className="inline-flex items-center px-3 py-1 bg-[#6cace3] border border-transparent  font-medium  hover:bg-[#3d90d8e4] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              Generate Report
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
