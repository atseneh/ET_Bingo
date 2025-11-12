"use client";

import { useEffect, useState } from "react";

export default function GameControls({
  isLoading,
  isRunning,
  gameOver,
  isShuffling,
  calledNumbers,
  shuffleAnimation,
  startGame,
  pauseGame,
  checkWinner,
  resetGame,
  toggleFullscreen,
  // eslint-disable-next-line no-unused-vars, @typescript-eslint/no-unused-vars
  betAmount: _betAmount,
  hasShuffled
}: {
  isLoading: boolean;
  isRunning: boolean;
  gameOver: boolean;
  isShuffling: boolean;
  calledNumbers: number[];
  shuffleAnimation: () => Promise<void>;
  startGame: () => void;
  pauseGame: () => void;
  checkWinner: () => void;
  resetGame: () => void;
  toggleFullscreen: () => void;
  betAmount: number;
  hasShuffled: boolean;
}) {
    const [isFullscreen, setIsFullscreen] = useState<boolean>(
    typeof document !== "undefined" && !!document.fullscreenElement
  );

  useEffect(() => {
    const onChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);


  
  return (
    <>
      <div className="mt-auto flex ml-96 gap-6">
        <button
          onClick={shuffleAnimation}
          disabled={isLoading || gameOver || isShuffling || calledNumbers.length > 1 || hasShuffled}
          className={`px-8 py-2 font-semibold rounded transition-colors ${
            hasShuffled 
              ? "bg-gray-500 text-gray-300 cursor-not-allowed" 
              : "bg-[#00bcd4] hover:bg-[#00acc1] text-white"
          } disabled:bg-gray-300 disabled:text-gray-500 disabled:cursor-not-allowed`}
          title={hasShuffled ? "Shuffle already used for this game" : "Shuffle the balls"}
        >
          {hasShuffled ? "SHUFFLE" : "SHUFFLE"}
        </button>

        <button
          onClick={startGame}
          disabled={isRunning || gameOver || isLoading}
          className="bg-[#00bcd4] hover:bg-[#00acc1] text-white px-8 py-2 font-semibold rounded transition-colors disabled:bg-gray-300 disabled:text-gray-500 disabled:cursor-not-allowed"
        >
          START
        </button>

        <button
          onClick={pauseGame}
          disabled={!isRunning || isLoading}
          className="bg-yellow-600  text-white px-8 py-2 font-semibold rounded transition-colors disabled:bg-gray-300 disabled:text-gray-500 disabled:cursor-not-allowed"
        >
          PAUSE
        </button>

        <button
          onClick={checkWinner}
          disabled={calledNumbers.length === 0 || isLoading}
          className="bg-[#00bcd4] text-white px-8 py-2 font-semibold rounded transition-colors disabled:bg-gray-300 disabled:text-gray-500 disabled:cursor-not-allowed"
        >
          CHECK
        </button>

        <button
          onClick={resetGame}
          disabled={calledNumbers.length === 0 || isLoading}
          className="bg-red-600  text-white px-8 py-2 font-semibold rounded transition-colors disabled:bg-gray-300 disabled:text-gray-500  disabled:cursor-not-allowed"
        >
          RESET
        </button>
      </div>

      <div className="absolute bottom-2 right-2">
        <button
          onClick={toggleFullscreen}
          disabled={isLoading}
          className="bg-[#f50057] hover:bg-[#ff4081] text-white px-2 py-2 -mb-2 -mr-2 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-3xl"
        >
          {isFullscreen ? "Exit Fullscreen" : "Go Fullscreen"}
        </button>
      </div>
    </>
  );
}
