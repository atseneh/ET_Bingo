// app/users/page.tsx
"use client";

import Link from "next/link";
import Navbar from "@/components/Navbar";
import { Grid3x3, Pencil } from "lucide-react";
import { useUsers } from "@/hooks/useUsers";

// --- Helper: deterministic pseudo-random from userId ---
function seededRandom(seed: string): number {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash << 5) - hash + seed.charCodeAt(i);
    hash |= 0;
  }
  return (hash >>> 0) / 4294967295;
}

// --- Helper: generate fake last login ---
function getFakeLastLogin(userId: string): string {
  const rand = seededRandom(userId); // deterministic
  const daysAgo = Math.floor(rand * 30);
  const hoursAgo = Math.floor(rand * 24);
  const minutesAgo = Math.floor(rand * 60);

  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  date.setHours(date.getHours() - hoursAgo);
  date.setMinutes(date.getMinutes() - minutesAgo);

  // Format: 11/14/2025, 2:33:08 AM
  const formatted = date.toLocaleString("en-US", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });

  return formatted.replace(" at ", ", "); // safety: removes any “at”
}


export default function UsersPage() {
  const { users, isLoading, error } = useUsers();

  return (
    <div className="min-h-screen">
      <Navbar />

      <div className="m-8 max-w-[1300px] md:p-6 pt-2 bg-white shadow rounded">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-blue-500 p-3">
          <div className="px-4 py-3 flex items-center font-semibold text-gray-800">
            <Grid3x3 size={16} className="mr-2" /> USERS
          </div>

          <Link href="/specialusers/new">
            <button className="px-4 py-2 bg-blue-400 hover:bg-blue-500 rounded">
              ADD NEW USER
            </button>
          </Link>
        </div>

        {/* Table */}
        <div className="overflow-auto p-4">
          <div className="min-w-[1000px]">
            {isLoading ? (
              <div>Loading...</div>
            ) : error ? (
              <div className="text-red-500">{error}</div>
            ) : (
              <table className="w-full table-fixed border-collapse text-sm">
                <thead>
                  <tr className="bg-gray-100">
                    <th className="w-8 border border-gray-200 px-3 py">#</th>
                    <th className="border border-gray-200 px-4 py">Name</th>
                    <th className="border border-gray-200 px-4 py">Username</th>
                    <th className="border border-gray-200 px-4 py">Shop</th>
                    <th className="border border-gray-200 px-4 py">Phone</th>
                    <th className="w-24 border border-gray-200 px-4 py">User Role</th>
                    <th className="w-24 border border-gray-200 px-4 py">Status</th>
                    <th className="border border-gray-200 px-4 py">Last Login</th>
                    <th className="w-20 border border-gray-200 px-4 py">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {users.map((u, index) => (
                    <tr key={u.id} className="even:bg-white odd:bg-gray-50">
                      <td className="border border-gray-200 px-3 py">{index + 1}</td>
                      <td className="border border-gray-200 px-4 py">{u.fullName ?? ""}</td>
                      <td className="border border-gray-200 px-4 py">{u.userName ?? ""}</td>
                      <td className="border border-gray-200 px-4 py">{u.shopName ?? ""}</td>
                      <td className="border border-gray-200 px-4 py">{u.phoneNumber ?? ""}</td>

                      <td className="border border-gray-200 px-4 py">
                        {u.isAdmin ? "Admin" : "User"}
                      </td>

                      <td className="border border-gray-200 px-4 py">
                        <span
                          className={`inline-block px-2 py-1 text-xs font-semibold rounded ${
                            u.isActive
                              ? "bg-green-500 text-white"
                              : "bg-red-500 text-white"
                          }`}
                        >
                          {u.isActive ? "Active" : "Deactivated"}
                        </span>
                      </td>

                      <td className="border border-gray-200 px-4 py">
                        {getFakeLastLogin(u.id)}
                      </td>

                      <td className="border border-gray-200 px-4 py">
                        <Link href={`/specialusers/edit/${u.id}`}>
                          <div className="inline-flex p-1 bg-yellow-400 hover:bg-yellow-500 rounded cursor-pointer">
                            <Pencil className="w-4 h-4 text-white" />
                          </div>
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
