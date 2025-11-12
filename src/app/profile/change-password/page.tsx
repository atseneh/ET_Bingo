"use client";

import { useState } from "react";
import Navbar from "@/components/Navbar";
import { useSession } from "next-auth/react";
import { DashboardService } from '@/services/dashboard.service';
import { useRouter } from "next/navigation";

export default function ChangePasswordPage() {
  const { data: session } = useSession();
  const user = session?.user?.user;
  const token = session?.user?.token;
  const router = useRouter();

  const [newPassword, setNewPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccess(null);
    setError(null);
    setLoading(true);
    try {
      if (!token || !user?.id) throw new Error('No authentication');
      if (!newPassword) throw new Error('Enter a new password');
      const result = await DashboardService.updateUserPassword(token, user.id, newPassword);
      if (result.success) {
        setSuccess('Password updated!');
        setNewPassword("");
        setTimeout(() => router.push("/profile/settings"), 1500);
      } else {
        setError(result.message || 'Failed to update password');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to update password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="max-w-md mx-auto mt-12 bg-white shadow rounded p-8">
        <h2 className="text-2xl font-bold mb-6 text-gray-800">Change Password</h2>
        <form onSubmit={handleChangePassword} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">New Password</label>
            <input
              type="password"
              value={newPassword}
              onChange={e => setNewPassword(e.target.value)}
              className="w-full rounded border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
              placeholder="Enter new password"
              required
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:bg-blue-300"
          >
            {loading ? 'Saving...' : 'Change Password'}
          </button>
          {success && <div className="text-green-600 text-sm mt-2">{success}</div>}
          {error && <div className="text-red-500 text-sm mt-2">{error}</div>}
        </form>
      </div>
    </div>
  );
} 