// src/components/bingo/BingoBoard.tsx
"use client";

import { motion } from "framer-motion";
import { BINGO_LETTERS } from "@/lib/sounds/constants";

export default function BingoBoard({
  calledNumbers,
}: {
  calledNumbers: number[];
}) {
  return (
    <div className="w-full h-full grid grid-cols-[90px_repeat(15,_1fr)] gap-1 bg-black border-6 border-black ">
      {/* The “B I N G O” header column */}
      {BINGO_LETTERS.map((letter, row) => (
        <div
          key={letter}
          className="flex items-center justify-center bg-red-600 text-white font-bold text-4xl border-2 border-black"
          style={{ gridRowStart: row + 1 }}
        >
          {letter}
        </div>
      ))}

      {/* 1–75 cells, each 1fr wide */}
      {Array.from({ length: 75 }, (_, idx) => {
        const num = idx + 1;
        const called = calledNumbers.includes(num);
        return (
<motion.div
            key={num}
            initial={false}
            animate={{
              backgroundColor: called ? "#eeece7" : "#616161",
              color: called ? "#1062e6" : "#000000",
              borderColor: called ? "#fb7100" : "#000000",
              borderWidth: called ? 5 : 2,
            }}
            transition={{ duration: 0.3 }}
            className="w-full h-20 flex items-center justify-center text-[43px] font-bold"
            style={{
              borderStyle: "solid",
              borderRadius: called ? 20 : 0,
            }}
          >
            {num}
          </motion.div>
        );
      })}
    </div>
  );
}
