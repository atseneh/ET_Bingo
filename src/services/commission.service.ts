// services/commission.service.ts
import { apiClient } from '@/lib/api-client';

export type CommissionSettings = {
  // Define based on your API response
  ranges: {
    minCount: number;
    maxCount: number;
    multiplier: number;
  }[];
};

export type CommissionRange = {
  minCount: number;
  maxCount: number;
  multiplier: number;
};

export const CommissionService = {
  async getApiSettings(token: string): Promise<CommissionSettings> {
    try {
      const response = await apiClient.authenticatedRequest<any>('/usercommissions/api-settings', token);
      return response?.data ?? { ranges: [] };
    } catch {
      return { ranges: [] };
    }
  },

  async getUserCommissions(token: string, userId: string): Promise<CommissionSettings> {
    try {
      const response = await apiClient.authenticatedRequest<any>(`/usercommissions/edit/${userId}`, token);
      return response?.data ?? { ranges: [] };
    } catch {
      return { ranges: [] };
    }
  },

  async saveUserCommissions(token: string, userId: string, ranges: CommissionRange[]): Promise<{ success: boolean; message?: string }> {
    try {
      return await apiClient.authenticatedRequest('/usercommissions/save', token, {
        method: 'POST',
        body: { userId, ranges },
      });
    } catch (error) {
      const err = error as Error;
      return { success: false, message: err.message };
    }
  },
};