/* eslint-disable no-unused-vars, @typescript-eslint/no-unused-vars */
"use client";

import { useState, useEffect } from "react";
import Navbar from "@/components/Navbar";
import { Grid3x3 } from "lucide-react";
import { useShopNamesFromUsers } from '@/hooks/useShopNamesFromUsers';
import { DashboardService } from '@/services/dashboard.service';
import { useSession } from 'next-auth/react';

const STORAGE_KEY = "newShopData";

export default function AddUserPage() {
  const [fullName, setFullName] = useState("");
  const [shopName, setShopName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const { shopNames, isLoading: shopsLoading } = useShopNamesFromUsers();
  const { data: session } = useSession();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [temporaryShops, setTemporaryShops] = useState<string[]>([]);

  // Function to load temporary shops from localStorage
  const loadTemporaryShops = () => {
    try {
      const storedData = localStorage.getItem(STORAGE_KEY);
      if (storedData) {
        const shopData = JSON.parse(storedData);
        if (shopData.name) {
          setTemporaryShops(prevShops => {
            // Only add if not already in the list
            if (!prevShops.includes(shopData.name)) {
              return [...prevShops, shopData.name];
            }
            return prevShops;
          });
        }
      }
    } catch (err) {
      console.error('Failed to load temporary shop data:', err);
    }
  };

  // Load temporary shops on mount
  useEffect(() => {
    loadTemporaryShops();
  }, []); // Empty dependency array - only run once on mount

  // Combine existing shop names with temporary shops
  const allShopNames = [...shopNames, ...temporaryShops];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);
    try {
      if (!session?.user?.token) throw new Error('No authentication token found');
      if (!fullName || !shopName || !username || !password || !phone) {
        setError('Please fill all required fields.');
        setLoading(false);
        return;
      }
      const payload = {
        userName: username,
        fullName,
        phoneNumber: phone,
        address,
        shopName,
        password,
      };
      const result = await DashboardService.addUser(session.user.token, payload);
      if (result.success) {
        setSuccess('User added successfully!');
        setFullName("");
        setShopName("");
        setUsername("");
        setPassword("");
        setPhone("");
        setAddress("");
      } else {
        setError(result.message || 'Failed to add user');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to add user');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen">
      <Navbar />

      <div className="m-8 max-w-[1280px] bg-white shadow rounded border">
        {/* Header */}
        <div className="flex items-center border-b-2 bg-gray-100 border-blue-500 p-3 mb-4">
          <Grid3x3 size={16} className="mr-2 text-gray-800" />
          <h2 className="font-semibold text-gray-800">ADD NEW USER</h2>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3 px-6 pb-6 max-w-xl">
          {/* Full Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Full Name*
            </label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Enter your full name"
              className="w-full rounded border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>

          {/* Shop */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Shop*
            </label>
            <select
              value={shopName}
              onChange={(e) => setShopName(e.target.value)}
              className="w-full rounded border border-gray-300 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              <option value="">Select Shop</option>
              {/* Existing shops from users */}
              {shopNames.map((shop) => (
                <option key={shop} value={shop}>{shop}</option>
              ))}
              {/* Temporary shops added from specialcategorie edit page */}
              {temporaryShops.length > 0 && (
                <optgroup label="Temporary Shops">
                  {temporaryShops.map((shop) => (
                    <option key={`temp-${shop}`} value={shop} className="text-black-800">
                      {shop}
                    </option>
                  ))}
                </optgroup>
              )}
            </select>
          </div>

          {/* Username */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Username*
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="User name"
              className="w-full rounded border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>

          {/* Password */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Password*
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              className="w-full rounded border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>

          {/* Phone */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Phone*
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Phone"
              className="w-full rounded border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>

          {/* Address */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Address
            </label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Address"
              className="w-full rounded border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>

          {/* Submit */}
          <button
            type="submit"
            className="px-4 py-2 rounded text-sm bg-blue-500 text-white hover:bg-blue-600 transition-colors"
            disabled={loading}
          >
            {loading ? 'Adding...' : 'Add User'}
          </button>

          {error && <div className="text-red-500 mt-2">{error}</div>}
          {success && <div className="text-green-600 mt-2">{success}</div>}
        </form>
      </div>
    </div>
  );
}