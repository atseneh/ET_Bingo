import React from "react";
import Link from "next/link";

type DashboardCardProps = {
  card: {
    icon: React.ReactNode;
    label: string;
    count: number;
    color: string;
    href: string | null;
  };
};

// Memoize component to prevent unnecessary re-renders
const DashboardCard = React.memo(function DashboardCard({ card }: DashboardCardProps) {
  const content = (
    <div className="bg-white shadow rounded-sm flex items-center pb-16 hover:shadow-lg transition-shadow">
      <div className={`${card.color} p-10 mr-4 flex justify-center items-center`}>
        {card.icon}
      </div>
      <div className="py-10 px-10 text-center">
        <div className="text-2xl font-semibold">{card.count}</div>
        <div className="text-sm">{card.label}</div>
      </div>
    </div>
  );

  return card.href ? (
    <Link href={card.href} className="block" prefetch={false}>
      {content}
    </Link>
  ) : (
    <div>{content}</div>
  );
});

export default DashboardCard;
