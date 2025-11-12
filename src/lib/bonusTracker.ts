// bonusTracker.ts - Utility for tracking bonus deposits and withdrawals

export type BonusData = {
  userId: string;
  gamesPlayed: number;
  totalBonusAmount: number;
  withdrawalThreshold: number;
  withdrawalType: 'bygame' | 'byamount' | null;
  pendingWithdrawal?: {
    amount: number;
    gameId?: string;
    timestamp: number;
  };
};

const STORAGE_KEY_PREFIX = 'bonus_tracker_';

/**
 * Get random threshold for withdrawal based on game rule
 */
export function generateWithdrawalThreshold(ruleType: 'ByGame' | 'ByAmount'): number {
  if (ruleType === 'ByGame') {
    // Random between 10 and 50 games
    return Math.floor(Math.random() * (50 - 10 + 1)) + 10;  
  } else {
    // Random between 5000 and 25000 birr
    return Math.floor(Math.random() * (25000 - 5000 + 1)) + 5000;
  }
}

/**
 * Get bonus data from localStorage
 */
export function getBonusData(userId: string): BonusData {
  if (typeof window === 'undefined') {
    return {
      userId,
      gamesPlayed: 0,
      totalBonusAmount: 0,
      withdrawalThreshold: 0,
      withdrawalType: null,
      pendingWithdrawal: undefined,
    };
  }

  const key = `${STORAGE_KEY_PREFIX}${userId}`;
  const stored = localStorage.getItem(key);
  
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch {
      // If parsing fails, return default
    }
  }

  return {
    userId,
    gamesPlayed: 0,
    totalBonusAmount: 0,
    withdrawalThreshold: 0,
    withdrawalType: null,
    pendingWithdrawal: undefined,
  };
}

/**
 * Save bonus data to localStorage
 */
export function saveBonusData(data: BonusData): void {
  if (typeof window === 'undefined') return;
  
  const key = `${STORAGE_KEY_PREFIX}${data.userId}`;
  localStorage.setItem(key, JSON.stringify(data));
}

/**
 * Initialize bonus tracking for a user with a game rule
 */
export function initializeBonusTracking(
  userId: string,
  gameRule: 'ByGame' | 'ByAmount'
): BonusData {
  const existing = getBonusData(userId);
  
  // If already initialized with the same rule, return existing
  if (existing.withdrawalType === gameRule.toLowerCase() as 'bygame' | 'byamount' && existing.withdrawalThreshold > 0) {
    return existing;
  }

  // Initialize new tracking
  const newData: BonusData = {
    userId,
    gamesPlayed: 0,
    totalBonusAmount: 0,
    withdrawalThreshold: generateWithdrawalThreshold(gameRule),
    withdrawalType: gameRule.toLowerCase() as 'bygame' | 'byamount',
    pendingWithdrawal: undefined,
  };

  saveBonusData(newData);
  return newData;
}

/**
 * Record a bonus deposit
 */
export function recordBonusDeposit(userId: string, amount: number): BonusData {
  const data = getBonusData(userId);
  data.gamesPlayed += 1;
  data.totalBonusAmount += amount;
  saveBonusData(data);
  return data;
}

/**
 * Check if withdrawal should be triggered
 */
export function shouldTriggerWithdrawal(bonusData: BonusData): boolean {
  if (!bonusData.withdrawalType || bonusData.withdrawalThreshold === 0) {
    return false;
  }

  if (bonusData.withdrawalType === 'bygame') {
    return bonusData.gamesPlayed >= bonusData.withdrawalThreshold;
  } else if (bonusData.withdrawalType === 'byamount') {
    return bonusData.totalBonusAmount >= bonusData.withdrawalThreshold;
  }

  return false;
}

/**
 * Reset bonus tracking after withdrawal
 */
export function resetBonusTracking(userId: string, gameRule: 'ByGame' | 'ByAmount'): BonusData {
  const newData: BonusData = {
    userId,
    gamesPlayed: 0,
    totalBonusAmount: 0,
    withdrawalThreshold: generateWithdrawalThreshold(gameRule),
    withdrawalType: gameRule.toLowerCase() as 'bygame' | 'byamount',
    pendingWithdrawal: undefined,
  };

  saveBonusData(newData);
  return newData;
}

/**
 * Clear all bonus data for a user
 */
export function clearBonusData(userId: string): void {
  if (typeof window === 'undefined') return;
  
  const key = `${STORAGE_KEY_PREFIX}${userId}`;
  localStorage.removeItem(key);
}

/**
 * Debug function to view bonus data in console
 */
export function debugBonusData(userId: string): void {
  const data = getBonusData(userId);
  console.log('=== BONUS DATA DEBUG ===');
  console.log('User ID:', data.userId);
  console.log('Games Played:', data.gamesPlayed);
  console.log('Total Bonus Amount:', data.totalBonusAmount);
  console.log('Withdrawal Threshold:', data.withdrawalThreshold);
  console.log('Withdrawal Type:', data.withdrawalType);
  console.log('Progress:', data.withdrawalType === 'bygame' 
    ? `${data.gamesPlayed}/${data.withdrawalThreshold} games` 
    : `${data.totalBonusAmount}/${data.withdrawalThreshold} birr`);
  console.log('Will Trigger:', shouldTriggerWithdrawal(data));
  console.log('Pending Withdrawal:', data.pendingWithdrawal ? 
    `Amount: ${data.pendingWithdrawal.amount}, GameId: ${data.pendingWithdrawal.gameId || 'N/A'}` : 
    'None');
  console.log('========================');
}

