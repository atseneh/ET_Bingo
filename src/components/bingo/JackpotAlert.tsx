"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Confetti from "react-confetti";

interface JackpotAlertProps {
  isOpen: boolean;
  onClose: () => void;
  jackpotAmount: number;
  derashAmount: number;
  totalAmount: number;
}

export default function JackpotAlert({
  isOpen,
  onClose,
  jackpotAmount,
  derashAmount,
  totalAmount,
}: JackpotAlertProps) {
  const [windowDimensions, setWindowDimensions] = useState({ width: 0, height: 0 });

  // Get window dimensions for confetti
  useEffect(() => {
    const updateDimensions = () => {
      setWindowDimensions({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };

    updateDimensions();
    window.addEventListener('resize', updateDimensions);
    return () => window.removeEventListener('resize', updateDimensions);
  }, []);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 flex items-center justify-center z-[9999]"
        style={{ 
          background: 'rgba(0, 0, 0, 0.9)',
          backdropFilter: 'blur(1px)'
        }}
      >
        {/* Confetti Animation - Full Screen Coverage */}
        {windowDimensions.width > 0 && windowDimensions.height > 0 && (
          <Confetti
            width={windowDimensions.width}
            height={windowDimensions.height}
            recycle={true}
            numberOfPieces={300}
            gravity={0.2}
            initialVelocityY={15}
            initialVelocityX={5}
            colors={['#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4', '#feca57', '#ff9ff3', '#54a0ff', '#ffa726', '#66bb6a', '#ef5350', '#ab47bc', '#26a69a']}
            confettiSource={{
              x: 0,
              y: -50,
              w: windowDimensions.width,
              h: 100
            }}
            wind={0.1}
            friction={0.99}
            drawShape={(ctx) => {
              // Draw square confetti pieces
              const size = Math.random() * 8 + 4; // Random size between 4-12px
              ctx.fillRect(-size/2, -size/2, size, size);
            }}
          />
        )}

        {/* Main alert content */}
        <motion.div
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.5, opacity: 0 }}
          transition={{ type: "spring", duration: 0.5 }}
          className="text-center relative w-full h-screen flex flex-col justify-center items-center px-4"
        >
          {/* Header */}
          <motion.div
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-7xl font-bold text-yellow-400 mb-8"
            style={{ textShadow: '0 0 30px rgba(251, 191, 36, 1)' }}
          >
            JACKPOT
          </motion.div>

          {/* Jackpot Amount */}
          <motion.div
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="text-6xl font-bold text-yellow-400 mb-12"
            style={{ textShadow: '0 0 25px rgba(251, 191, 36, 0.9)' }}
          >
            {jackpotAmount.toFixed(2)}
          </motion.div>

          {/* Subheader */}
          <motion.div
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-5xl font-bold text-yellow-400 mb-6"
            style={{ textShadow: '0 0 25px rgba(251, 191, 36, 0.9)' }}
          >
            DERASH
          </motion.div>

          {/* Derash Amount */}
          <motion.div
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="text-6xl font-bold text-yellow-400 mb-12"
            style={{ textShadow: '0 0 25px rgba(251, 191, 36, 0.9)' }}
          >
            {derashAmount.toFixed(2)}
          </motion.div>

          {/* Footer */}
          <motion.div
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="text-5xl font-bold text-yellow-400 mb-6"
            style={{ textShadow: '0 0 25px rgba(251, 191, 36, 0.9)' }}
          >
            TOTAL
          </motion.div>

          {/* Total Amount */}
          <motion.div
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.7 }}
            className="text-7xl font-bold text-yellow-400 mb-8"
            style={{ textShadow: '0 0 30px rgba(251, 191, 36, 1)' }}
          >
            {totalAmount.toFixed(2)}
          </motion.div>

          {/* Currency */}
          <motion.div
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="text-4xl font-bold text-yellow-300 mb-16"
            style={{ textShadow: '0 0 20px rgba(251, 191, 36, 0.7)' }}
          >
            Birr
          </motion.div>

          {/* Close Button */}
          <motion.button
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.9 }}
            onClick={onClose}
            className="bg-red-600 hover:bg-red-700 text-white font-bold py-4 px-12 rounded-xl text-xl transition-all duration-200"
            style={{
              boxShadow: '0 4px 20px rgba(220, 38, 38, 0.6)',
            }}
            whileHover={{ 
              scale: 1.05,
              boxShadow: '0 6px 25px rgba(220, 38, 38, 0.8)'
            }}
            whileTap={{ scale: 0.95 }}
          >
            Close
          </motion.button>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
