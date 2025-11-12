// app/code-map/page.tsx
"use client";

import Navbar from "@/components/Navbar";
import { CODE_MAP } from "@/lib/sounds/constants";
import { Grid3x3 } from "lucide-react";
import React from "react";

export default function CodeMapPage() {
  // break into rows of 6 pairs each
  const rows: { index: number; value: string }[][] = [];
  for (let i = 0; i < CODE_MAP.length; i += 6) {
    rows.push(CODE_MAP.slice(i, i + 6));
  }

  return (
    <>
      <Navbar />
      <div className="w-full p-4 overflow-auto ml-0 md:ml-10">
        <div className="border w-fit max-w-full">
          <div className="bg-gray-200 shadow rounded px-4 py-4 w-full border-b border-blue-500 font-semibold text-md flex items-center">
            <Grid3x3 size={16} className="mr-2" /> CODE MAP
          </div>
          <div className="max-w-[1200px] p-4 bg-white rounded shadow border overflow-x-auto">
            <div className="min-w-[900px]"> {/* Adjust this value as needed */}
              <table className="w-full table-fixed border-collapse">
                <thead>
                  <tr className="bg-gray-100">
                    {Array.from({ length: 6 }).map((_, col) => (
                      <React.Fragment key={col}>
                        <th className="border px-2 py-1 text-center text-sm">
                          Index
                        </th>
                        <th className="border px-4 py-1 text-center text-sm">
                          Value
                        </th>
                      </React.Fragment>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row, ri) => (
                    <tr key={ri} className={ri % 2 === 0 ? "" : "bg-gray-50"}>
                      {row.map((cell, ci) => (
                        <React.Fragment key={ci}>
                          <td className="border px-2 py-1 font-mono text-sm text-center">
                            {cell.index}
                          </td>
                          <td className="border px-4 py-1 font-mono text-sm text-center">
                            {cell.value}
                          </td>
                        </React.Fragment>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
        <style jsx>{`
          table {
            border-spacing: 0;
          }
          th,
          td {
            border: 1px solid #ddd;
          }
        `}</style>
      </div>
    </>
  );
}