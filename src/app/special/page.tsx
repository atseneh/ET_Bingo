// app/special/page.tsx
"use client";

import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { BsCurrencyDollar, BsFillGridFill } from "react-icons/bs";
import { User, ShoppingCart } from "lucide-react";
import Navbar from "@/components/Navbar";
import { DashboardService } from "@/services/dashboard.service";
import { getSession } from "next-auth/react";

export default function Dashboard() {
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const hasFetchedRef = useRef(false);

  useEffect(() => {
    const fetchData = async () => {
      // Prevent multiple calls in the same component lifecycle
      if (hasFetchedRef.current) return;
      hasFetchedRef.current = true;

      try {
        const session = await getSession();
        const token = session?.user.token;
        if (!token) throw new Error('No authentication token found');
        
        // This will use the cached data if available (within 30 seconds)
        const data = await DashboardService.getDashboardData(token);
        setDashboardData(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch dashboard data');
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, []);

  const cards = [
    {
      icon: <BsCurrencyDollar size={48} className="bold" />, 
      label: "Today Games",
      count: dashboardData?.totalGamesPlayedToday || 0,
      color: "bg-[#A3C86D]",
      href: "/salebyspecial",
    },
    {
      icon: <BsFillGridFill size={48} />, 
      label: "Cartelas",
      count: dashboardData?.totalCartelas || 0,
      color: "bg-[#7a83ee]",
      href: "#",
    },
    {
      icon: <User size={48} />, 
      label: "Users",
      count: dashboardData?.totalUsers || 0,
      color: "bg-[#b17897]",
      href: "/specialusers",
    },
    {
      icon: <ShoppingCart size={48} />, 
      label: "Shops",
      count: dashboardData?.totalShops || 0,
      color: "bg-[#FF7857]",
      href: "/specialcategorie",
    },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        Loading data ...
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        Error fetching data
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="p-6 px-16 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
        {cards.map((card, idx) => {
          const content = (
            <div className="bg-white shadow rounded-sm flex items-center pb-8 ">
              <div
                className={`${card.color} p-10 mr-4 flex justify-center items-center`}
              >
                {card.icon}
              </div>
              <div className="py-10 px-10 text-center">
                <div className="text-2xl font-semibold">{card.count}</div>
                <div className="text-sm">{card.label}</div>
              </div>
            </div>
          );

          return card.href ? (
            <Link key={idx} href={card.href}>
              {content}
            </Link>
          ) : (
            <div key={idx}>{content}</div>
          );
        })}
      </div>
    </div>
  );
}