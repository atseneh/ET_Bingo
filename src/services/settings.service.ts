// services/settings.service.ts
import { apiClient } from '@/lib/api-client';

export type WinningPatternSettings = {
  checkRows: boolean;
  checkColumns: boolean;
  checkDiagonals: boolean;
  checkCorners: boolean;
  checkMiddle: boolean;
};

export type SoundSettings = {
  soundSpeed: number;
  voiceType: 'male' | 'female' | 'modern-formal-male' | 'modern-informal-male' | 'addis-amharic-male' | 'modern-amharic-male' | 'nexus-amharic-female' | 'nexus-amharic-male' | 'english';
};

export type FireworkSettings = {
  enabled: boolean;
};

export type UserSettings = WinningPatternSettings & SoundSettings & FireworkSettings;

// API Response type
export type SettingsApiResponse = {
  success: boolean;
  data: {
    soundSpeed: number | null;
    voiceType: string | null;
    gameRule: string | null;
    checkRows: boolean;
    checkColumns: boolean;
    checkDiagonals: boolean;
    checkCorners: boolean;
    checkMiddle: boolean;
    firework: boolean;
  };
};

export const SettingsService = {
  async getWinningPatternSettings(token: string): Promise<WinningPatternSettings> {
    try {
      return await apiClient.authenticatedRequest('/dashboard/check/winning-pattern', token);
    } catch {
      return { checkRows: false, checkColumns: false, checkDiagonals: false, checkCorners: false, checkMiddle: false };
    }
  },

  async getFireworkSettings(token: string): Promise<FireworkSettings> {
    try {
      return await apiClient.authenticatedRequest('/dashboard/check/firework', token);
    } catch {
      return { enabled: false };
    }
  },

  async getVoiceSpeed(token: string): Promise<{ speed: number }> {
    try {
      return await apiClient.authenticatedRequest('/dashboard/set/voice-speed', token);
    } catch {
      return { speed: 1 };
    }
  },

  async getUserSettings(token: string): Promise<UserSettings> {
    try {
      // This endpoint returns all user settings in one call
      const response: SettingsApiResponse = await apiClient.authenticatedRequest('/dashboard/settings', token);
      
      if (response.success && response.data) {
        // Transform the API response to our UserSettings format
        return {
          soundSpeed: response.data.soundSpeed ?? parseFloat(localStorage.getItem('soundSpeed') || '1'),
          voiceType: (response.data.voiceType as SoundSettings['voiceType']) ?? (localStorage.getItem('soundVoice') as SoundSettings['voiceType']) ?? 'male',
          checkRows: response.data.checkRows,
          checkColumns: response.data.checkColumns,
          checkDiagonals: response.data.checkDiagonals,
          checkCorners: response.data.checkCorners,
          checkMiddle: response.data.checkMiddle,
          enabled: response.data.firework,
        };
      }
      
      throw new Error('Invalid response format');
    } catch {
      // Fallback to individual endpoints if the main endpoint fails
      try {
        const [winningPattern, firework, voiceSpeed] = await Promise.all([
          this.getWinningPatternSettings(token),
          this.getFireworkSettings(token),
          this.getVoiceSpeed(token),
        ]);

        return {
          ...winningPattern,
          soundSpeed: voiceSpeed.speed,
          voiceType: 'male', // Default fallback
          enabled: firework.enabled,
        };
      } catch {
        // Final fallback to localStorage
        return {
          soundSpeed: parseFloat(localStorage.getItem('soundSpeed') || '1'),
          voiceType: (localStorage.getItem('soundVoice') as SoundSettings['voiceType']) || 'male',
          checkRows: localStorage.getItem('patternHorizontal') === 'true',
          checkColumns: localStorage.getItem('patternVertical') === 'true',
          checkDiagonals: localStorage.getItem('patternDiagonal') === 'true',
          checkCorners: localStorage.getItem('patternFourCorners') === 'true',
          checkMiddle: localStorage.getItem('patternFourMiddle') === 'true',
          enabled: localStorage.getItem('firework') === 'true',
        };
      }
    }
  },

  async updateUserSettings(token: string, settings: UserSettings): Promise<{ success: boolean }> {
    try {
      // Always send all fields in the correct format
      const apiSettings = {
        soundSpeed: settings.soundSpeed,
        voiceType: settings.voiceType,
        checkRows: settings.checkRows,
        checkColumns: settings.checkColumns,
        checkDiagonals: settings.checkDiagonals,
        checkCorners: settings.checkCorners,
        checkMiddle: settings.checkMiddle,
        firework: settings.enabled,
      };

      // Use the main settings endpoint for updates
      const response = await apiClient.authenticatedRequest<{ success: boolean }>('/dashboard/settings', token, { 
        method: 'POST', 
        body: apiSettings 
      });
      
      return { success: response.success || false };
    } catch (error) {
      console.error('Failed to update settings:', error);
      return { success: false };
    }
  },

  async saveSoundAndColor(token: string, soundPreference: string, colorPreference: string): Promise<{ success: boolean }> {
    try {
      return await apiClient.authenticatedRequest('/dashboard/save-settings', token, { 
        method: 'POST', 
        params: { soundPreference, colorPreference } 
      });
    } catch {
      return { success: false };
    }
  },

  async getVoiceType(token: string): Promise<{ voiceType: SoundSettings['voiceType'] }> {
    try {
      return await apiClient.authenticatedRequest('/dashboard/male-or-female', token);
    } catch {
      return { voiceType: 'male' };
    }
  },

  async getAudioFiles(token: string, soundPreference: string, colorPreference: string): Promise<any> {
    try {
      return await apiClient.authenticatedRequest('/dashboard/audio-files', token, { 
        params: { soundPreference, colorPreference } 
      });
    } catch {
      return [];
    }
  },
};