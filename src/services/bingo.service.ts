import { apiClient } from '@/lib/api-client';

export interface BingoGameState {
  id: string;
  userId: string;
  selectedNumbers: number[];
  cardCount: number;
  betAmount: number;
  status: 'pending' | 'active' | 'completed';
  createdAt: string;
  updatedAt: string;
}

export interface BingoCommissionResult {
  id: number;
  userId: string;
  balanceAmount: number;
  date: string;
  isTopUp: boolean;
  user: {
    fullName: string;
    address: string | null;
    shopName: string;
    isAdmin: boolean;
    isActive: boolean;
    soundSpeed: number;
    voiceType: 'male' | 'female';
    gameRule: string | null;
    checkRows: boolean;
    checkColumns: boolean;
    checkDiagonals: boolean;
    checkCorners: boolean;
    checkMiddle: boolean;
    firework: boolean;
    id: string;
    userName: string;
    normalizedUserName: string;
    email: string;
    normalizedEmail: string;
    emailConfirmed: boolean;
    passwordHash: string;
    securityStamp: string;
    concurrencyStamp: string;
    phoneNumber: string;
    phoneNumberConfirmed: boolean;
    twoFactorEnabled: boolean;
    lockoutEnd: string | null;
    lockoutEnabled: boolean;
    accessFailedCount: number;
  };
  startedTime: string;
  endedTime: string | null;
  shopName: string;
  onCall: number | null;
  noCards: number;
  price: number;
  collected: number;
  comission: number;
  winningAmount: number;
}

export interface BingoServiceError {
  type: 'INSUFFICIENT_BALANCE' | 'USER_DEACTIVATED' | 'OTHER';
  message: string;
  shouldDeactivateUser: boolean;
}

export const BingoService = {
  async startGame(token: string, userId: string): Promise<BingoGameState | null> {
    try {
      const response = await apiClient.authenticatedRequest<any>(
        '/bingo/start',
        token,
        { method: 'POST', body: { userId } }
      );
      return response?.data ?? null;
    } catch {
      return null;
    }
  },

  async saveSelection(token: string, gameId: string, selectedNumbers: number[]): Promise<boolean> {
    try {
      await apiClient.authenticatedRequest(
        `/bingo/${gameId}/selection`,
        token,
        { method: 'PUT', body: { selectedNumbers } }
      );
      return true;
    } catch {
      return false;
    }
  },

  async saveBet(token: string, gameId: string, betAmount: number, cardCount: number): Promise<boolean> {
    try {
      await apiClient.authenticatedRequest(
        `/bingo/${gameId}/bet`,
        token,
        { method: 'PUT', body: { betAmount, cardCount } }
      );
      return true;
    } catch {
      return false;
    }
  },

  async getGameState(token: string, gameId: string): Promise<BingoGameState | null> {
    try {
      const response = await apiClient.authenticatedRequest<any>(
        `/bingo/${gameId}/state`,
        token
      );
      return response?.data ?? null;
    } catch {
      return null;
    }
  },

  async calculateCommissionAndWinning(token: string, selectedCartelas: number, bettingAmount: number): Promise<BingoCommissionResult | BingoServiceError> {
    try {
      const response = await apiClient.authenticatedRequest<any>(
        '/balance/calculate/calculate-commission',
        token,
        { params: { selectedCartelas, bettingAmount } }
      );
      console.log('Commission API raw response:', response);
      return response ?? null;
    } catch (err: any) {
      console.error('Commission API error:', err);
      
      // Check if it's an insufficient balance error
      if (err.message && err.message.includes('Insufficient balance')) {
        return {
          type: 'INSUFFICIENT_BALANCE',
          message: 'Insufficient balance to proceed with the transaction.',
          shouldDeactivateUser: true
        };
      }
      
      // Check if user is already deactivated
      if (err.message && err.message.includes('deactivated') || err.message && err.message.includes('inactive')) {
        return {
          type: 'USER_DEACTIVATED',
          message: 'Your account has been deactivated due to insufficient balance.',
          shouldDeactivateUser: false
        };
      }
      
      // Other errors
      return {
        type: 'OTHER',
        message: err.message || 'Failed to calculate commission and winning.',
        shouldDeactivateUser: false
      };
    }
  },

  async saveEndGame(token: string, id: number, winningCartela: number, onCall: number): Promise<{ success: boolean }> {
    try {
      const response = await apiClient.authenticatedRequest<any>(
        '/balance/save/end',
        token,
        { params: { id, winningCartela, onCall } }
      );
      console.log('saveEndGame backend response:', response);
      if (response && typeof response === 'object' && 'id' in response) {
        return { success: true };
      }
      return { success: false };
    } catch (err) {
      console.error('saveEndGame error:', err);
      return { success: false };
    }
  },
}; 