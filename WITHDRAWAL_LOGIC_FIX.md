# Jackpot Withdrawal Logic Fix

## Issues Identified and Fixed

### Issue 1: Incorrect Threshold Ranges
**Problem:** The random threshold for `ByGame` was set to 5-25 games instead of 10-50 games.

**Location:** `src/lib/bonusTracker.ts` - Line 18-19

**Fix:**
```typescript
// Before:
return Math.floor(Math.random() * (25 - 5 + 1)) + 5;

// After:
return Math.floor(Math.random() * (50 - 10 + 1)) + 10;
```

### Issue 2: Withdrawal Check Timing (Critical)
**Problem:** The withdrawal check was happening BEFORE depositing and incrementing counters. This meant the threshold would never be reached because:
- If you're at 24 games with threshold 25, `shouldTriggerWithdrawal()` returns `false`
- Then we increment to 25 and deposit
- But we never check again, so withdrawal never triggers
- This continues indefinitely

**Location:** `src/app/bingo/page.tsx` - Lines 296-357

**Fix:** Changed the order of operations to:
1. **First:** Increment counter and record deposit locally
2. **Second:** Save deposit to backend (transactionType: "Deposit")
3. **Third:** Check if threshold is reached with the updated values
4. **Fourth:** If threshold reached, trigger withdrawal (transactionType: "Withdraw") and reset

## New Correct Flow

### For ByGame Rule (10-50 games threshold):
1. User plays with 8+ cartelas
2. System deposits one cartela amount (e.g., 10 birr)
3. System increments games counter (e.g., from 24 to 25)
4. System checks: `gamesPlayed >= withdrawalThreshold` (25 >= 25 = true)
5. System withdraws total accumulated bonus
6. System resets counter to 0 and generates new random threshold (10-50)

### For ByAmount Rule (5000-25000 birr threshold):
1. User plays with 8+ cartelas
2. System deposits one cartela amount (e.g., 10 birr)
3. System adds to total bonus (e.g., from 24990 to 25000)
4. System checks: `totalBonusAmount >= withdrawalThreshold` (25000 >= 25000 = true)
5. System withdraws total accumulated bonus (25000 birr)
6. System resets bonus to 0 and generates new random threshold (5000-25000)

## Key Changes Made

### bonusTracker.ts
- Updated threshold range for ByGame from 5-25 to **10-50** games

### page.tsx (handlePlayClick function)
- **Reordered logic:** Deposit → Check → Withdraw (instead of Check → Withdraw/Deposit)
- **Always deposits first** when cartelas >= 8 and game rule is enabled
- **Checks withdrawal after deposit** using the updated bonus data
- **Properly saves transactionType** as "Withdraw" when threshold is reached
- **Resets tracking** after successful withdrawal with new random threshold

## Testing Validation

To verify the fix is working:

### Test ByGame Rule:
1. Enable gameRule as "ByGame" for a test user
2. Check localStorage: `bonus_tracker_<userId>` should show initial threshold (e.g., 32 games)
3. Play with 8+ cartelas multiple times
4. Watch console logs showing games incrementing: 1, 2, 3... 
5. At threshold (e.g., game 32), you should see:
   - ✅ Deposit transaction saved
   - 🎉 Alert: "Bonus Withdrawal! You've reached the threshold..."
   - ✅ Withdrawal transaction saved with transactionType: "Withdraw"
   - ✅ Counter reset to 0 with new threshold

### Test ByAmount Rule:
1. Enable gameRule as "ByAmount" for a test user
2. Check localStorage: `bonus_tracker_<userId>` should show initial threshold (e.g., 18750 birr)
3. Play with 8+ cartelas using various bet amounts
4. Watch console logs showing bonus accumulating
5. When total reaches threshold, verify same withdrawal flow as above

## Console Logs to Monitor

The system now provides clear debugging:
```
=== BONUS TRACKER DEBUG ===
Game Rule: ByGame
Current Games Played: 24
Current Total Bonus: 240
Withdrawal Threshold: 25
Withdrawal Type: byGame
After Incrementing - Games Played: 25
After Incrementing - Total Bonus: 250
✅ Bonus deposit successful: 10
Should withdraw after this deposit? true
🎉 WITHDRAWAL THRESHOLD REACHED! Withdrawing: 250
✅ Bonus withdrawal successful: 250
✅ Reset complete. New threshold: 37
=== END BONUS TRACKER DEBUG ===
```

## Important Notes

1. **Deposit always happens first** when cartelas >= 8 (this was working correctly before)
2. **Withdrawal only triggers** when threshold is reached (this is now fixed)
3. **TransactionType is properly set** to "Deposit" or "Withdraw" (this is now fixed)
4. **Random thresholds are correct:** 10-50 games or 5000-25000 birr (this is now fixed)
5. **All existing functionality preserved** - no changes to game play, scoring, animations, etc.

## Files Modified

1. `src/lib/bonusTracker.ts` - Fixed threshold range
2. `src/app/bingo/page.tsx` - Fixed withdrawal check timing and logic flow

