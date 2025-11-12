"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import { useSessionContext } from "@/context/SessionContext";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem
} from "@/components/ui/dropdown-menu";
import {
  User,
  Settings,
  LogOut,
  Home,
  CircleDollarSign,
  CreditCard,
  ClipboardList,
  BarChart,
  Gift
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

// Define proper types for your session data
type SessionUser = {
  name: string;
  role: "admin" | "user";
  username:string;
  token?: string;
  gameRule?: 'none' | 'ByAmount' | 'ByGame';
  // Add other user properties you expect
};

export default function Navbar() {
  const { session, status } = useSessionContext();
  const router = useRouter();
  const user = session?.user as SessionUser | undefined;
  const username = user?.username || "Guest";
  const role = user?.role || "user";
  const gameRule = user?.gameRule || "none";

  // sidebar open?
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const pathname = usePathname();

  // date/time display
  const [dateTime, setDateTime] = useState("");
  useEffect(() => {
    const upd = () => {
      const now = new Date();
      setDateTime(
        now
          .toLocaleString("en-US", {
            year: "numeric",
            month: "long",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          })
          .replace(" at", ",")
      );
    };
    upd();
    const iv = setInterval(upd, 60_000);
    return () => clearInterval(iv);
  }, []);

  // color theming
  const [bgColor, setBgColor] = useState("#f1f2f7");
  const [textColor, setTextColor] = useState("#111827");
  useEffect(() => {
    const b = localStorage.getItem("bgColor");
    const t = localStorage.getItem("textColor");
    if (b) setBgColor(b);
    if (t) setTextColor(t);
  }, []);
  useEffect(() => {
    localStorage.setItem("bgColor", bgColor);
    localStorage.setItem("textColor", textColor);
    document.body.style.background = bgColor;
    document.body.style.color = textColor;
  }, [bgColor, textColor]);

  const backgroundOptions = [
    { name: "White Smoke", value: "#f1f2f7" },
    { name: "Light Blue", value: "rgb(173, 216, 230)" },
    { name: "Pale Green", value: "rgb(152, 255, 152)" },
    { name: "Coral", value: "rgb(240, 128, 128)" },
    { name: "Lavender", value: "rgb(230, 230, 250)" },
    { name: "Beige", value: "rgb(245, 245, 220)" },
  ];
  const textOptions = [
    { name: "Charcoal Gray", value: "rgb(51, 51, 51)" },
    { name: "Dark Slate Blue", value: "rgb(72, 61, 139)" },
    { name: "Crimson", value: "rgb(220, 20, 60)" },
    { name: "Teal", value: "rgb(0, 128, 128)" },
    { name: "Midnight Blue", value: "rgb(25, 25, 112)" },
  ];

  // Navigation items
  const baseUserNav = [
    { label: "Dashboard", href: "/dashboard", icon: <Home className="h-5 w-5" /> },
    { label: "Bingo", href: "/bingo", icon: <CircleDollarSign className="h-5 w-5" /> },
    { label: "Collect", href: "/collect", icon: <CreditCard className="h-5 w-5" /> },
    { label: "Sales", href: "/salebyuser", icon: <ClipboardList className="h-5 w-5" /> },
  ];

  // Conditionally add Jackpot only if bonus is ByAmount or ByGame
  const jackpotNav = (gameRule === 'ByAmount' || gameRule === 'ByGame') 
    ? [{ label: "Jackpot", href: "/jackpot", icon: <Gift className="h-5 w-5" /> }]
    : [];

  const userNavEnd = [
    { label: "Balance", href: "/balance", icon: <CircleDollarSign className="h-5 w-5" /> },
    { label: "Setting", href: "/settings", icon: <Settings className="h-5 w-5" /> },
    { label: "Sales Report", href: "/user_sales_report", icon: <BarChart className="h-5 w-5" /> },
  ];

  const userNav = [...baseUserNav, ...jackpotNav, ...userNavEnd];

  const adminNav = [
    { label: "Dashboard",    href: "/special",       icon: <Home className="h-5 w-5" /> },
    { label: "Users",        href: "/specialusers",     icon: <User className="h-5 w-5" /> },
    { label: "Shops",        href: "/specialcategorie",     icon: <CircleDollarSign className="h-5 w-5" /> },
    { label: "Commission",   href: "/specialcommission",icon: <CreditCard className="h-5 w-5" /> },
    { label: "Sales",        href: "/salebyspecial",     icon: <ClipboardList className="h-5 w-5" /> },
    { label: "Balance",      href: "/agentbalance",   icon: <CircleDollarSign className="h-5 w-5" /> },
    { label: "Sales Report",   href: "/special_sales_report",    icon: <BarChart className="h-5 w-5" /> },
  ];

  const navItems = role === "admin" ? adminNav : userNav;

  // Monitor session status and redirect to login if session expires
  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [status, router]);

  return (
    <div className="relative">
      <nav className="flex items-center justify-between pr-4 bg-white shadow-sm z-20 relative">
        <div className="flex items-center gap-4">
          <div className="bg-[#db3434] flex justify-center items-center py-2 gap-4 pr-3">
            <button
              className="text-5xl text-black md:-ml-4"
              onClick={() => setSidebarOpen(!sidebarOpen)}
            >
              ☰
            </button>
            <div className="text-white px-3 py-1 rounded-md font-semibold">
              BLACK BINGO
            </div>
            <Image
              src="/BlackBingo.png"
              alt="Logo"
              width={40}
              height={40}
              className="object-contain rounded-full"
            />
          </div>

          <span className="text-xs font-bold hidden lg:flex">{dateTime}</span>

          <div className="ml-4 text-sm hidden lg:flex items-center gap-1">
            Color
            {/* Background Color Selector */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <div
                  className="w-9 h-9 rounded-full flex items-center justify-center cursor-pointer border"
                  style={{ backgroundColor: bgColor, color: textColor }}
                >
                  {backgroundOptions.find((o) => o.value === bgColor)?.name[0] ||
                    "B"}
                </div>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                {backgroundOptions.map((option) => (
                  <DropdownMenuItem
                    key={option.value}
                    onClick={() => setBgColor(option.value)}
                  >
                    {option.name}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Text Color Selector */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <div
                  className="w-9 h-9 rounded-full border cursor-pointer"
                  style={{ backgroundColor: textColor }}
                ></div>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                {textOptions.map((option) => (
                  <DropdownMenuItem
                    key={option.value}
                    onClick={() => setTextColor(option.value)}
                  >
                    {option.name}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* User menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="flex items-center gap-1 border px-2 py-1 rounded-md">
              <User className="h-4 w-4" /> <span className="hidden lg:flex">
                {username} ▾
              </span>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem asChild>
              <Link href="/profile">
                <User className="mr-2 h-4 w-4" /> Profile
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/settings">
                <Settings className="mr-2 h-4 w-4" /> Settings
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => signOut({ callbackUrl: "/login" })}>
              <LogOut className="mr-2 h-4 w-4" /> Logout
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </nav>

      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ y: -100, x: -100, opacity: 0 }}
            animate={{ y: 0, x: 0, opacity: 1 }}
            exit={{ y: -100, x: -100, opacity: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="absolute top-full left-0 border-r w-64 z-10 h-[90vh]"
            style={{ backgroundColor: bgColor }}
          >
            <div className="flex flex-col">
              {navItems.map(({ label, href, icon }) => (
                <Link
                  key={label}
                  href={href}
                  className={`flex items-center gap-5 px-7 py-4 text-sm font-bold transition hover:bg-[#2c3a47] ${
                    pathname === href ? "bg-[#3175B8]" : ""
                  }`}
                >
                  {icon} {label}
                </Link>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}