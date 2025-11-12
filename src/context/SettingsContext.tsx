/* eslint-disable no-unused-vars, @typescript-eslint/no-unused-vars */
'use client';

import React, { createContext, useContext, useEffect, useState, ReactNode, useCallback, useMemo } from 'react';
import { useSessionContext } from '@/context/SessionContext';
import { SettingsService, UserSettings } from '@/services/settings.service';
import { setWinFlags } from '@/lib/winFlags';

interface SettingsContextType {
  settings: UserSettings | null;
  isLoading: boolean;
  error: string | null;
  updateSettings: (newSettings: Partial<UserSettings>) => Promise<boolean>;
  refreshSettings: () => Promise<void>;
  isInitialized: boolean;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

// Export the context for use in hooks
export { SettingsContext };

// Performance optimization: Default settings fallback
const DEFAULT_SETTINGS: UserSettings = {
  soundSpeed: 1,
  voiceType: 'male',
  checkRows: true,
  checkColumns: true,
  checkDiagonals: true,
  checkCorners: false,
  checkMiddle: false,
  enabled: true,
};

// Performance optimization: Settings cache
const settingsCache = new Map<string, { settings: UserSettings; timestamp: number }>();
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

export const SettingsProvider = ({ children }: { children: ReactNode }) => {
  const { session } = useSessionContext();
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);

  // Performance optimization: Memoized cache key
  const cacheKey = useMemo(() => {
    return session?.user?.token ? `settings_${session.user.id}` : 'anonymous';
  }, [session?.user?.token, session?.user?.id]);

