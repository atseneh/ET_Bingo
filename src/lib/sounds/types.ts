// src/lib/sounds/types.ts
export type Gender = 'male' | 'female' | 'modern-formal-male' | 'modern-informal-male' | 'addis-amharic-male' | 'modern-amharic-male' | 'nexus-amharic-female' | 'nexus-amharic-male' | 'english';
export type SoundCategory = 'number' | 'effect';

export interface SoundConfig {
  name: string;
  file: string;
  category: SoundCategory;
  displayName?: string;
}

export interface SoundSystemConfig {
  gender: Gender;
  volume: number;
  enabled: boolean;
  speed: number;  
}

// Interface method parameters are expected to be unused in type definitions
/* eslint-disable @typescript-eslint/no-unused-vars, no-unused-vars */
export interface ISoundManager {
  initDB(): Promise<void>;
  preloadSounds(): Promise<void>;
  playSound(soundName: string, playbackRate?: number): Promise<void>;
  stopAllSounds(): void;
  updateConfig(config: Partial<SoundSystemConfig>): void;
  getConfig(): SoundSystemConfig;
  clearPreloadFlag(): void;
  isReady?(): boolean;
  getCacheStatus?(): Promise<{
    currentGender: string;
    lastPreloadedGender: string | null;
    soundsCached: boolean;
    totalSounds: number;
    metadata: any;
    databaseVersion?: number;
    databaseAvailable: boolean;
  }>;
  clearEntireCache?(): Promise<void>;
  debugCacheStatus?(): Promise<void>;
}
/* eslint-enable @typescript-eslint/no-unused-vars, no-unused-vars */