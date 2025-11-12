// lib/transactionsData.ts

export interface Transaction {
  id: number;
  dateTime: string;
  type: "Deposit" | "Withdrawal";
  amount: number;
  previousBalance: number;
  newBalance: number;
  description: string;
}

export const TRANSACTIONS: Transaction[] = [
  {
    id: 1,
    dateTime: "May 8, 2025 2:14 pm",
    type: "Withdrawal",
    amount: -5000,
    previousBalance: 5000,
    newBalance: 0,
    description: "Balance transfer to Tekle",
  },
  {
    id: 2,
    dateTime: "May 8, 2025 2:14 pm",
    type: "Deposit",
    amount: 5000,
    previousBalance: 0,
    newBalance: 5000,
    description: "Manual balance addition by admin",
  },
];

export const AGENT_BALANCE = {
  current: 0,
  credited: 5000,
  lastUpdated: "May 8, 2025 12:14 pm",
};
