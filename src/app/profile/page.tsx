// app/profile/page.tsx
"use client";

import Link from "next/link";
import Navbar from "@/components/Navbar";
import { useSession } from "next-auth/react";

export default function ProfilePage() {
//   // dummy user
//   const user = {
//     name: "Naty Sululta",
//   };
  const { data: session } = useSession();
    const name = session?.user?.name || "Guest";

  return (
    <div className="min-h-screen ">
      <Navbar />

      <div className="max-w-md ml-6 p-6">
        <div className="bg-white rounded shadow overflow-hidden">
          <div className="bg-red-400  grid p-10 items-center justify-center">
            <div className="w-28 h-28 bg-white rounded-full flex items-center justify-center">
              <svg
                className="w-8 h-8 text-gray-400"
                fill="none" stroke="currentColor" viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M3 7a4 4 0 014-4h6a4 4 0 014 4v0a4 4 0 01-4 4H7a4 4 0 01-4-4v0zM3 21v-4a4 4 0 014-4h6a4 4 0 014 4v4"
                />
              </svg>
            </div>
          <div className="py-4 text-center">
            <h2 className="text-xl font-medium text-gray-800">
              {name}
            </h2>
          </div>
          </div>
          <div className="border-t border-gray-200 p-4">
            <Link href="/profile/settings" className="flex items-center text-gray-700 hover:text-gray-900">
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M11 5H6a2 2 0 00-2 2v12a2 2 0 002 2h12a2 2 0 002-2v-5M18.5 2.5a2.121 2.121 0 113 3L12 15l-4 1 1-4 9.5-9.5z"
                />
              </svg>
              Edit profile
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
