'use client';

import { useContext } from 'react';
import { useSession } from 'next-auth/react';
import { SettingsContext } from '@/context/SettingsContext';

export const useSettings = () => {
  const { data: session } = useSession();
  const settingsContext = useContext(SettingsContext);
  
  if (settingsContext === undefined) {
    // Return fallback values when provider is not available
    return {
      settings: {
        soundSpeed: 1,
        voiceType: 'male' as const,
        checkRows: true,
        checkColumns: true,
        checkDiagonals: true,
        checkCorners: false,
        checkMiddle: false,
        enabled: true,
      },
      isLoading: false,
      error: null,
      updateSettings: async () => false,
      refreshSettings: async () => {},
      isInitialized: true,
      isAuthenticated: !!session?.user?.token,
      userId: session?.user?.user?.id,
    };
  }
  
  return {
    ...settingsContext,
    isAuthenticated: !!session?.user?.token,
    userId: session?.user?.user?.id,
  };
}; 