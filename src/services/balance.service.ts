// services/balance.service.ts
import { apiClient } from '@/lib/api-client';

export type BalanceData = {
  userId: string;
  calculatedBalance: number;
  userName: string;
  fullName: string;
  shopName: string;
  address: string;
  credit: number;
  balance: number;
  status: number;
  percentage: number;
  lastTopUpDate: string;
};

export type BalanceApiResponse = {
  success: boolean;
  data: BalanceData;
};

export type TopupPayload = {
  userId: string;
  amount: number;
};

export type CommissionRange = {
  minCount: number;
  maxCount: number;
  multiplier: number;
};

export type SaveCommissionsPayload = {
  userId: string;
  ranges: CommissionRange[];
};

export const BalanceService = {
  async topupBalance(token: string, payload: TopupPayload): Promise<{ success: boolean }> {
    try {
      return await apiClient.authenticatedRequest('/balance/topup', token, { method: 'POST', params: { userId: payload.userId, balance: payload.amount } });
    } catch {
      return { success: false };
    }
  },

  async getUserBalance(token: string, userId: string): Promise<{ balance: number }> {
    try {
      const response = await apiClient.authenticatedRequest<any>(`/balance/${userId}/balance`, token);
      console.log(`getUserBalance API response for user ${userId}:`, response);
      // The API returns {message: '...', calculatedBalance: number}
      // We need to map calculatedBalance to balance
      return { balance: response?.calculatedBalance ?? 0 };
    } catch (error) {
      console.error(`getUserBalance error for user ${userId}:`, error);
      return { balance: 0 };
    }
  },
async batchGetBalance(
  token: string,
  userIds: string[]
): Promise<{ userId: string; balance: number }[]> {
  try {
    return await apiClient.authenticatedRequest(
      '/balance/batch/balance',
      token,
      {
        method: 'POST',
        params: { userIds: userIds.join(",") } // ✔ send as CSV
      }
    );
  } catch (e) {
    console.error("batchGetBalance error:", e);
    return [];
  }
}

,
async batchGetCalculatedBalance(
  token: string,
  userIds: string[]
): Promise<{ userId: string; calculatedBalance: number }[]> {
  try {
    return await apiClient.authenticatedRequest(
      '/balance/batch/calculate-balance',
      token,
      {
        method: 'POST',
        params: { userIds: userIds.join(",") } // ✔ same
      }
    );
  } catch (e) {
    console.error("batchGetCalculatedBalance error:", e);
    return [];
  }
}

,
  async checkEligibility(token: string, userId: string): Promise<{ eligible: boolean }> {
    try {
      const response = await apiClient.authenticatedRequest<any>(`/balance/${userId}/eligibility`, token);
      return response?.data ?? { eligible: false };
    } catch {
      return { eligible: false };
    }
  },

  async calculateCurrentBalance(token: string, userId: string): Promise<{ balance: number }> {
    try {
      const response = await apiClient.authenticatedRequest<any>(`/balance/${userId}/calculate-balance`, token);
      return response?.data ?? { balance: 0 };
    } catch {
      return { balance: 0 };
    }
  },

  async calculateCommissionAndWinning(
    token: string,
    selectedCartelas: number,
    bettingAmount: number
  ): Promise<{ commission: number; winningAmount: number }> {
    try {
      const response = await apiClient.authenticatedRequest<any>('/balance/calculate/calculate-commission', token, {
        params: { selectedCartelas, bettingAmount },
      });
      return response?.data ?? { commission: 0, winningAmount: 0 };
    } catch {
      return { commission: 0, winningAmount: 0 };
    }
  },

  async updateEndGame(
    token: string,
    gameId: number,
    winningCartela: number,
    onCall: number
  ): Promise<{ success: boolean }> {
    try {
      const response = await apiClient.authenticatedRequest<any>('/balance/save/end', token, {
        params: { id: gameId, winningCartela, onCall },
      });
      return response?.data ?? { success: false };
    } catch {
      return { success: false };
    }
  },

  async checkBalance(
    token: string,
    bettingAmount: number,
    selectedCartelas: number
  ): Promise<{ hasSufficientBalance: boolean }> {
    try {
      const response = await apiClient.authenticatedRequest<any>('/balance/balance/check-balance', token, {
        params: { bettingAmount, selectedCartelas },
      });
      return response?.data ?? { hasSufficientBalance: false };
    } catch {
      return { hasSufficientBalance: false };
    }
  },

  async getLatestTopupDetails(token: string): Promise<BalanceData | null> {
    try {
      const response: BalanceApiResponse = await apiClient.authenticatedRequest('/balance/index', token);
      console.log("BalanceService.getLatestTopupDetails response:", response);
      if (response.success) {
        return response.data;
      }
      return null;
    } catch {
      return null;
    }
  },

  async getCalculatedBalance(token: string, userId: string): Promise<{ balance: number }> {
    try {
      const response = await apiClient.authenticatedRequest<any>(`/balance/${userId}/calculate-balance`, token);
      console.log(`getCalculatedBalance API response for user ${userId}:`, response);
      // The API returns {userId: '...', calculatedBalance: number}
      // We need to map calculatedBalance to balance
      return { balance: response?.calculatedBalance ?? 0 };
    } catch (error) {
      console.error(`getCalculatedBalance error for user ${userId}:`, error);
      return { balance: 0 };
    }
  },

  async saveBonus(
    token: string,
    payload: {
      userId: string;
      shopName: string;
      transactionAmount: number;
      transactionType: 'Deposit' | 'Withdraw';
    }
  ): Promise<{ success: boolean; message?: string }> {
    try {
      const response = await apiClient.authenticatedRequest<any>('/balance/saveBonus', token, {
        params: {
          userId: payload.userId,
          shopName: payload.shopName,
          transactionAmount: payload.transactionAmount,
          transactionType: payload.transactionType,
        },
      });
      return { success: response?.success ?? true };
    } catch (error) {
      console.error('saveBonus error:', error);
      return { success: false, message: (error as Error).message };
    }
  },

};