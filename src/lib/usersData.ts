// src/lib/usersData.ts

export interface User {
  id: number;
  name: string;
  username: string;
  shop: string;
  phone: string;
  role: "User" | "Admin";
  status: "Active" | "Deactivate";
  lastLogin: string;
}

export const USERS: User[] = [
  { id: 1,  name: "¡‚‚‚‚‚‚fgjcfx", username: "Ashenafi", shop: "Ashenafi", phone: "0947456859", role: "User", status: "Active",     lastLogin: "June 21, 2025, 12:01:46 pm" },
  { id: 2,  name: "Bire",           username: "Bire",     shop: "Bire",     phone: "0947456859", role: "User", status: "Active",     lastLogin: "June 21, 2025, 10:56:53 am" },
  { id: 3,  name: "Diana",          username: "Diana123", shop: "Diana",    phone: "0947456859", role: "User", status: "Active",     lastLogin: "June 21, 2025, 10:52:35 am" },
  { id: 4,  name: "EYOB",           username: "Eyob",     shop: "Eyob",     phone: "0947456859", role: "User", status: "Active",     lastLogin: "June 21, 2025, 10:07:13 am" },
  { id: 5,  name: "Firan",          username: "Firan",    shop: "Firan",    phone: "0947456859", role: "User", status: "Active",     lastLogin: "June 19, 2025, 12:34:28 pm" },
  { id: 6,  name: "FiranTwo",       username: "Firan2",   shop: "Firan2",   phone: "0947456859", role: "User", status: "Active",     lastLogin: "June 19, 2025, 1:16:09 pm" },
  { id: 7,  name: "Fra",            username: "Fra",      shop: "Fra",      phone: "0947456859", role: "User", status: "Active",     lastLogin: "June 20, 2025, 11:52:18 am" },
  { id: 8,  name: "Joni",           username: "Joni",     shop: "Nati 5",   phone: "0947456859", role: "User", status: "Active",     lastLogin: "June 20, 2025, 2:49:01 pm" },
  { id: 9,  name: "Kas",            username: "Kas123",   shop: "Kas",      phone: "0947456859", role: "User", status: "Active",     lastLogin: "June 20, 2025, 9:46:31 am" },
  { id: 10, name: "Kiya",           username: "Naty27",   shop: "Naty25",   phone: "0947456859", role: "User", status: "Deactivate", lastLogin: "June 13, 2025, 10:32:23 am" },
  { id: 11, name: "Lenovo",         username: "Lenovo",   shop: "Sisay",    phone: "0947456859", role: "User", status: "Deactivate", lastLogin: "March 5, 2025, 8:21:27 pm" },
  { id: 12, name: "Nati Ei",        username: "Natye8",   shop: "Nati 8",   phone: "0900000000", role: "User", status: "Active",     lastLogin: "June 21, 2025, 11:12:49 am" },
  { id: 13, name: "Nati One",       username: "Nati1",    shop: "Nati1",    phone: "0900000000", role: "User", status: "Active",     lastLogin: "June 21, 2025, 12:16:24 pm" },
  { id: 14, name: "Nati Sv",        username: "Natysv",   shop: "Nati 7",   phone: "0900000000", role: "User", status: "Active",     lastLogin: "June 13, 2025, 4:24:27 pm" },
  { id: 15, name: "Nati Three",     username: "Nati3",    shop: "Nati3",    phone: "0900000000", role: "User", status: "Active",     lastLogin: "June 21, 2025, 12:11:56 pm" },
];
