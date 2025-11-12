// src/context/SoundManagerContext.tsx
'use client';

import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { getSoundManager } from '@/lib/sounds/client/SoundManager';
import { ISoundManager } from '@/lib/sounds/types';

const SoundManagerContext = createContext<ISoundManager | null>(null);

// Export the context for use in hooks
export { SoundManagerContext };

// Performance optimization: Lazy sound manager initialization
let soundManagerInstance: ISoundManager | null = null;



export const SoundManagerProvider = ({ 
  children 
}: { 
  children: React.ReactNode 
}) => {
  const [manager, setManager] = useState<ISoundManager | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);

  // Performance optimization: Lazy initialization
  const initializeSoundManager = useCallback(async () => {
    if (soundManagerInstance) {
      setManager(soundManagerInstance);
      setIsInitialized(true);
      return;
    }

    try {
      const manager = getSoundManager();
      soundManagerInstance = manager;
      setManager(manager);
      
      // Performance optimization: Initialize DB in background
      manager.initDB().catch(console.error);
      
      setIsInitialized(true);
    } catch (error) {
      console.error('Failed to initialize sound manager:', error);
      setIsInitialized(true); // Mark as initialized even if failed
    }
  }, []);

  // Performance optimization: Initialize only when needed
  useEffect(() => {
    // Initialize sound manager immediately since we don't depend on settings
    if (!isInitialized) {
      initializeSoundManager();
    }
  }, [isInitialized, initializeSoundManager]);

  // Performance optimization: Apply settings with debouncing
  useEffect(() => {
    if (manager) {
      // Try to get settings from localStorage as fallback
      const voiceType = localStorage.getItem('soundVoice') as 'male' | 'female' | 'modern-formal-male' | 'modern-informal-male' | 'addis-amharic-male' | 'modern-amharic-male' | 'nexus-amharic-female' | 'nexus-amharic-male' | 'english' || 'male';
      const soundSpeed = parseFloat(localStorage.getItem('soundSpeed') || '1');
      
      // Debounce settings application to prevent rapid updates
      const timer = setTimeout(() => {
        manager.updateConfig({
          gender: voiceType,
          speed: soundSpeed,
        });
      }, 100);

      return () => clearTimeout(timer);
    }
  }, [manager]);

  // Performance optimization: Cleanup on unmount
  useEffect(() => {
    return () => {
      if (manager) {
        try {
          manager.stopAllSounds();
        } catch (error) {
          console.error('Error stopping sounds:', error);
        }
      }
    };
  }, [manager]);

  // Debug: Expose sound manager globally for console access
  useEffect(() => {
    if (manager && typeof window !== 'undefined') {
      (window as any).soundManager = manager;
      console.log('🔧 Sound manager exposed globally as window.soundManager for debugging');
    }
  }, [manager]);

  return (
    <SoundManagerContext.Provider value={manager}>
      {children}
    </SoundManagerContext.Provider>
  );
};

export const useSoundManager = () => {
  const context = useContext(SoundManagerContext);
  return context;
};
