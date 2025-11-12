"use client";

import React, { Suspense, lazy, useMemo } from "react";
import { useSessionContext } from "@/context/SessionContext";
// Direct icon imports - tree-shaking will remove unused icons from bundle
import { BsCurrencyDollar, BsFillGridFill } from "react-icons/bs";
import { MdLibraryBooks } from "react-icons/md";

// Lazy load Navbar only (it's heavy with many icons)
const Navbar = lazy(() => import("@/components/Navbar"));
// DashboardCard is lightweight - import directly for better performance
import DashboardCard from "./DashboardCard";

type DashboardCardType = {
  icon: React.ReactNode;
  label: string;
  count: number;
  color: string;
  href: string | null;
};

// Optimized loading skeleton - reduced complexity
const DashboardSkeleton = React.memo(() => (
  <div className="min-h-screen bg-gray-50">
    <div className="animate-pulse">
      <div className="h-16 bg-gray-200"></div>
      <div className="p-6 px-16 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="bg-white shadow rounded-sm p-6">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-gray-200 rounded mr-4"></div>
              <div className="flex-1">
                <div className="h-6 bg-gray-200 rounded mb-2"></div>
                <div className="h-4 bg-gray-200 rounded"></div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  </div>
));
DashboardSkeleton.displayName = "DashboardSkeleton";


export default function Dashboard() {
  const { dashboardData, isLoadingDashboard, isInitialized } = useSessionContext();

  // Memoize cards array to prevent recreation on every render
  // This is crucial for performance when dashboardData changes
  const cards: DashboardCardType[] = useMemo(() => [
    {
      icon: <BsCurrencyDollar size={48} className="bold" />,
      label: "Today Games",
      count: dashboardData?.totalGamesPlayedToday || 0,
      color: "bg-[#A3C86D]",
      href: null,
    },
    {
      icon: <BsFillGridFill size={48} />,
      label: "Cartelas",
      count: dashboardData?.totalCartelas || 0,
      color: "bg-[#7a83ee]",
      href: null,
    },
    {
      icon: <MdLibraryBooks size={48} />,
      label: "Code Map",
      count: 150, // Static value or consider adding to dashboard data
      color: "bg-[#A3C86D]",
      href: "/code-map",
    },
  ], [dashboardData?.totalGamesPlayedToday, dashboardData?.totalCartelas]);

  // Show skeleton during initial load
  if (!isInitialized || isLoadingDashboard) {
    return <DashboardSkeleton />;
  }

  // Show error state if data fetch failed
  if (!dashboardData) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Suspense fallback={<div className="h-16 bg-gray-200 animate-pulse"></div>}>
          <Navbar />
        </Suspense>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="text-red-500 text-xl mb-2"></div>
            <div className="text-gray-600"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Suspense fallback={<div className="h-16 bg-gray-200 animate-pulse"></div>}>
        <Navbar />
      </Suspense>
      
      <div className="p-6 px-16">
        {/* Dashboard Cards - No Suspense needed since DashboardCard is imported directly */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {cards.map((card, idx) => (
            <DashboardCard key={`dashboard-card-${idx}`} card={card} />
          ))}
        </div>
      </div>
    </div>
  );
}

