// services/welcome.service.ts
import { apiClient } from '@/lib/api-client';

export const WelcomeService = {
  async getWelcomeMessage(): Promise<{ message: string }> {
    try {
      return await apiClient.request('/welcome');
    } catch {
      return { message: '' };
    }
  },
};