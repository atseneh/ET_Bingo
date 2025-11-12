// src/hooks/useSounds.ts
'use client';

import { useEffect, useState, useCallback } from 'react';
import { getSoundManager } from '@/lib/sounds/client/SoundManager';
import type { SoundSystemConfig, Gender } from '@/lib/sounds/types';


/* eslint-disable react-hooks/exhaustive-deps */

export function useSounds() {
  const mgr = getSoundManager();
  const [config, setConfig] = useState<SoundSystemConfig>(() => mgr.getConfig());
  const [isReady, setReady] = useState(false);
  const [isLoading, setLoading] = useState(true);
  const [error, setError] = useState<string|null>(null);

  useEffect(() => {
    let unsubscribe: (() => void)|undefined;
    (async () => {
      try {
        setLoading(true);
        await mgr.initDB();
        await mgr.preloadSounds();
        
        setReady(true);
        unsubscribe = mgr.onConfigChange(setConfig);
      } catch (err) {
        console.error(err);
        setError('init failed');
      } finally {
        setLoading(false);
      }
    })();
    return () => {
      unsubscribe?.();
      mgr.stopAllSounds();
    };
  }, []);

  const playSound = useCallback((n: string) => {
    if (!isReady) return;
    mgr.playSound(n).catch(console.error);
  }, [isReady]);

  const setVolume = useCallback((v: number) => mgr.updateConfig({ volume: v }), []);
  const setGender = useCallback((g: Gender) => mgr.updateConfig({ gender: g }), []);
  const setSpeed  = useCallback((s: number) => mgr.updateConfig({ speed: s }), []);
  const toggleMute= useCallback(() => mgr.updateConfig({ enabled: !config.enabled }), [config.enabled]);

  return { config, isReady, isLoading, error, playSound, setVolume, setGender, setSpeed, toggleMute };
}
