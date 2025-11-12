// src/hooks/useSoundManager.ts
'use client';

import { useContext, useEffect, useState } from 'react';
import { ISoundManager, SoundSystemConfig } from '@/lib/sounds/types';
import { SoundManagerContext } from '@/context/SoundManagerContext';

// Create a fallback sound manager for when the provider is not available
class FallbackSoundManager implements ISoundManager {
  private audioContext: AudioContext | null = null;
  private isInitialized = false;
  private config: SoundSystemConfig = {
    gender: 'male',
    volume: 1,
    enabled: true,
    speed: 1,
  };

  async initDB(): Promise<void> {
    try {
      if (typeof window !== 'undefined' && !this.audioContext) {
        this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      this.isInitialized = true;
    } catch (error) {
      console.warn('Fallback sound manager init failed:', error);
    }
  }

  async preloadSounds(): Promise<void> {
    // No-op for fallback
  }

  async playSound(soundName: string, speed: number = 1): Promise<void> {
    if (!this.isInitialized) {
      console.warn('Fallback sound manager not initialized');
      return;
    }

    try {
      // Try to play sound using Web Audio API directly
      const audio = new Audio();
      audio.src = `/audio/${this.config.gender}/${soundName}.mp3`;
      audio.playbackRate = speed;
      audio.volume = this.config.volume;
      await audio.play();
    } catch (error) {
      console.warn('Fallback sound play failed:', error);
    }
  }

  stopAllSounds(): void {
    // No-op for fallback
  }

  updateConfig(config: Partial<SoundSystemConfig>): void {
    this.config = { ...this.config, ...config };
    // Store config in localStorage for future use
    if (typeof window !== 'undefined') {
      localStorage.setItem('soundVoice', this.config.gender);
      localStorage.setItem('soundSpeed', this.config.speed.toString());
      localStorage.setItem('soundVolume', this.config.volume.toString());
    }
  }

  getConfig(): SoundSystemConfig {
    return { ...this.config };
  }

  clearPreloadFlag(): void {
    // No-op for fallback
  }

  isReady(): boolean {
    return this.isInitialized;
  }
}

// Global fallback instance
let fallbackSoundManager: FallbackSoundManager | null = null;

const getFallbackSoundManager = (): FallbackSoundManager => {
  if (!fallbackSoundManager) {
    fallbackSoundManager = new FallbackSoundManager();
  }
  return fallbackSoundManager;
};

export const useSoundManager = (): ISoundManager | null => {
  const [fallbackManager, setFallbackManager] = useState<ISoundManager | null>(null);
  const [isFallbackInitialized, setIsFallbackInitialized] = useState(false);

  // Always try to get the context - this is safe now that we import directly
  const context = useContext(SoundManagerContext);

  // Initialize fallback if context is not available
  useEffect(() => {
    if (!context && !isFallbackInitialized) {
      const initializeFallback = async () => {
        try {
          const fallback = getFallbackSoundManager();
          await fallback.initDB();
          setFallbackManager(fallback);
          setIsFallbackInitialized(true);
        } catch (error) {
          console.warn('Failed to initialize fallback sound manager:', error);
          setIsFallbackInitialized(true); // Mark as initialized even if failed
        }
      };

      initializeFallback();
    }
  }, [context, isFallbackInitialized]);

  // Return context if available, otherwise return fallback
  return context || fallbackManager;
};