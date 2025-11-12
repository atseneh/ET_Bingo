// src/components/CurrentCallDisplay.tsx
"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";



type ColorScheme = { 
  from: string; 
  to: string;
  border: string;
  highlight: string;
  gradient: string;
};

const COLOR_SCHEMES: ColorScheme[] = [
  { 
    from: "from-white", 
    to: "to-gray-100",
    border: "border-red-500",
    highlight: "bg-white/60",
    gradient: "radial-gradient(circle at 20% 20%, #ffffff, #b6b6b6)"
  },
  { 
    from: "from-red-900", 
    to: "to-red-800",
    border: "border-red-500",
    highlight: "bg-white/50",
    gradient: "radial-gradient(circle at 20% 20%, #FF0000, #910000)"
  },
  { 
    from: "from-blue-400", 
    to: "to-blue-500",
    border: "border-blue-500",
    highlight: "bg-white/50",
    gradient: "radial-gradient(circle at 20% 20%, #0000FF, #0000ad)"
  },
  { 
    from: "from-orange-900", 
    to: "to-orange-800",
    border: "border-orange-500",
    highlight: "bg-white/50",
    gradient: "radial-gradient(circle at 20% 20%, #FFA500, #9c6400)"
  },
  { 
    from: "from-green-900", 
    to: "to-green-800",
    border: "border-green-500",
    highlight: "bg-white/50",
    gradient: "radial-gradient(circle at 20% 20%, #008000, #004a00)"
  },
];

export default function CurrentCallDisplay({
  currentNumber,
  isLoading,
  getLetter,
  calledNumbers,
}: {
  currentNumber: number | null;
  isLoading: boolean;
  /* eslint-disable-next-line no-unused-vars */
  getLetter: (_n: number) => string;
  calledNumbers: number[];
}) {
  const [scheme, setScheme] = useState<ColorScheme>(COLOR_SCHEMES[0]);

  useEffect(() => {
    if (currentNumber != null) {
      setScheme(
        COLOR_SCHEMES[Math.floor(Math.random() * COLOR_SCHEMES.length)]
      );
    }
  }, [currentNumber]);

  return (
    <div className="relative flex-shrink-0 w-[360px]">
      {/* Header */}
      <div className="w-full bg-[#3b3b3b] text-white text-center py-2 font-semibold text-2xl rounded-t">
        {isLoading && (
          <p className="text-gray-500 text-xs bg-white">Loading Audio</p>
        )}
        Current Call
      </div>

      {/* Body */}
      <div className="relative w-full h-full max-h-[370px] bg-gradient-to-br from-gray-100 to-gray-300 shadow-inner shadow-gray-500/20 grid gap-4">
        {!isLoading && currentNumber == null && <p className="text-gray-500"></p>}

        {!isLoading && currentNumber != null && (
          <div className="relative">
            <div 
              className="mx-auto mt-6 mb-4 relative w-[250px] h-[250px] rounded-full"
              style={{
                background: scheme.gradient,
                boxShadow: `
                  inset 0.5rem 0.5rem 1.5rem 0.25rem rgba(255,255,255,0.3), 
                  inset -0.25rem -0.25rem 1.5rem 0.5rem rgba(0,0,0,0.4)
                `,
                position: 'relative',
              }}
            >
              {/* Bottom shadow (replicates the ::after pseudo-element from CSS) */}
              <div 
                className="absolute bottom-[-1rem] left-[17%] w-[70%] h-[0.75rem] rounded-full"
                style={{
                  background: 'radial-gradient(circle at 50% -150%, rgba(0,0,0,0.4), transparent)',
                }}
              />

              <motion.div
                key={currentNumber}
               
                className="
                  absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2
                  text-center
                  border-4 border-white
                  rounded-full
                 
                  flex flex-col items-center justify-center
                  
                  shadow-[inset_0_4px_8px_rgba(0,0,0,0.1)]
                "
                style={{
                  background:'radial-gradient(circle at 20% 20%, #ffffff, #b6b6b6)'
                }}
              >
                <div className={`border-2 w-[140px] h-[140px] rounded-full flex flex-col justify-center items-center ${scheme.border}`}>
                  <div className="text-[38px] font-extrabold text-gray-700">
                    {getLetter(currentNumber)}
                  </div>
                  <div className="text-[40px] font-extrabold text-gray-700 leading-none">
                    {currentNumber}
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        )}
        
        {calledNumbers.length > 0 && (
          <div className="bg-white h-fit font-bold py-3 text-gray-700 text-4xl text-center w-full">
            {calledNumbers.length} / 75
          </div>
        )}
      </div>
    </div>
  );
}