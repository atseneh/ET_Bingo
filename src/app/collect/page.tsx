// src/components/NumberEntry.tsx
"use client";

import React, { useState } from "react";

const MAX_SLOTS = 5;

export default function NumberEntry() {
  const [slots, setSlots] = useState<string[]>([]);
  const [current, setCurrent] = useState("");
  const [price, setPrice] = useState<number | null>(null);

  // Prompt for price once, on first push
  const ensurePrice = () => {
    if (price !== null) return true;
    const input = prompt("Please enter the price per cartela:");
    if (!input) return false;
    const num = parseFloat(input);
    if (isNaN(num) || num <= 0) {
      alert("Invalid price.");
      return false;
    }
    setPrice(num);
    return true;
  };

  const pushSlot = () => {
    if (current.length === 0) return;
    const n = parseInt(current, 10);
    if (isNaN(n) || n < 1 || n > 150) {
      alert("Enter a number between 1 and 150.");
      return;
    }
    if (slots.length >= MAX_SLOTS) return;
    if (!ensurePrice()) return;
    setSlots((s) => [...s, current]);
    setCurrent("");
  };

  const removeSlot = (idx: number) => {
    setSlots((s) => s.filter((_, i) => i !== idx));
  };

  const handleDigit = (d: string) => {
    if (current.length >= 3) return;
    setCurrent((c) => (c + d).slice(0, 3));
  };

  const handleBack = () => {
    setCurrent((c) => c.slice(0, -1));
  };

  const handleSubmit = () => {
    alert(`Submitting ${slots.join(", ")} at $${price!.toFixed(2)} each`);
    // … your save logic here …
    setSlots([]);
    setCurrent("");
    setPrice(null);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 p-4 space-y-6">
      {/* Totals Card */}
      <div className="bg-white rounded-lg shadow p-4 flex w-full max-w-md justify-between">
        <div>
          <div className="text-sm text-gray-600">Total Cartelas</div>
          <div className="text-2xl font-bold">{slots.length}</div>
        </div>
        <div className="text-right">
          <div className="text-sm text-gray-600">Total Price</div>
          <div className="text-2xl font-bold">
            ${((slots.length * (price ?? 0)) || 0).toFixed(2)}
          </div>
        </div>
      </div>

      {/* Display / Input */}
      <div className="w-full max-w-md">
        <input
          type="text"
          readOnly
          placeholder="Enter number"
          value={current}
          className="w-full text-center text-xl py-3 bg-white rounded-lg border border-gray-300 mb-4"
        />

        {/* Slots */}
        <div className="flex space-x-6 mb-4  justify-center">
          {slots.map((num, i) => (
            <div key={i} className="relative">
              <div className="bg-gray-200 text-gray-800  font-semibold px-3 py-1 rounded-full w-16 h-16 flex items-center justify-center text-2xl font-bold">
                {num}
              </div>
              <button
                onClick={() => removeSlot(i)}
                className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 text-xs flex items-center justify-center"
              >
                ×
              </button>
            </div>
          ))}
          {Array.from({ length: MAX_SLOTS - slots.length }).map((_, i) => (
            <div
              key={i}
              className="w-16 h-16 rounded-full bg-gray-300 flex-shrink-0"
            />
          ))}
        </div>

        {/* Keypad */}
        <div className="grid grid-cols-3 gap-3 mb-4">
          {["1","2","3","4","5","6","7","8","9"].map((d) => (
            <button
              key={d}
              onClick={() => handleDigit(d)}
              className="py-4 bg-white rounded-lg shadow text-xl font-bold"
            >
              {d}
            </button>
          ))}
          <div />
          <button
            onClick={() => handleDigit("0")}
            className="py-4 bg-white rounded-lg shadow text-xl font-bold"
          >
            0
          </button>
          <button
            onClick={handleBack}
            className="py-4 bg-red-400 rounded-lg shadow text-xl font-bold text-white"
          >
            X
          </button>
        </div>

        {/* Actions */}
        <div className="flex space-x-4">
          <button
            onClick={pushSlot}
            disabled={slots.length >= MAX_SLOTS || current.length === 0}
            className="flex-1 py-3 bg-blue-500 text-white rounded-lg text-lg font-semibold disabled:opacity-50"
          >
            Push
          </button>
          <button
            onClick={handleSubmit}
            disabled={slots.length < MAX_SLOTS}
            className="flex-1 py-3 bg-green-500 text-white rounded-lg text-lg font-semibold disabled:opacity-50"
          >
            Submit
          </button>
        </div>
      </div>
    </div>
  );
}
