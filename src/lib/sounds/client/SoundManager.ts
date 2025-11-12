// src/lib/sounds/client/SoundManager.ts

'use client';

import { SoundManager as Base } from '../SoundManager';
import type { SoundSystemConfig, ISoundManager } from '../types';

export class SoundManager extends Base implements ISoundManager {
  /* eslint-disable no-unused-vars, @typescript-eslint/no-unused-vars */
  private listeners: Array<(config: SoundSystemConfig) => void> = [];
  /* eslint-enable no-unused-vars, @typescript-eslint/no-unused-vars */

  constructor() {
    super();
    this.initAudioContext();
  }

  private initAudioContext() {
    if (typeof window === 'undefined') return;
    try {
      // @ts-expect-error - webkitAudioContext for Safari compatibility
      this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
      document.addEventListener('click', () => this.resumeAudio(), { once: true });
    } catch {}
  }

  private async resumeAudio() {
    if (this.audioContext?.state === 'suspended') {
      await this.audioContext.resume();
    }
  }

  private async getSoundDataFromDB(soundName: string): Promise<ArrayBuffer> {
    if (!this.db) throw new Error('Database not initialized');
    
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['sounds'], 'readonly');
      const store = transaction.objectStore('sounds');
      const request = store.get(soundName);
      
      request.onsuccess = () => {
        const result = request.result;
        if (result && result.data) {
          resolve(result.data);
        } else {
          reject(new Error(`Sound not found: ${soundName}`));
        }
      };
      
      request.onerror = () => {
        reject(new Error(`Failed to get sound: ${soundName}`));
      };
    });
  }

  override updateConfig(cfg: Partial<SoundSystemConfig>) {
    super.updateConfig(cfg);
    const full = this.getConfig();
    this.listeners.forEach(fn => fn(full));
  }

  /* eslint-disable no-unused-vars, @typescript-eslint/no-unused-vars */
  onConfigChange(fn: (config: SoundSystemConfig) => void) {
  /* eslint-enable no-unused-vars, @typescript-eslint/no-unused-vars */
    this.listeners.push(fn);
    fn(this.getConfig());
    return () => { this.listeners = this.listeners.filter(x => x !== fn); };
  }

  override async playSound(name: string, rate = 1.0) {
    if (!this.config.enabled || !this.audioContext || !this.db) return;
    try {
      const data = await this.getSoundDataFromDB(name);
      const buf = await this.audioContext.decodeAudioData(data.slice(0));
      const src = this.audioContext.createBufferSource();
      src.buffer = buf;
      src.playbackRate.value = rate;
      src.connect(this.audioContext.destination);
      src.start();
    } catch (error) {
      console.warn('Sound play failed:', error);
    }
  }

  override stopAllSounds() {
    // Stop all currently playing audio sources if we track them
    // For now, this is a no-op since we don't track individual sources
  }

  isReady(): boolean {
    return !!this.audioContext && !!this.db && this.config.enabled;
  }

  // Override preloadSounds to ensure proper initialization
  override async preloadSounds(): Promise<void> {
    try {
      console.log('🎵 === CLIENT SOUND MANAGER START ===');
      console.log('🎵 Client SoundManager: Starting preloadSounds...');
      console.log('🎵 AudioContext state:', this.audioContext?.state);
      console.log('🎵 Database available:', !!this.db);
      
      await super.preloadSounds();
      
      console.log('🎵 Client SoundManager: preloadSounds completed successfully');
      console.log('🎵 === CLIENT SOUND MANAGER END ===');
    } catch (error) {
      console.error('❌ Error in client preloadSounds:', error);
      console.log('🎵 === CLIENT SOUND MANAGER END (ERROR) ===');
      throw error;
    }
  }
}

let instance: SoundManager | null = null;

export const getSoundManager = (): SoundManager => {
  if (!instance) {
    instance = new SoundManager();
  }
  return instance;
};