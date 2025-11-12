/* eslint-disable no-unused-vars, @typescript-eslint/no-unused-vars */
// app/specialcategorie/edit/[id]/page.tsx
"use client";

import { useRouter } from "next/navigation";
import { use, useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import { Grid3x3 } from "lucide-react";
import { useUser } from '@/hooks/useUser';
import { useSession } from 'next-auth/react';
import { CommissionService, CommissionRange } from '@/services/commission.service';

interface Tier {
    label: string;
    value: number;
    minCount?: number;
    maxCount?: number;
}

export default function EditShopPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: userId } = use(params);
  const { user, isLoading, error } = useUser(userId);
  const { data: session } = useSession();
  const router = useRouter();

  // redirect if not found
  useEffect(() => {
    if (!isLoading && !user) router.replace("/specialcategorie");
  }, [user, isLoading, router]);

  // local state for user fields
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [wage, setWage] = useState("0"); // Not in user, placeholder
  const [percent, setPercent] = useState("0"); // Not in user, placeholder
  const [tiers, setTiers] = useState<Tier[]>([]);
  const [tiersLoading, setTiersLoading] = useState(true);
  const [tiersError, setTiersError] = useState<string | null>(null);
  const [commissionSuccess, setCommissionSuccess] = useState<string | null>(null);
  const [commissionError, setCommissionError] = useState<string | null>(null);

  // Fill in name/address when user loads
  useEffect(() => {
    if (user) {
      setName(user.shopName || "");
      setAddress(user.address || "");
    }
  }, [user]);

  // Fetch commission ranges on mount/user change
  useEffect(() => {
    const fetchTiers = async () => {
      if (!session?.user?.token || !userId) return;
      setTiersLoading(true);
      setTiersError(null);
      try {
        const data = await CommissionService.getUserCommissions(session.user.token, userId);
        if (data && Array.isArray(data.ranges)) {
          setTiers(
            data.ranges.map((r: CommissionRange) => ({
              label: `${r.minCount} - ${r.maxCount}`,
              value: Math.round((r.multiplier ?? 0) * 100), // convert to percent for input
              minCount: r.minCount,
              maxCount: r.maxCount,
            }))
          );
        } else {
          setTiers([]);
        }
      } catch (err: any) {
        setTiersError(err.message || 'Failed to fetch commission tiers');
      } finally {
        setTiersLoading(false);
      }
    };
    fetchTiers();
  }, [session, userId]);

  const updateShop = () => {
    // dummy save
    alert("✅ UPDATE USERS INSIDE USERS TAB");
  };

  const updateCommission = async () => {
    setCommissionSuccess(null);
    setCommissionError(null);
    if (!session?.user?.token || !userId) {
      setCommissionError('No authentication token');
      return;
    }
    try {
      // Prepare ranges for API (divide by 100)
      const ranges: CommissionRange[] = tiers.map(t => ({
        minCount: t.minCount ?? parseInt(t.label.split(' - ')[0]),
        maxCount: t.maxCount ?? parseInt(t.label.split(' - ')[1]),
        multiplier: (t.value ?? 0) / 100,
      }));
      const result = await CommissionService.saveUserCommissions(session.user.token, userId, ranges);
      if (result.success) {
        setCommissionSuccess('Commission tiers updated successfully!');
      } else {
        setCommissionError(result.message || 'Failed to update commission tiers');
      }
    } catch (err: any) {
      setCommissionError(err.message || 'Failed to update commission tiers');
    }
  };

  if (isLoading) return <div>Loading...</div>;
  if (!user) return null;

  return (
    <div className="min-h-screen ">
      <Navbar />
      <div className="ml-8 max-w-[1300px] p-6 flex gap-6">
        {/* EDITING SHOP */}
        <div className="bg-white shadow rounded h-fit w-full max-w-lg">
          <div className="px-4 py-3 border-b-2 border-blue-500 flex items-center font-semibold text-gray-800">
            <Grid3x3 size={16} className="mr-2" /> EDITING {user.shopName?.toUpperCase()}
          </div>
          <div className="p-6 space-y-4">
            {/* Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>
            {/* Address */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full rounded border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>
            {/* Wage */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Wage</label>
              <input
                type="number"
                value={wage}
                onChange={(e) => setWage(e.target.value)}
                className="w-full rounded border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>
            {/* Percent */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Percent</label>
              <input
                type="number"
                value={percent}
                onChange={(e) => setPercent(e.target.value)}
                className="w-full rounded border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>
            <button
              onClick={updateShop}
              className="mt-2 px-4 py-2 bg-[#84c5ee] text-sm rounded hover:bg-[#6bb8e8] transition-colors"
            >
              Update shop
            </button>
          </div>
        </div>
        {/* EDITING COMMISSION */}
        <div className="bg-white shadow rounded w-full max-w-lg">
          <div className="px-4 py-3 border-b-2 border-blue-500 flex items-center font-semibold text-gray-800">
            <Grid3x3 size={16} className="mr-2" /> EDITING {user.shopName}&apos;S COMMISSION
          </div>
          <div className="p-6 space-y-4">
            {tiersLoading ? (
              <div>Loading commission tiers...</div>
            ) : tiersError ? (
              <div className="text-red-500">{tiersError}</div>
            ) : (
              <>
                {tiers.map((tier, idx) => (
                  <div key={idx} className="flex items-center space-x-3">
                    <div className="w-20 text-sm text-gray-700">{tier.label}</div>
                    <input
                      type="number"
                      value={tier.value}
                      onChange={(e) => {
                        const v = Number(e.target.value);
                        setTiers((t) =>
                          t.map((x, i) =>
                            i === idx ? { ...x, value: v } : x
                          )
                        );
                      }}
                      className="flex-1 rounded border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                    <span className="text-gray-700">%</span>
                  </div>
                ))}
                <button
                  onClick={updateCommission}
                  className="mt-2 px-4 py-2 bg-[#84c5ee]  text-sm rounded "
                >
                  Update Commission
                </button>
                {commissionSuccess && <div className="text-green-600 mt-2">{commissionSuccess}</div>}
                {commissionError && <div className="text-red-500 mt-2">{commissionError}</div>}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
