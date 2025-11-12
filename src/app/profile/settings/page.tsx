// app/profile/settings/page.tsx
"use client";

import { useState } from "react";
import Navbar from "@/components/Navbar";
import Link from "next/link";
import { CameraIcon } from "lucide-react";

export default function ProfileSettingsPage() {
  // dummy
  const [name, setName] = useState("Naty Sululta");
  const [username, setUsername] = useState("genetsl59");
//   const [photo, setPhoto] = useState<File | null>(null);

  return (
    <div className="min-h-screen ">
      <Navbar />
      <div className="max-w-5xl p-6 flex flex-col md:flex-row gap-6">
        {/* Change My Photo */}
        <div className="bg-white rounded shadow flex-1 w-full">
          <div className="px-4 py-3 border-b-2 border-blue-500 flex items-center font-semibold text-gray-800">
            <CameraIcon className="w-4 h-4 mr-1"/>
            CHANGE MY PHOTO
          </div>
          <div className="p-6 flex items-center space-x-6">
            <input
              type="file"
              accept="image/*"
            //   onChange={(e) => setPhoto(e.target.files?.[0] || null)}
              className="p-1 border border-gray-300 rounded"
            />
            <button className="px-4 py-2 bg-yellow-400 text-white rounded hover:bg-yellow-500">
              Change
            </button>
          </div>
        </div> 

        {/* Edit My Account */}
        <div className="bg-white rounded shadow flex-1 ">
          <div className="px-4 py-3 border-b-2 border-blue-500 flex items-center font-semibold text-gray-800">
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M5.121 17.804A13.937 13.937 0 0112 15c2.99 0 5.74 1.01 7.879 2.804M15 11a3 3 0 11-6 0 3 3 0 016 0z"
              />
            </svg>
            EDIT MY ACCOUNT
          </div>
          <div className="p-6 space-y-4">
            {/* Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>

            {/* Username */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Username
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full rounded border border-gray-300 bg-yellow-100 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>

            {/* Actions */}
            <div className="flex justify-between">
              <button className="px-4 py-2 bg-blue-400 text-white rounded hover:bg-blue-500">
                Update
              </button>
              <Link href="/profile/change-password">
                <button className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600">
                  Change Password
                </button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
