# Bonus Jackpot Feature Implementation

## Overview
This document describes the implementation of the bonus/jackpot feature that leverages the existing backend endpoint `GET /api/balance/saveBonus`.

## Feature Description
The bonus feature automatically saves a portion of the bet amount when users play with 8 or more cartelas, and randomly withdraws the accumulated bonus based on game rules.

## How It Works

### Activation Conditions
1. User must have a `gameRule` set to either `"ByGame"` or `"ByAmount"` (not `"none"`)
2. User must select 8 or more cartelas when clicking Play

### Deposit Logic
When the Play button is clicked and conditions are met:
- **Transaction Type**: `"Deposit"`
- **Transaction Amount**: Amount of one cartela (the bet amount)
- **API Call**: `POST /api/balance/saveBonus`
- **Display Adjustment**: The bonus amount (one cartela) is subtracted from the displayed winning amount only

### Withdrawal Logic
Withdrawals are triggered randomly based on the game rule:

#### ByGame Rule
- Random threshold: Between 10 and 50 games
- When threshold is reached, withdraw entire accumulated bonus
- Reset counter and generate new random threshold

#### ByAmount Rule
- Random threshold: Between 5,000 and 25,000 birr
- When threshold is reached, withdraw entire accumulated bonus
- Reset amount tracker and generate new random threshold

### Data Persistence
Bonus tracking data is stored in `localStorage` with the following structure:
```typescript
{
  userId: string;
  gamesPlayed: number;
  totalBonusAmount: number;
  withdrawalThreshold: number;
  withdrawalType: 'byGame' | 'byAmount' | null;
}
```

## Files Modified

### 1. `/src/services/balance.service.ts`
Added `saveBonus()` method to call the backend endpoint:
```typescript
async saveBonus(
  token: string,
  payload: {
    userId: string;
    shopName: string;
    transactionAmount: number;
    transactionType: 'Deposit' | 'Withdraw';
  }
): Promise<{ success: boolean; message?: string }>
```

### 2. `/src/lib/bonusTracker.ts` (New File)
Utility functions for managing bonus tracking:
- `initializeBonusTracking()` - Initialize tracking with random threshold
- `recordBonusDeposit()` - Track deposit and increment counters
- `shouldTriggerWithdrawal()` - Check if withdrawal threshold is met
- `resetBonusTracking()` - Reset tracking after withdrawal
- `generateWithdrawalThreshold()` - Generate random threshold
- `getBonusData()` - Retrieve from localStorage
- `saveBonusData()` - Save to localStorage
- `clearBonusData()` - Clear user's bonus data

### 3. `/src/app/bingo/page.tsx`
Modified `handlePlayClick()` function to:
1. Get user details and check `gameRule`
2. Initialize bonus tracking if enabled
3. Check if withdrawal should be triggered
4. Call `saveBonus` API for deposits/withdrawals
5. Store bonus deduction amount in sessionStorage
6. Continue with existing game logic

### 4. `/src/components/bingo/BingoGame.tsx`
Modified to:
1. Read `bonus_deduction_amount` from sessionStorage
2. Subtract bonus from displayed winning amount:
   ```typescript
   {(Math.max(0, (commissionResult?.winningAmount ?? totalStake) - bonusDeductionAmount)).toFixed(2)}
   ```

## Backend API Integration

### Endpoint
`GET /api/balance/saveBonus`

### Query Parameters
- `userId` - Currently logged-in user ID
- `shopName` - User's shop name
- `transactionAmount` - Amount to deposit or withdraw
- `transactionType` - Either "Deposit" or "Withdraw"

## User Configuration

### Setting Game Rule
Game rules are configured per user in the admin panel:
- Navigate to user management
- Edit user details
- Set `gameRule` to:
  - `"none"` - Bonus feature disabled
  - `"ByGame"` - Withdraw based on game count
  - `"ByAmount"` - Withdraw based on accumulated amount

## Important Notes

