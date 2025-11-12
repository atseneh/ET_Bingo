// src/lib/balanceData.ts
// File deprecated: All shop balance data is now derived from users. This file is no longer used.

export interface ShopBalance {
  id: number;
  name: string;
  percent: number;
  address: string;
  credit: number;
  balance: number;
  lastEdited: string;    // formatted date/time
  statusLabel: "Excellent" | "Good" | "Bad";
  statusPercent: number; // e.g. 76.87
}

export const SHOPS_BALANCE: ShopBalance[] = [
  {
    id: 1,
    name: "Ashenafi",
    percent: 20,
    address: "Sululta",
    credit: 25000,
    balance: 19217.5,
    lastEdited: "June 18, 2025, 6:14 pm",
    statusLabel: "Excellent",
    statusPercent: 76.87,
  },
  {
    id: 2,
    name: "Bire",
    percent: 25,
    address: "Sululta",
    credit: 52527,
    balance: 3462,
    lastEdited: "May 30, 2025, 4:15 pm",
    statusLabel: "Bad",
    statusPercent: 6.59,
  },
  {
    id: 3,
    name: "Diana",
    percent: 20,
    address: "Addis Ababa",
    credit: 20381,
    balance: 1156.5,
    lastEdited: "June 15, 2025, 1:11 pm",
    statusLabel: "Bad",
    statusPercent: 5.67,
  },
  {
    id: 4,
    name: "Eyob",
    percent: 20,
    address: "Sululta3",
    credit: 25383,
    balance: 23449,
    lastEdited: "June 20, 2025, 11:57 am",
    statusLabel: "Excellent",
    statusPercent: 92.38,
  },
  {
    id: 5,
    name: "Firan",
    percent: 20,
    address: "Sululta",
    credit: 25000,
    balance: 24919,
    lastEdited: "June 12, 2025, 7:27 pm",
    statusLabel: "Excellent",
    statusPercent: 99.68,
  },
  // …you can add more rows here…
];
