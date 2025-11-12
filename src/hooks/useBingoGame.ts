// src/hooks/useBingoGame.ts
"use client";

import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from "react";
import { useSoundManager } from "@/hooks/useSoundManager";
import { useSettings } from "@/hooks/useSettings";
import { BINGO_NUMBER_COUNT, BASE_DRAW_INTERVAL_MS } from "@/lib/bingoConfig";

export function useBingoGame() {
  // --- state ---
  const [calledNumbers, setCalledNumbers] = useState<number[]>([]);
  const [currentNumber, setCurrentNumber] = useState<number | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [isShuffling, setIsShuffling] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [audioError, setAudioError] = useState<string | null>(null);
  const [hasShuffled, setHasShuffled] = useState(false);

  // --- refs & context ---
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const available = useRef<number[]>([]);
  const soundManager = useSoundManager();
  const { settings, isInitialized } = useSettings();
  const router = useRouter();

  // expose for MiniTab
  useEffect(() => {
    if (typeof window !== "undefined") {
      // @ts-expect-error-error
      window.calledNumbers = calledNumbers;
    }
  }, [calledNumbers]);

  // --- read current speed from settings with fallback ---
  const speed: number = settings?.soundSpeed || parseFloat(localStorage.getItem("soundSpeed") || "1");

  // --- persisted bet amount ---
  const betAmount = (() => {
    if (typeof window === "undefined") return 0;
    const raw = sessionStorage.getItem("betAmount");
    const n = raw ? parseFloat(raw) : NaN;
    return isNaN(n) ? 0 : n;
  })();

  // --- persisted bet amount ---
  const totalStake = (() => {
    if (typeof window === "undefined") return 0;
    const raw = sessionStorage.getItem("totalStake");
    const n = raw ? parseFloat(raw) : NaN;
    return isNaN(n) ? 0 : n;
  })();

  // --- B/I/N/G/O helper ---
  const getLetter = (n: number) =>
    n <= 15 ? "B" : n <= 30 ? "I" : n <= 45 ? "N" : n <= 60 ? "G" : "O";

  // --- play sounds safely ---
  const playNumber = async (n: number) => {
    if (!soundManager) {
      console.warn('Sound manager not available for number playback');
      return;
    }
    try {
      //await soundManager.playSound(`${getLetter(n)}-${n}`, speed); //if we want to also speed up the audio
      await soundManager.playSound(`${getLetter(n)}-${n}`, 1);
    } catch (error) {
      console.warn('Failed to play number sound:', error);
    }
  };
  
  const playEffect = async (fx: string) => {
    if (!soundManager) {
      console.warn('Sound manager not available for effect playback');
      return;
    }
    try {
      await soundManager.playSound(fx);
    } catch (error) {
      console.warn('Failed to play effect sound:', error);
    }
  };

  // --- draw one new ball ---
  const drawOne = () => {
    if (available.current.length === 0) {
      endGame();
      return;
    }
    const idx = Math.floor(Math.random() * available.current.length);
    const num = available.current.splice(idx, 1)[0];
    setCalledNumbers((p) => [...p, num]);
    setCurrentNumber(num);
    playNumber(num);
  };

  // --- controls ---
  const startGame = () => {
    if (isRunning || gameOver) return;

    // interval adjusts by speed: higher speed → shorter delay
    const intervalMs = BASE_DRAW_INTERVAL_MS * speed;
    drawOne();
    intervalRef.current = setInterval(drawOne, intervalMs);
    setIsRunning(true);
    setHasShuffled(false);
  };

  const pauseGame = () => {
    playEffect("paused");
    if (intervalRef.current) clearInterval(intervalRef.current);
    intervalRef.current = null;
    setIsRunning(false);
    // Don't reset hasShuffled here - it should persist through pause/resume
  };

  const resetGame = () => {
    // pauseGame();
    setCalledNumbers([]);
    setCurrentNumber(null);
    setGameOver(false);
    setHasShuffled(false);
    available.current = Array.from({ length: BINGO_NUMBER_COUNT }, (_, i) => i + 1);
    playEffect("reset");
    router.push("/bingo");
  };

  const endGame = () => {
    pauseGame();
    setGameOver(true);
    playEffect("bingo");
  };

  const shuffleAnimation = async () => {
    if (isShuffling || hasShuffled) return;
    setIsShuffling(true);
    setHasShuffled(true); // Mark as used for this game session
    await playEffect("shuffle");
    setTimeout(() => setIsShuffling(false), 3500);
  };

  const toggleFullscreen = () => {
    if (typeof document === "undefined") return;
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.();
    } else {
      document.exitFullscreen?.();
    }
  };

  // --- Apply settings to SoundManager when settings change ---
  useEffect(() => {
    if (soundManager && settings && isInitialized) {
      // Apply saved voice type (gender) and speed settings
      console.log('Applying settings in useBingoGame:', {
        gender: settings.voiceType,
        speed: settings.soundSpeed,
      });
      soundManager.updateConfig({
        gender: settings.voiceType,
        speed: settings.soundSpeed,
      });
    }
  }, [soundManager, settings, isInitialized]);

  // --- initial setup ---
  useEffect(() => {
    available.current = Array.from(
      { length: BINGO_NUMBER_COUNT },
      (_, i) => i + 1
    );

    const initializeAudio = async () => {
      if (!soundManager) {
        // Wait a bit for the sound manager to initialize
        setTimeout(() => {
          if (!soundManager) {
            setAudioError("Audio manager unavailable - using fallback mode");
            setIsLoading(false);
          }
        }, 2000);
        return;
      }

      try {
        setIsLoading(true);
        setAudioError(null);
        
        await soundManager.initDB();
        await soundManager.preloadSounds();
        
        // Apply settings after initialization if not already applied
        if (settings && isInitialized) {
          soundManager.updateConfig({
            gender: settings.voiceType,
            speed: settings.soundSpeed,
          });
        }
        
        setIsLoading(false);
      } catch (error) {
        console.warn('Audio initialization failed:', error);
        setAudioError("Audio load failed - using fallback mode");
        setIsLoading(false);
      }
    };

    initializeAudio();

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      soundManager?.stopAllSounds();
    };
  }, [soundManager, settings, isInitialized]);

  return {
    // game state
    calledNumbers,
    currentNumber,
    isRunning,
    gameOver,
    isShuffling,
    isLoading,
    audioError,
    betAmount,
    totalStake,
    hasShuffled,

    // controls
    startGame,
    pauseGame,
    resetGame,
    endGame,
    shuffleAnimation,
    toggleFullscreen,

    // helpers
    getLetter,
    playEffectSound: playEffect,
  };
}