### Non-Breaking Changes
- All existing functionality remains intact
- Feature only activates when explicitly enabled
- Falls back gracefully if bonus processing fails
- Does not affect backend calculations

### Display vs Backend
- Bonus deduction only affects the **displayed** winning amount
- Backend calculations remain unchanged
- Actual winnings are processed normally

### Error Handling
- Bonus processing errors are logged but don't stop game flow
- Failed deposits don't deduct from display
- Withdrawal failures are logged but don't affect gameplay

## Testing Scenarios

### Scenario 1: Feature Disabled
- User has `gameRule = "none"`
- Plays with 8+ cartelas
- ✅ Expected: Normal game flow, no bonus tracking

### Scenario 2: Feature Enabled, Less Than 8 Cartelas
- User has `gameRule = "ByGame"`
- Plays with 7 cartelas
- ✅ Expected: Normal game flow, no bonus tracking

### Scenario 3: Feature Enabled, Deposit
- User has `gameRule = "ByGame"`
- Plays with 8+ cartelas (first time)
- ✅ Expected: 
  - Bonus deposited (1 cartela amount)
  - Display shows winning - 1 cartela
  - Game counter incremented

### Scenario 4: Withdrawal (ByGame)
- User has `gameRule = "ByGame"`
- Reaches random threshold (e.g., 23rd game)
- ✅ Expected:
  - Withdrawal of total accumulated bonus
  - Counter reset
  - New random threshold generated
  - No deposit on this play

### Scenario 5: Withdrawal (ByAmount)
- User has `gameRule = "ByAmount"`
- Total bonus reaches threshold (e.g., 18,500 birr)
- ✅ Expected:
  - Withdrawal of total accumulated bonus
  - Amount tracker reset
  - New random threshold generated
  - No deposit on this play

## Monitoring and Debugging

### Console Logs
The implementation includes console logs for:
- Successful deposits: `"Bonus deposit successful: {amount}"`
- Successful withdrawals: `"Bonus withdrawal successful: {amount}"`
- Processing errors: `"Bonus processing error: {error}"`

### localStorage Inspection
View bonus data in browser console:
```javascript
// Check specific user's bonus data
localStorage.getItem('bonus_tracker_USER_ID');

// Clear bonus data (for testing)
localStorage.removeItem('bonus_tracker_USER_ID');
```

### sessionStorage Inspection
Check bonus deduction for current game:
```javascript
sessionStorage.getItem('bonus_deduction_amount');
```

## Future Enhancements (Optional)

1. **Admin Dashboard**: View bonus statistics per user
2. **Notifications**: Alert users when withdrawal occurs
3. **History**: Track bonus deposit/withdrawal history
4. **Configurable Thresholds**: Allow admins to set custom ranges
5. **Analytics**: Track bonus effectiveness and user engagement

## Security Considerations

1. All API calls use authenticated tokens
2. User validation happens on backend
3. Frontend only manages display and tracking
4. Actual balance changes controlled by backend
5. localStorage data is user-specific and non-sensitive

## Maintenance

### Clearing Stuck Data
If a user's bonus data becomes corrupted:
```javascript
// In browser console
import { clearBonusData } from '@/lib/bonusTracker';
clearBonusData('USER_ID');
```

### Adjusting Thresholds
Edit `/src/lib/bonusTracker.ts` function `generateWithdrawalThreshold()`:
```typescript
if (ruleType === 'ByGame') {
  // Change these values:
  return Math.floor(Math.random() * (50 - 10 + 1)) + 10;
} else {
  // Change these values:
  return Math.floor(Math.random() * (25000 - 5000 + 1)) + 5000;
}
```

## Summary

The bonus feature has been successfully implemented with:
- ✅ Non-breaking integration with existing code
- ✅ Conditional activation based on user settings
- ✅ Proper error handling and fallbacks
- ✅ Clean separation of concerns
- ✅ Comprehensive tracking and persistence
- ✅ Backend API integration
- ✅ Display-only adjustments (no backend logic changes)

The implementation follows the exact specifications provided and ensures all existing functionality remains intact.

