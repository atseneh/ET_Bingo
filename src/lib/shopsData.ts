// lib/shopsData.ts
// File deprecated: All shop data is now derived from users. This file is no longer used.

export interface Shop {
  id:   number;
  name: string;
  address: string;
  percent: number;
  wage: number;
  open: boolean;
}

export const SHOPS: Shop[] = [
  { id: 1,  name: 'Ashenafi',   address: 'Sululta',    percent: 20, wage: 10, open: true },
  { id: 2,  name: 'Bire',       address: 'Sululta',    percent: 25, wage: 10, open: true },
  { id: 3,  name: 'Diana',      address: 'Addis Ababa',percent: 20, wage: 10, open: true },
  { id: 4,  name: 'Eyob',       address: 'Sululta3',   percent: 20, wage: 10, open: true },
  { id: 5,  name: 'Firan',      address: 'Sululta',    percent: 20, wage: 10, open: true },
  { id: 6,  name: 'Firan2',     address: 'Sululta',    percent: 20, wage: 10, open: true },
  { id: 7,  name: 'Fra',        address: 'Sululta',    percent: 20, wage: 10, open: true },
  { id: 8,  name: 'Kas',        address: 'Sululta',    percent: 20, wage: 10, open: true },
  { id: 9,  name: 'Nati 4',     address: 'Sululeta',   percent: 20, wage: 10, open: true },
  { id: 10, name: 'Nati 5',     address: 'Sululeta',   percent: 10, wage: 10, open: true },
  { id: 11, name: 'Nati 6',     address: 'Unknown',    percent: 15, wage: 10, open: true },
  { id: 12, name: 'Nati 7',     address: 'Unknown',    percent: 15, wage: 10, open: true },
  { id: 13, name: 'Nati 8',     address: 'Unknown',    percent: 20, wage: 10, open: true },
];