/**
 * Store jackpot alert data for display after game completion
 */
export function storeJackpotAlertData(
  userId: string,
  jackpotAmount: number,
  derashAmount: number,
  totalAmount: number
): void {
  if (typeof window === 'undefined') return;
  
  const alertData = {
    userId,
    jackpotAmount,
    derashAmount,
    totalAmount,
    timestamp: Date.now(),
  };
  
  const key = `jackpot_alert_${userId}`;
  localStorage.setItem(key, JSON.stringify(alertData));
}

/**
 * Get jackpot alert data for display
 */
export function getJackpotAlertData(userId: string): {
  jackpotAmount: number;
  derashAmount: number;
  totalAmount: number;
} | null {
  if (typeof window === 'undefined') return null;
  
  const key = `jackpot_alert_${userId}`;
  const stored = localStorage.getItem(key);
  
  if (stored) {
    try {
      const data = JSON.parse(stored);
      return {
        jackpotAmount: data.jackpotAmount || 0,
        derashAmount: data.derashAmount || 0,
        totalAmount: data.totalAmount || 0,
      };
    } catch {
      return null;
    }
  }
  
  return null;
}

/**
 * Clear jackpot alert data after display
 */
export function clearJackpotAlertData(userId: string): void {
  if (typeof window === 'undefined') return;
  
  const key = `jackpot_alert_${userId}`;
  localStorage.removeItem(key);
}

/**
 * Set pending withdrawal for the next completed game
 */
export function setPendingWithdrawal(userId: string, amount: number, gameId?: string): BonusData {
  const data = getBonusData(userId);
  data.pendingWithdrawal = {
    amount,
    gameId,
    timestamp: Date.now(),
  };
  saveBonusData(data);
  return data;
}

/**
 * Check if there's a pending withdrawal for this user
 */
export function hasPendingWithdrawal(userId: string): boolean {
  const data = getBonusData(userId);
  return !!(data.pendingWithdrawal && data.pendingWithdrawal.amount > 0);
}

/**
 * Get pending withdrawal amount
 */
export function getPendingWithdrawal(userId: string): { amount: number; gameId?: string } | null {
  const data = getBonusData(userId);
  if (data.pendingWithdrawal && data.pendingWithdrawal.amount > 0) {
    return {
      amount: data.pendingWithdrawal.amount,
      gameId: data.pendingWithdrawal.gameId,
    };
  }
  return null;
}

/**
 * Clear pending withdrawal and reset tracking (used when game completes successfully)
 */
export function clearPendingWithdrawalAndReset(userId: string, gameRule: 'ByGame' | 'ByAmount'): BonusData {
  const data = getBonusData(userId);
  
  // Clear the pending withdrawal
  data.pendingWithdrawal = undefined;
  
  // Reset the tracking system for next cycle
  const newData: BonusData = {
    userId,
    gamesPlayed: 0,
    totalBonusAmount: 0,
    withdrawalThreshold: generateWithdrawalThreshold(gameRule),
    withdrawalType: gameRule.toLowerCase() as 'bygame' | 'byamount',
    pendingWithdrawal: undefined,
  };

  saveBonusData(newData);
  return newData;
}

/**
 * Update pending withdrawal amount to include new bonus deposits during rollover
 */
export function updatePendingWithdrawalAmount(userId: string, additionalAmount: number): BonusData {
  const data = getBonusData(userId);
  
  if (data.pendingWithdrawal) {
    // Add the additional amount to the existing pending withdrawal
    data.pendingWithdrawal.amount += additionalAmount;
    data.pendingWithdrawal.timestamp = Date.now();
    saveBonusData(data);
    
    console.log(`🔄 Updated pending withdrawal amount: ${data.pendingWithdrawal.amount - additionalAmount} + ${additionalAmount} = ${data.pendingWithdrawal.amount}`);
  }
  
  return data;
}

/**
 * Update jackpot alert data to reflect the new total amount including rollover
 */
export function updateJackpotAlertData(userId: string, additionalAmount: number): void {
  if (typeof window === 'undefined') return;
  
  const key = `jackpot_alert_${userId}`;
  const stored = localStorage.getItem(key);
  
  if (stored) {
    try {
      const alertData = JSON.parse(stored);
      const newTotalAmount = (alertData.jackpotAmount || 0) + additionalAmount;
      
      // Update the stored alert data with the new total
      const updatedAlertData = {
        ...alertData,
        jackpotAmount: newTotalAmount,
        totalAmount: newTotalAmount,
      };
      
      localStorage.setItem(key, JSON.stringify(updatedAlertData));
      console.log(`🔄 Updated jackpot alert data: ${alertData.jackpotAmount} + ${additionalAmount} = ${newTotalAmount}`);
    } catch {
      // If parsing fails, ignore the update
    }
  }
}

/**
 * Rollback pending withdrawal (used when game is cancelled/reset)
 * This preserves the jackpot but keeps it pending for the next game
 */
export function rollbackPendingWithdrawal(userId: string): BonusData {
  const data = getBonusData(userId);
  
  // Keep the withdrawal pending but clear any game-specific ID
  if (data.pendingWithdrawal) {
    data.pendingWithdrawal.gameId = undefined;
    data.pendingWithdrawal.timestamp = Date.now();
    saveBonusData(data);
  }
  
  return data;
}

