/* eslint-disable no-unused-vars, @typescript-eslint/no-unused-vars */
"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import { Grid3x3 } from "lucide-react";
import { useShopNamesFromUsers } from '@/hooks/useShopNamesFromUsers';
import { DashboardService, type User } from "@/services/dashboard.service";
import { getSession } from "next-auth/react";
import { useUser } from '@/hooks/useUser';
import { UserUpdatePayload } from '@/services/dashboard.service';
import { useSession } from 'next-auth/react';

export default function EditUserPage() {
  const params = useParams();
  const router = useRouter();
  const userId = Array.isArray(params.id) ? params.id[0] : params.id;
  const { user, isLoading, error, isUpdating, updateUser } = useUser(userId);
  const { shopNames, isLoading: shopsLoading } = useShopNamesFromUsers();
  const { data: session } = useSession();

  const [formData, setFormData] = useState({
    userName: '',
    fullName: '',
    phoneNumber: '',
    shopName: '',
    isActive: true,
    gameRule: 'none' as 'none' | 'ByAmount' | 'ByGame',
  });

  const [passwordData, setPasswordData] = useState({
    newPassword: '',
  });

  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState('');

  useEffect(() => {
    if (user) {
      setFormData({
        userName: user.userName,
        fullName: user.fullName,
        phoneNumber: user.phoneNumber,
        shopName: user.shopName,
        isActive: user.isActive,
        gameRule: user.gameRule || 'none',
      });
    }
  }, [user]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setPasswordData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (user) {
      // Include the original address and isAdmin values to prevent them from being set to null
      const completeFormData = {
        ...formData,
        address: user.address,
        isAdmin: user.isAdmin,
      };
      await updateUser(completeFormData);
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passwordData.newPassword.trim()) {
      setPasswordMessage('Please enter a new password');
      return;
    }

    if (!session?.user?.token) {
      setPasswordMessage('Authentication token not found');
      return;
    }

    setIsChangingPassword(true);
    setPasswordMessage('');

    try {
      const token = session.user.token;
      if (!token) {
        setPasswordMessage('Authentication token not found');
        return;
      }
      
      const result = await DashboardService.updateUserPassword(
        token,
        userId!,
        passwordData.newPassword
      );

      if (result.success) {
        setPasswordMessage('Password updated successfully!');
        setPasswordData({ newPassword: '' });
      } else {
        setPasswordMessage(result.message || 'Failed to update password');
      }
    } catch (error) {
      setPasswordMessage('An error occurred while updating the password');
    } finally {
      setIsChangingPassword(false);
    }
  };

  if (isLoading) return <div>Loading user...</div>;
  if (error) return <div className="text-red-500">{error}</div>;

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="max-w-2xl mx-auto p-6">
        <div className="bg-white shadow rounded-sm p-6 mb-6">
          <h1 className="text-2xl font-bold mb-6">Edit User</h1>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-6">
            <div>
              <label htmlFor="userName" className="block text-sm font-bold text-gray-700 mb-1">Username</label>
              <input
                id="userName"
                name="userName"
                type="text"
                value={formData.userName}
                onChange={handleChange}
                className="block w-full border border-gray-300 py-2 px-3"
                required
              />
            </div>
            <div>
              <label htmlFor="fullName" className="block text-sm font-bold text-gray-700 mb-1">Full Name</label>
              <input
                id="fullName"
                name="fullName"
                type="text"
                value={formData.fullName}
                onChange={handleChange}
                className="block w-full border border-gray-300 py-2 px-3"
                required
              />
            </div>
            <div>
              <label htmlFor="phoneNumber" className="block text-sm font-bold text-gray-700 mb-1">Phone Number</label>
              <input
                id="phoneNumber"
                name="phoneNumber"
                type="text"
                value={formData.phoneNumber}
                onChange={handleChange}
                className="block w-full border border-gray-300 py-2 px-3"
                required
              />
            </div>

            <div>
              <label htmlFor="shopName" className="block text-sm font-bold text-gray-700 mb-1">Shop Name</label>
              <select
                id="shopName"
                name="shopName"
                value={formData.shopName}
                onChange={handleChange}
                className="block w-full border border-gray-300 py-2 px-3"
                required
              >
                <option value="">Select Shop</option>
                {shopNames.map((shop) => (
                  <option key={shop} value={shop}>{shop}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="isActive" className="block text-sm font-bold text-gray-700 mb-1">Status</label>
              <select
                id="isActive"
                name="isActive"
                value={formData.isActive ? 'Active' : 'Deactive'}
                onChange={(e) => {
                  const isActive = e.target.value === 'Active';
                  setFormData(prev => ({ ...prev, isActive }));
                }}
                className="block w-full border border-gray-300 py-2 px-3"
                required
              >
                <option value="Active">Active</option>
                <option value="Deactive">Deactive</option>
              </select>
            </div>

            <div>
              <label htmlFor="gameRule" className="block text-sm font-bold text-gray-700 mb-1">Bonus</label>
              <select
                id="gameRule"
                name="gameRule"
                value={formData.gameRule}
                onChange={handleChange}
                className="block w-full border border-gray-300 py-2 px-3"
                required
              >
                <option value="none">None</option>
                <option value="ByAmount">By Amount</option>
                <option value="ByGame">By Game</option>
              </select>
            </div>

            <div className="mt-6 flex justify-end gap-4">
              <button
                type="button"
                onClick={() => router.back()}
                className="px-4 py-2 bg-gray-300 hover:bg-gray-400 rounded"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isUpdating}
                className="px-4 py-2 bg-blue-500 text-white hover:bg-blue-600 rounded disabled:bg-blue-300"
              >
                {isUpdating ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>

        {/* Change Password Form */}
        <div className="bg-white shadow rounded-sm p-6">
          <div className="flex items-center mb-4">
            <Grid3x3 className="w-5 h-5 text-gray-600 mr-2" />
            <h2 className="text-lg font-bold text-gray-800 uppercase">CHANGE {user?.userName || 'USER'} PASSWORD</h2>
          </div>
          <div className="w-full h-0.5 bg-blue-500 mb-6"></div>
          
          <form onSubmit={handlePasswordSubmit} className="flex items-end gap-4">
            <div className="flex-1">
              <label htmlFor="newPassword" className="block text-sm font-bold text-gray-700 mb-1">Password</label>
              <input
                id="newPassword"
                name="newPassword"
                type="password"
                value={passwordData.newPassword}
                onChange={handlePasswordChange}
                placeholder="Type user new password"
                className="block w-full border border-blue-300 py-2 px-3 rounded"
                required
              />
            </div>
            <button
              type="submit"
              disabled={isChangingPassword}
              className="px-6 py-2 bg-red-500 text-white rounded hover:bg-red-600 disabled:bg-red-400"
            >
              {isChangingPassword ? 'Changing...' : 'Change'}
            </button>
          </form>
          
          {passwordMessage && (
            <div className={`mt-3 text-sm ${passwordMessage.includes('successfully') ? 'text-green-600' : 'text-red-600'}`}>
              {passwordMessage}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
