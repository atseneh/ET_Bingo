/* eslint-disable no-unused-vars, @typescript-eslint/no-unused-vars */
"use client";

import { useState, useEffect } from "react";
import Navbar from "@/components/Navbar";
import { Grid3x3, Edit2 } from "lucide-react";
import { getSession } from "next-auth/react";
import { useCustomShops } from '@/hooks/useCustomShops';
import { useUsers } from '@/hooks/useUsers';
import Link from "next/link";

// Column configuration with customizable widths
const COLUMNS = [
  { id: "id", label: "#", width: "30px" },
  { id: "name", label: "Name", width: "100px" },
  { id: "address", label: "Address", width: "100px" },
  { id: "status", label: "Status", width: "80px" },
  { id: "wage", label: "Wage", width: "50px" },
  { id: "percent", label: "Percent", width: "70px" },
  { id: "commission", label: "Commission", width: "120px" },
  { id: "actions", label: "Actions", width: "80px" },
];

export default function SpecialCategoriePage() {
  const { users, isLoading, error } = useUsers();
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [percent, setPercent] = useState<number | "">("");
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const { addShop: addCustomShop } = useCustomShops();

  // Derive unique shops from users
  const shops = Array.from(new Set(users.map(u => u.shopName).filter(Boolean))).map((shopName, idx) => {
    const user = users.find(u => u.shopName === shopName);
    return {
      id: idx + 1,
      name: shopName,
      address: user?.address || '',
      percent: 20, // You can aggregate or display as needed
      wage: 10,
      open: true,
      userId: user?.id || '', // Add userId for linking
    };
  });

  const addShop = async () => {
    if (!name.trim() || !address.trim() || percent === "" || isNaN(Number(percent))) {
      setFormError("Please fill all fields correctly");
      return;
    }

    try {
      const shopData = {
        name: name.trim(),
        address: address.trim(),
        percent: Number(percent),
        addedAt: new Date().toISOString()
      };

      // Store in localStorage for temporary access
      localStorage.setItem("newShopData", JSON.stringify(shopData));
      
      // Clear form and show success
      setName("");
      setAddress("");
      setPercent("");
      setFormError(null);
      
      // Show success message briefly
      const successMsg = `Shop "${shopData.name}" added successfully!`;
      setFormError(successMsg);
      
      // Clear success message after 3 seconds
      setTimeout(() => setFormError(null), 3000);
    } catch (err: any) {
      setFormError('Failed to add shop temporarily: ' + err.message);
    }
  };

  const toggleOpen = (shopId: number) => {
    // For now, this is just a placeholder function
    // In a real implementation, you would update the shop status in your backend
    console.log(`Toggling shop ${shopId} open/closed status`);
    // You can implement the actual toggle logic here when you have the backend API
  };

  return (
    <div className="min-h-screen">
      <Navbar />

      <div className="ml-8 max-w-[1300px] p-6 grid md:flex gap-6">
        {/* Add New Shop Form */}
        <div className="bg-white shadow rounded h-fit w-full max-w-lg">
          <div className="px-4 py-3 border-b-2 border-blue-500 flex items-center font-semibold text-gray-800">
            <Grid3x3 size={16} className="mr-2" /> ADD NEW SHOP
          </div>
          <div className="p-3 space-y-4">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">
                Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Shop Name"
                className="w-full rounded border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">
                Address
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Shop Address"
                className="w-full rounded border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">
                Percent
              </label>
              <input
                type="number"
                value={percent}
                onChange={(e) => 
                  setPercent(e.target.value === "" ? "" : Number(e.target.value))
                }
                placeholder="Percent"
                className="w-full rounded border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>
            
            {/* Add Shop Button */}
            <button
              onClick={addShop}
              className="w-100px px-4 py-2 bg-blue-500 text-white text-sm rounded hover:bg-blue-600 transition-colors"
            >
              Add Shop
            </button>
            
            {formError && <div className="text-red-500">{formError}</div>}
          </div>
        </div>

        {/* Shops Table with Customizable Columns */}
        <div className="bg-white shadow rounded overflow-auto w-full">
          <div className="px-4 py-3 border-b-2 border-blue-500 flex items-center font-semibold text-gray-800">
            <Grid3x3 size={16} className="mr-2" /> ALL SHOPS
          </div>
          <div className="p-4">
            <div className="min-w-[1000px]">
              {loading ? (
                <div>Loading...</div>
              ) : error ? (
                <div className="text-red-500">{error}</div>
              ) : (
                <table className=" border-collapse text-sm">
                  <colgroup>
                    {COLUMNS.map(column => (
                      <col key={column.id} style={{ width: column.width }} />
                    ))}
                  </colgroup>
                  <thead>
                    <tr className="bg-gray-100">
                      {COLUMNS.map(column => (
                        <th
                          key={column.id}
                          className="border border-gray-200  py-2 text-center font-medium"
                        >
                          {column.label}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {shops.map(shop => (
                      <tr key={shop.id} className="even:bg-gray-50 text-center">
                        <td className="border border-gray-200  py-2 text-center">{shop.id}</td>
                        <td className="border border-gray-200  py-2">{shop.name}</td>
                        <td className="border border-gray-200  py-2">{shop.address}</td>
                        <td className="border border-gray-200  py-2 text-center">
                          <span className={`inline-block ${shop.open ? 'bg-green-500' : 'bg-red-500'} text-white text-xs px-2 py-1 rounded`}>
                            {shop.open ? "Open" : "Closed"}
                          </span>
                        </td>
                        <td className="border border-gray-200  py-2 text-center">{shop.wage}</td>
                        <td className="border border-gray-200  py-2 text-center">{shop.percent}%</td>
                        <td className="border border-gray-200  py-2 text-center">
                          <label className="inline-flex items-center cursor-pointer">
                            <input
                              type="checkbox"
                              checked={shop.open}
                              onChange={() => toggleOpen(shop.id)}
                              className="sr-only peer"
                            />
                            <div className="relative w-11 h-6 bg-gray-200 rounded-full peer peer-checked:bg-blue-500 transition-colors">
                              <div className="absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform peer-checked:translate-x-5"></div>
                            </div>
                          </label>
                        </td>
                        <td className="border border-gray-200  py-2 text-center flex justify-center">
                          <Link
                            href={`/specialcategorie/edit/${shop.userId}`}
                            className="bg-yellow-400 hover:bg-yellow-500 p-1 rounded flex justify-center w-fit items-center"
                          >
                            <Edit2 size={14} />
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}