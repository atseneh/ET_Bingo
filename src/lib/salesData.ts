// lib/salesData.ts

export interface SaleSummary {
  id: number;
  date: string;
  shop: string;
  games: number;
  totalCommission: number;
  totalPercent: number;
  by: string;
}

export const SALES_SUMMARY: SaleSummary[] = [
  { id: 1,  date: "June 19, 2025", shop: "Ashenafi",  games: 81,  totalCommission: 1551,  totalPercent: 310, by: "¡‚‚‚‚‚fgjcfx" },
  { id: 2,  date: "June 19, 2025", shop: "Bire",      games: 91,  totalCommission: 1506,  totalPercent: 377, by: "Bire" },
  { id: 3,  date: "June 19, 2025", shop: "Diana",     games: 45,  totalCommission: 3290,  totalPercent: 658, by: "Diana" },
  { id: 4,  date: "June 19, 2025", shop: "Eyob",      games: 68,  totalCommission: 4676,  totalPercent: 935, by: "EYOB" },
  { id: 5,  date: "June 19, 2025", shop: "Firan",     games: 6,   totalCommission:   81,  totalPercent:  16, by: "Firan" },
  { id: 6,  date: "June 19, 2025", shop: "Firan2",    games: 2,   totalCommission:    5,  totalPercent:   1, by: "FiranTwo" },
  { id: 7,  date: "June 19, 2025", shop: "Fra",       games: 30,  totalCommission:  555,  totalPercent: 111, by: "Fra" },
  { id: 8,  date: "June 19, 2025", shop: "Nati 8",    games:113,  totalCommission:11803,  totalPercent:2361, by: "Nati Ei" },
  { id: 9,  date: "June 19, 2025", shop: "Nati1",     games:100,  totalCommission:32091,  totalPercent:4814, by: "Nati One" },
  { id: 10, date: "June 19, 2025", shop: "Nati22",    games: 99,  totalCommission: 3913,  totalPercent: 783, by: "Natii2" },
  { id: 11, date: "June 19, 2025", shop: "Nati28",    games: 35,  totalCommission:   78,  totalPercent:  16, by: "Nati Twenty eight" },
  { id: 12, date: "June 19, 2025", shop: "Nati3",     games:105,  totalCommission: 1109,  totalPercent: 222, by: "Nati Three" },
  { id: 13, date: "June 19, 2025", shop: "Nati9",     games: 79,  totalCommission: 1200,  totalPercent: 240, by: "Naty Nine" },
  { id: 14, date: "June 19, 2025", shop: "Natytest",  games:106,  totalCommission: 4123,  totalPercent: 825, by: "Yosef" },
  { id: 15, date: "June 19, 2025", shop: "Raya",      games: 93,  totalCommission: 8818,  totalPercent:1764, by: "Raya Raya" },
];

export interface TodaySale {
  id: number;
  started: string;
  ended: string;
  shop: string;
  onCall: number;
  cards: number;
  price: number;
  collected: number;
  commission: number;
  by: string;
}

export const TODAY_SALES: TodaySale[] = [
  { id: 1, started:"June 19, 2025, 11:41 am", ended:"June 19, 2025, 11:46 am", shop:"Ashenafi", onCall:75, cards:1, price:10, collected:10, commission:0, by:"¡‚‚‚‚‚fgjcfx" },
  { id: 2, started:"June 19, 2025, 11:46 am", ended:"June 19, 2025, 11:46 am", shop:"Ashenafi", onCall:0,  cards:1, price:10, collected:10, commission:0, by:"¡‚‚‚‚‚fgjcfx" },
  { id: 3, started:"June 19, 2025, 11:48 am", ended:"June 19, 2025, 11:51 am", shop:"Ashenafi", onCall:35, cards:8, price:10, collected:80, commission:12, by:"¡‚‚‚‚‚fgjcfx" },
  { id: 4, started:"June 19, 2025, 11:51 am", ended:"June 19, 2025, 11:54 am", shop:"Ashenafi", onCall:31, cards:8, price:10, collected:80, commission:12, by:"¡‚‚‚‚‚fgjcfx" },
  { id: 5, started:"June 19, 2025, 11:54 am", ended:"June 19, 2025, 11:57 am", shop:"Ashenafi", onCall:41, cards:8, price:10, collected:80, commission:12, by:"¡‚‚‚‚‚fgjcfx" },
  { id: 6, started:"June 19, 2025, 11:57 am", ended:"June 19, 2025, 12:00 pm", shop:"Ashenafi", onCall:41, cards:8, price:10, collected:80, commission:12, by:"¡‚‚‚‚‚fgjcfx" },
  { id: 7, started:"June 19, 2025, 12:01 pm", ended:"June 19, 2025, 12:03 pm", shop:"Ashenafi", onCall:30, cards:8, price:10, collected:80, commission:12, by:"¡‚‚‚‚‚fgjcfx" },
  { id: 8, started:"June 19, 2025, 12:04 pm", ended:"June 19, 2025, 12:07 pm", shop:"Ashenafi", onCall:44, cards:9, price:10, collected:90, commission:14, by:"¡‚‚‚‚‚fgjcfx" },
  { id: 9, started:"June 19, 2025, 12:09 pm", ended:"June 19, 2025, 12:12 pm", shop:"Ashenafi", onCall:48, cards:8, price:10, collected:80, commission:12, by:"¡‚‚‚‚‚fgjcfx" },
  { id:10, started:"June 19, 2025, 12:13 pm", ended:"June 19, 2025, 12:16 pm", shop:"Ashenafi", onCall:40, cards:8, price:10, collected:80, commission:12, by:"¡‚‚‚‚‚fgjcfx" },
  { id:11, started:"June 19, 2025, 12:17 pm", ended:"June 19, 2025, 12:19 pm", shop:"Ashenafi", onCall:35, cards:7, price:10, collected:70, commission:11, by:"¡‚‚‚‚‚fgjcfx" },
];