  // Performance optimization: Load settings from cache first
  const loadSettingsFromCache = useCallback(() => {
    const cached = settingsCache.get(cacheKey);
    if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
      setSettings(cached.settings);
      setIsInitialized(true);
      setIsLoading(false);
      return true;
    }
    return false;
  }, [cacheKey]);

  // Performance optimization: Load settings from localStorage
  const loadSettingsFromStorage = useCallback(() => {
    try {
      const fallbackSettings: UserSettings = {
        soundSpeed: parseFloat(localStorage.getItem('soundSpeed') || '1'),
        voiceType: (localStorage.getItem('soundVoice') as UserSettings['voiceType']) || 'male',
        checkRows: localStorage.getItem('patternHorizontal') !== 'false',
        checkColumns: localStorage.getItem('patternVertical') !== 'false',
        checkDiagonals: localStorage.getItem('patternDiagonal') !== 'false',
        checkCorners: localStorage.getItem('patternFourCorners') === 'true',
        checkMiddle: localStorage.getItem('patternFourMiddle') === 'true',
        enabled: localStorage.getItem('firework') !== 'false',
      };
      return fallbackSettings;
    } catch {
      return DEFAULT_SETTINGS;
    }
  }, []);

  const loadSettings = useCallback(async () => {
    // Performance optimization: Use cached settings if available
    if (loadSettingsFromCache()) {
      return;
    }

    if (!session?.user?.token) {
      // For unauthenticated users, load settings from localStorage
      const fallbackSettings = loadSettingsFromStorage();
      setSettings(fallbackSettings);
      setIsInitialized(true);
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      setError(null);
      
      // Performance optimization: Load user settings from API with timeout
      const settingsPromise = SettingsService.getUserSettings(session.user.token);
      const timeoutPromise = new Promise<never>((_, reject) => 
        setTimeout(() => reject(new Error('Settings timeout')), 5000)
      );

      const userSettings = await Promise.race([settingsPromise, timeoutPromise]);
      
      // Performance optimization: Cache the settings
      settingsCache.set(cacheKey, { settings: userSettings, timestamp: Date.now() });
      
      setSettings(userSettings);

      // Update win flags with loaded settings
      setWinFlags({
        checkRows: userSettings.checkRows,
        checkColumns: userSettings.checkColumns,
        checkDiagonals: userSettings.checkDiagonals,
        checkCorners: userSettings.checkCorners,
        checkMiddle: userSettings.checkMiddle,
      });

      // Performance optimization: Batch localStorage writes
      const localStorageUpdates = [
        ['soundSpeed', userSettings.soundSpeed.toString()],
        ['soundVoice', userSettings.voiceType],
        ['patternHorizontal', userSettings.checkRows.toString()],
        ['patternVertical', userSettings.checkColumns.toString()],
        ['patternDiagonal', userSettings.checkDiagonals.toString()],
        ['patternFourCorners', userSettings.checkCorners.toString()],
        ['patternFourMiddle', userSettings.checkMiddle.toString()],
        ['firework', userSettings.enabled.toString()],
      ];

      // Batch write to localStorage
      localStorageUpdates.forEach(([key, value]) => {
        localStorage.setItem(key, value);
      });

      setIsInitialized(true);
    } catch (err) {
      console.error('Failed to load settings:', err);
      setError('Failed to load settings');

      // Performance optimization: Use fallback settings immediately
      const fallbackSettings = loadSettingsFromStorage();
      setSettings(fallbackSettings);
      setIsInitialized(true);
    } finally {
      setIsLoading(false);
    }
  }, [session?.user?.token, cacheKey, loadSettingsFromCache, loadSettingsFromStorage]);

  const updateSettings = async (newSettings: Partial<UserSettings>): Promise<boolean> => {
    if (!session?.user?.token || !settings) return false;

    try {
      // Always send the full settings object
      const fullSettings: UserSettings = { ...settings, ...newSettings };
      const result = await SettingsService.updateUserSettings(session.user.token, fullSettings);
      
      if (result.success) {
        setSettings(fullSettings);
        
        // Update cache
        settingsCache.set(cacheKey, { settings: fullSettings, timestamp: Date.now() });
        
        // Update win flags
        if (newSettings.checkRows !== undefined || newSettings.checkColumns !== undefined || 
            newSettings.checkDiagonals !== undefined || newSettings.checkCorners !== undefined || 
            newSettings.checkMiddle !== undefined) {
          setWinFlags({
            checkRows: fullSettings.checkRows,
            checkColumns: fullSettings.checkColumns,
            checkDiagonals: fullSettings.checkDiagonals,
            checkCorners: fullSettings.checkCorners,
            checkMiddle: fullSettings.checkMiddle,
          });
        }

        // Performance optimization: Batch localStorage updates
        const updates = [];
        if (newSettings.soundSpeed !== undefined) updates.push(['soundSpeed', newSettings.soundSpeed.toString()]);
        if (newSettings.voiceType !== undefined) updates.push(['soundVoice', newSettings.voiceType]);
        if (newSettings.checkRows !== undefined) updates.push(['patternHorizontal', newSettings.checkRows.toString()]);
        if (newSettings.checkColumns !== undefined) updates.push(['patternVertical', newSettings.checkColumns.toString()]);
        if (newSettings.checkDiagonals !== undefined) updates.push(['patternDiagonal', newSettings.checkDiagonals.toString()]);
        if (newSettings.checkMiddle !== undefined) updates.push(['patternFourMiddle', newSettings.checkMiddle.toString()]);
        if (newSettings.checkCorners !== undefined) updates.push(['patternFourCorners', newSettings.checkCorners.toString()]);
        if (newSettings.enabled !== undefined) updates.push(['firework', newSettings.enabled.toString()]);

        updates.forEach(([key, value]) => {
          localStorage.setItem(key, value);
        });

        return true;
      }
      return false;
    } catch (err) {
      console.error('Failed to update settings:', err);
      return false;
    }
  };

  const refreshSettings = async () => {
    // Performance optimization: Clear cache before refresh
    settingsCache.delete(cacheKey);
    await loadSettings();
  };

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  const value: SettingsContextType = {
    settings,
    isLoading,
    error,
    updateSettings,
    refreshSettings,
    isInitialized,
  };

  return (
    <SettingsContext.Provider value={value}>
      {children}
    </SettingsContext.Provider>
  );
}; 