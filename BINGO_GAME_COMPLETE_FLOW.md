# Complete Bingo Game Flow - Detailed Explanation

## Overview
This document explains the complete flow of the Bingo game from opening the bingo page to finishing a single game and resetting. It covers all three main pages and every concept, function, API call, and state management involved.

---

## 🔵 PHASE 1: Bingo Selection Page (`/bingo/page.tsx`)

### 1.1 Page Initialization

**File**: `src/app/bingo/page.tsx`

When the user opens `/bingo`, the `BingoBoard` component initializes:

#### Initial State Setup:
- `selectedNumbers`: Array of selected cartela IDs (starts empty: `[]`)
- `betAmount`: Default bet amount (starts at `10` Birr)
- `highlightedNumber`: Currently highlighted number for animation (starts as `null`)
- `isFullscreen`: Fullscreen mode state (starts as `false`)
- `cardCount`: Number of cards selected (starts at `1`)
- `requiredRowsToWin` (ዝግ): Number of rows required to win (starts at `1`)
- `isPlaying`: Flag to prevent multiple simultaneous play requests (starts as `false`)

#### Audio Pre-loading:
- Two alarm audio objects are pre-loaded in `useMemo`:
  - Female alarm: `/audio/female/alarm.mp3`
  - Male alarm: `/audio/male/alarm.mp3`
- Both are set to volume `0.8` and pre-loaded to prevent delays

#### Letter Code Calculation:
- `letterCode` is calculated based on `selectedNumbers.length`
- Uses `CODE_MAP` from `@/lib/sounds/constants` to map index to letter code
- Updates automatically as selections change

#### Fullscreen Detection:
- `useEffect` listens for `fullscreenchange` events
- Updates `isFullscreen` state when user enters/exits fullscreen

#### LocalStorage Persistence:
- Real-time saving of selections to localStorage:
  - `bingo_current_selectedNumbers`: Current selected numbers
  - `bingo_current_cardCount`: Current card count
  - `bingo_current_betAmount`: Current bet amount
- Only saves if selections exist (doesn't save empty arrays)
- Updates automatically via `useEffect` whenever selections, count, or bet amount changes

### 1.2 Cartela Selection

#### Number Selection Methods:

**Method 1: Click Selection**
- User clicks on any number from 1-150 in the grid
- `toggleNumber(num)` is called:
  - Checks if number is already selected
  - If selected: Removes from `selectedNumbers`
  - If not selected: Adds to `selectedNumbers`
  - Triggers highlight animation (300ms duration)
  - Calls `saveSelection()` (currently no-op, but hook for future)

**Method 2: Enter Card Button**
- User clicks "EnterCard" button
- `handleEnterNumber()` is called:
  - Shows prompt: "Enter cartela number"
  - Validates input:
    - Must be a valid number
    - Must be between 1 and 150
    - Cannot be duplicate (checks both current selections and session numbers)
  - If duplicate:
    - Plays alarm sound (female or male based on settings)
    - Shows alert: "Number {num} is already selected!"
    - Prompts again after 100ms delay
  - If valid:
    - Adds to `selectedNumbers`
    - Highlights the number
    - Waits 300ms for animation
    - Prompts for next number (allows multiple entries in sequence)

#### Visual Feedback:
- Selected numbers are highlighted in orange (`bg-orange-500`)
- Unselected numbers are white (`bg-white`)
- Highlight animation shows a large animated number that moves across screen
- Fullscreen mode changes grid layout to responsive columns

### 1.3 Bet Amount Configuration

**Methods to Change Bet:**
- **Decrease Button**: Decreases by 5 (minimum: 5 Birr)
- **Increase Button**: Increases by 10
- **Bet Click**: Opens prompt to enter custom amount
  - Validates: Must be positive, multiple of 5
  - Updates `betAmount` state

### 1.4 Required Rows to Win (ዝግ)

**Methods to Change:**
- **Decrease Button**: Decreases by 1 (minimum: 1)
- **Increase Button**: Increases by 1
- Value is stored in `requiredRowsToWin` state
- Will be saved to sessionStorage before game starts

### 1.5 Sync Previous Functionality

**Sync Previous Button:**
- `handleSyncPrevious()` function:
  - Checks multiple localStorage sources in priority order:
    1. **Priority 1**: `bingo_current_selectedNumbers` (real-time, most recent)
    2. **Priority 2**: `bingo_prev_selectedNumbers` (previous game)
    3. **Priority 3**: Current state (if no localStorage data)
  - Also syncs card count and bet amount from same sources
  - Clears current selections first, then sets new ones after 50ms delay
  - Allows users to restore their previous game configuration

### 1.6 Play Button - Game Start Flow

**When User Clicks "Play" Button:**

#### Step 1: Validation
- Checks if `isPlaying` is true (prevents multiple requests)
- Checks if `selectedNumbers.length === 0` (shows alert if no selections)

#### Step 2: Set Playing Flag
- Sets `isPlaying = true` to prevent duplicate requests

#### Step 3: Get Session Information
- Calls `getSession()` from `next-auth/react`
- Extracts `token` and `userId`
- Validates authentication (redirects if no token/userId)

#### Step 4: Save Required Rows to Win
- Stores `requiredRowsToWin` in sessionStorage: `zg_${userId}`
- This value will be read by MiniTab during winner checking

#### Step 5: Bonus/Jackpot Logic (If Enabled)

**Condition**: Only if `gameRule` is enabled AND 8+ cartelas selected

**5a. Get User Details:**
- Calls `DashboardService.getUserDetails(token, userId)`
- Retrieves `gameRule` and `shopName`
- `gameRule` can be: `'ByGame'`, `'ByAmount'`, or `null`

**5b. Initialize Bonus Tracking:**
- Calls `initializeBonusTracking(userId, gameRule)`
- If not already initialized, creates new tracking data:
  - `gamesPlayed`: 0
  - `totalBonusAmount`: 0
  - `withdrawalThreshold`: Random value based on rule type:
    - `ByGame`: Random between 10-50 games
    - `ByAmount`: Random between 5000-25000 Birr
  - `withdrawalType`: Lowercase version of gameRule
- Stores in localStorage: `bonus_tracker_${userId}`

**5c. Record Bonus Deposit:**
- Calculates `oneCartelaAmount = betAmount`
- Sets `bonusDeductionAmount = oneCartelaAmount` (will be deducted from winning amount)
- Calls `recordBonusDeposit(userId, oneCartelaAmount)`:
  - Increments `gamesPlayed` by 1
  - Adds `oneCartelaAmount` to `totalBonusAmount`
  - Saves updated data to localStorage

**5d. Deposit to Backend:**
- Calls `BalanceService.saveBonus(token, {...})`:
  - `userId`: User ID
  - `shopName`: User's shop name
  - `transactionAmount`: `oneCartelaAmount`
  - `transactionType`: `'Deposit'`
- If successful: Logs success
- If failed: Sets `bonusDeductionAmount = 0` (no deduction)

**5e. Check Withdrawal Threshold:**
- Calls `shouldTriggerWithdrawal(updatedBonusData)`:
  - `ByGame`: Checks if `gamesPlayed >= withdrawalThreshold`
  - `ByAmount`: Checks if `totalBonusAmount >= withdrawalThreshold`
- Checks if pending withdrawal already exists: `hasPendingWithdrawal(userId)`

**5f. Handle Withdrawal Threshold Reached:**
- **If threshold reached AND no pending withdrawal:**
  - Generates unique game session ID: `${userId}_${Date.now()}`
  - Calls `setPendingWithdrawal(userId, totalBonusAmount, gameSessionId)`:
    - Stores pending withdrawal in bonus data
    - Will be executed on next successful game completion
  - Calls `storeJackpotAlertData(userId, totalBonusAmount, 0, totalBonusAmount)`:
    - Stores alert data for display after game completion
    - `jackpotAmount`: Total bonus amount
    - `derashAmount`: 0 (will be calculated on winner)
    - `totalAmount`: Total bonus amount
  - Logs: "WITHDRAWAL THRESHOLD REACHED! Setting pending withdrawal"

- **If pending withdrawal already exists (Rollover Scenario):**
  - Calls `updatePendingWithdrawalAmount(userId, oneCartelaAmount)`:
    - Adds current bonus deposit to existing pending withdrawal
    - Updates timestamp
  - Calls `updateJackpotAlertData(userId, oneCartelaAmount)`:
    - Updates stored alert data with new total amount
  - Logs: "Rollover: Added current bonus deposit to pending withdrawal"

#### Step 6: Calculate Commission and Winning

**API Call:**
- Calls `BingoService.calculateCommissionAndWinning(token, selectedNumbers.length, betAmount)`
- Endpoint: `/balance/calculate/calculate-commission`
- Parameters:
  - `selectedCartelas`: Number of selected cartelas
  - `bettingAmount`: Bet amount per cartela

**Response Handling:**
- **Success Response**: Returns `BingoCommissionResult`:
  - `id`: Game ID (commission record ID)
  - `userId`: User ID
  - `price`: Bet amount per cartela
  - `winningAmount`: Total winning amount (before bonus deduction)
  - `comission`: Commission amount
  - `collected`: Total collected amount
  - `noCards`: Number of cards
  - `user`: User object with all user details
  - `startedTime`: Game start time
  - Other game metadata

- **Error Response**: Can return `BingoServiceError`:
  - `type`: `'INSUFFICIENT_BALANCE'`, `'USER_DEACTIVATED'`, or `'OTHER'`
  - `message`: Error message
  - `shouldDeactivateUser`: Boolean flag

**Error Handling:**
- **If `INSUFFICIENT_BALANCE` and `shouldDeactivateUser === true`:**
  - Calls `DashboardService.deactivateUser(token, userId)`
  - Shows alert: "Your balance is insufficient... Your account has been deactivated."
  - Forces logout: `signOut({ callbackUrl: '/login' })`
  - Returns early (doesn't proceed to game)

- **If `USER_DEACTIVATED`:**
  - Shows alert: "Your account has been deactivated..."
  - Forces logout
  - Returns early

- **If other error:**
  - Shows alert with error message
  - Sets `isPlaying = false`
  - Returns early

#### Step 7: Store Game Data in SessionStorage

**If Commission Calculation Successful:**
- Stores `bonus_deduction_amount` in sessionStorage (if > 0)
- Stores `bingo_commission_result` as JSON string
- Stores `fromBingo = "1"` (flag for bingocaller page)
- Stores `selectedNumbers` as JSON string
- Calls `storePreviousGame()`:
  - Stores current selections as `bingo_prev_selectedNumbers`
  - Stores card count and bet amount for previous game

#### Step 8: Navigate to Bingo Caller Page

- Calls `router.push("/bingocaller")`
- User is redirected to the game page

---

## 🔵 PHASE 2: Bingo Caller Page (`/bingocaller/page.tsx`)

### 2.1 Page Initialization

**File**: `src/app/bingocaller/page.tsx`

**Access Control:**
- `useEffect` checks if `bingo_commission_result` exists in sessionStorage
- If not found: Redirects to `/bingo` (prevents direct access)
- If found: Sets `ready = true` and renders `<BingoGame />`
- Clears cookie: `fromBingo=; path=/; max-age=0` (so refresh redirects)

**Component Structure:**
- Simple wrapper component
- Only renders `BingoGame` component when ready
- Returns `null` if not ready (prevents flash of content)

---

## 🔵 PHASE 3: Bingo Game Component (`/components/bingo/BingoGame.tsx`)

### 3.1 Component Initialization

**File**: `src/components/bingo/BingoGame.tsx`

#### Initial State Setup:
- `ready`: Component ready flag (starts as `false`)
- `miniOpen`: MiniTab (winner checker) open state (starts as `false`)
- `cartelas`: Array of `Cartela` objects (starts empty: `[]`)
- `commissionResult`: `BingoCommissionResult` from sessionStorage (starts as `null`)
- `endGameSaved`: Flag to prevent duplicate end game saves (starts as `false`)
- `bonusDeductionAmount`: Amount to deduct from winning (starts as `0`)
- `jackpotAlertOpen`: Jackpot alert modal open state (starts as `false`)
- `jackpotAlertData`: Jackpot alert data object (starts as `null`)
- `suppressNormalConfetti`: Flag to suppress normal confetti when jackpot alert shows (starts as `false`)

#### SessionStorage Data Loading:
- **Effect 1**: Checks `fromBingo` flag in sessionStorage
  - If not found: Redirects to `/bingo`
  - If found: Sets `ready = true`
- **Effect 2**: Loads `bingo_commission_result` from sessionStorage
  - Parses JSON and sets `commissionResult` state
- **Effect 3**: Loads `bonus_deduction_amount` from sessionStorage
  - Parses as float and sets `bonusDeductionAmount` state
- **Effect 4**: Loads `selectedNumbers` from sessionStorage
  - Filters `CARTELAS_DATA` to get only selected cartelas
  - Sets `cartelas` state with filtered cartela objects

#### useBingoGame Hook Initialization:

**File**: `src/hooks/useBingoGame.ts`

**State Managed by Hook:**
- `calledNumbers`: Array of called numbers (starts empty: `[]`)
- `currentNumber`: Currently displayed number (starts as `null`)
- `isRunning`: Game is running flag (starts as `false`)
- `gameOver`: Game over flag (starts as `false`)
- `isShuffling`: Shuffle animation playing flag (starts as `false`)
- `isLoading`: Audio loading flag (starts as `true`)
- `audioError`: Audio error message (starts as `null`)
- `hasShuffled`: Shuffle button already used flag (starts as `false`)

**Refs:**
- `intervalRef`: Reference to the interval timer for drawing numbers
- `available`: Reference to array of available numbers (1-75)

**Settings Integration:**
- Reads `soundSpeed` from settings (fallback: localStorage or `1`)
- Reads `voiceType` (gender) from settings
- Applies settings to SoundManager when settings change

**Audio Initialization:**
- **Effect**: Initializes audio system:
  - Waits for soundManager to be available
  - Calls `soundManager.initDB()`: Initializes IndexedDB for audio caching
  - Calls `soundManager.preloadSounds()`: Pre-loads all number and effect sounds
  - Applies settings (gender, speed) to soundManager
  - Sets `isLoading = false` when complete
  - Sets `audioError` if initialization fails
  - Cleanup: Stops all sounds and clears interval on unmount

**Available Numbers Setup:**
- **Effect**: Initializes `available.current` as array [1, 2, 3, ..., 75]
- This array is used as the pool of numbers to draw from

**Global Exposure:**
- **Effect**: Exposes `calledNumbers` to `window.calledNumbers`
- This allows MiniTab to read called numbers for winner checking

### 3.2 Game Controls and Functions

#### startGame():
- **Condition**: Only if `!isRunning && !gameOver`
- **Process**:
  1. Calculates interval: `BASE_DRAW_INTERVAL_MS * speed` (default: 1000ms * speed)
  2. Immediately calls `drawOne()` to draw first number
  3. Sets up interval to call `drawOne()` every `intervalMs`
  4. Sets `isRunning = true`
  5. Sets `hasShuffled = false` (allows shuffle on next game)

#### drawOne():
- **Condition**: Checks if `available.current.length === 0`
  - If empty: Calls `endGame()` and returns
- **Process**:
  1. Generates random index: `Math.floor(Math.random() * available.current.length)`
  2. Removes number from `available.current` using `splice(idx, 1)[0]`
  3. Adds number to `calledNumbers` state
  4. Sets `currentNumber` to the drawn number
  5. Calls `playNumber(num)` to play audio

#### playNumber(n):
- Gets letter from number using `getLetter(n)`:
  - 1-15: "B"
  - 16-30: "I"
  - 31-45: "N"
  - 46-60: "G"
  - 61-75: "O"
- Calls `soundManager.playSound(\`${letter}-${n}\`, 1)`
- Plays the audio file for that number (e.g., "B-5.mp3")

#### pauseGame():
- Plays "paused" effect sound
- Clears the interval timer
- Sets `intervalRef.current = null`
- Sets `isRunning = false`
- **Note**: Does NOT reset `hasShuffled` (preserves shuffle state through pause/resume)

#### resetGame():
- Clears `calledNumbers` state
- Sets `currentNumber = null`
- Sets `gameOver = false`
- Sets `hasShuffled = false`
- Resets `available.current` to [1, 2, 3, ..., 75]
- Plays "reset" effect sound
- **Navigates back to `/bingo` page**: `router.push("/bingo")`

#### endGame():
- Calls `pauseGame()` to stop the game
- Sets `gameOver = true`
- Plays "bingo" effect sound
- Game is now complete (all 75 numbers called)

#### shuffleAnimation():
- **Condition**: Only if `!isShuffling && !hasShuffled`
- **Process**:
  1. Sets `isShuffling = true`
  2. Sets `hasShuffled = true` (prevents multiple shuffles per game)
  3. Plays "shuffle" effect sound
  4. After 3500ms, sets `isShuffling = false`

#### toggleFullscreen():
- Toggles browser fullscreen mode
- Uses `document.documentElement.requestFullscreen()` or `exitFullscreen()`

### 3.3 Shuffle Animation Component

**File**: `src/components/bingo/ShuffleAnimation.tsx`

**When Shuffle Button is Clicked:**
- Component receives `isShuffling = true` prop
- **Effect triggers**: `runAnimation()`

**Animation Process:**
1. **Play Shuffle Sound**: Calls `playEffectSound("shuffle")`
2. **Create Balls** (after 500ms delay):
   - Creates 75 div elements (one for each number)
   - Each ball displays a number (1-75)
   - Positions balls randomly on screen
   - Applies "bounce-ball" class with styling
3. **Shuffle Loop** (3 seconds):
   - Uses `requestAnimationFrame` to continuously reposition balls
   - Balls move to random positions every frame
   - Creates chaotic shuffling effect
4. **Explode and Fade** (after 3 seconds):
   - Stops animation loop
   - Creates "dot" elements at ball positions
   - Removes balls and dots after 1 second
5. **Collapse Container**:
   - Applies "animate-out" class
   - Container scales to 5x and fades out
   - After 1 second, hides container and sets `isShuffling = false`

### 3.4 Current Call Display Component

**File**: `src/components/bingo/CurrentCallDisplay.tsx`

**Displays:**
- **Header**: "Current Call" with loading indicator if audio is loading
- **Current Number Ball**:
  - Large circular display (250px diameter)
  - Shows letter (B/I/N/G/O) and number
  - Random color scheme changes on each new number
  - Color schemes: White, Red, Blue, Orange, Green
  - Animated with Framer Motion
  - 3D effect with shadows and gradients
- **Counter**: Shows `calledNumbers.length / 75`

**Updates:**
- Re-renders when `currentNumber` changes
- Color scheme randomly selected from `COLOR_SCHEMES` array
- Animation uses `motion.div` with `key={currentNumber}` for smooth transitions

### 3.5 Bingo Board Component

**File**: `src/components/bingo/BingoBoard.tsx`

**Layout:**
- Grid layout: 5 rows (B, I, N, G, O) × 15 columns (1-75 numbers)
- Left column: Letter labels (B, I, N, G, O)
- Right side: 75 number cells (1-75)

**Number Cells:**
- Each cell displays a number (1-75)
- **Uncalled numbers**: Gray background (`#616161`), black text, thin border
- **Called numbers**: Light background (`#eeece7`), blue text (`#1062e6`), orange border (`#fb7100`), thick border (5px), rounded corners (20px)
- Animated with Framer Motion
- Transition duration: 0.3 seconds

**Updates:**
- Re-renders when `calledNumbers` array changes
- Cells automatically update based on whether number is in `calledNumbers`

### 3.6 Game Controls Component

**File**: `src/components/bingo/GameControls.tsx`

**Buttons:**

1. **SHUFFLE Button**:
   - **Disabled when**: `isLoading || gameOver || isShuffling || calledNumbers.length > 1 || hasShuffled`
   - **Action**: Calls `shuffleAnimation()`
   - **Visual**: Gray if already used, cyan if available

2. **START Button**:
   - **Disabled when**: `isRunning || gameOver || isLoading`
   - **Action**: Calls `startGame()`
   - **Visual**: Cyan background

3. **PAUSE Button**:
   - **Disabled when**: `!isRunning || isLoading`
   - **Action**: Calls `pauseGame()`
   - **Visual**: Yellow background

4. **CHECK Button**:
   - **Disabled when**: `calledNumbers.length === 0 || isLoading`
   - **Action**: Calls `checkWinner()` which opens MiniTab
   - **Visual**: Cyan background

5. **RESET Button**:
   - **Disabled when**: `calledNumbers.length === 0 || isLoading`
   - **Action**: Calls `handleResetGame()` (custom reset handler)
   - **Visual**: Red background

6. **Fullscreen Button**:
   - **Action**: Calls `toggleFullscreen()`
   - **Visual**: Pink/red background
   - **Position**: Absolute bottom-right corner

### 3.7 Winner Detection Flow (MiniTab)

**File**: `src/components/MiniTab.tsx`

#### Opening MiniTab:
- User clicks "CHECK" button
- `openMini()` is called:
  - Plays "paused" effect sound
  - Calls `pauseGame()` to pause the game
  - Sets `miniOpen = true`

#### MiniTab State:
- `cartelaId`: Currently entered cartela ID (starts as `""`)
- `buttonState`: "check", "lock", or "unlock" (starts as "check")
- `statusMsg`: Status message to display (starts as `""`)
- `msgType`: Message type: "", "winner", or "not-winner" (starts as `""`)
- `lockedSet`: Set of locked cartela IDs (starts as empty `Set`)
- `patterns`: Array of winning patterns found (starts as `[]`)
- `called`: Array of called numbers (starts as `[]`)
- `celebrate`: Confetti celebration flag (starts as `false`)
- `currentGrid`: Current cartela grid to display (starts as `[]`)
- `requiredWins`: Number of rows required to win (starts as `1`)

#### Loading Required Wins:
- **Effect**: On open, reads `zg_${userId}` from sessionStorage
- Parses as integer (default: 1)
- Sets `requiredWins` state

#### Loading Called Numbers:
- **Effect**: On open, reads `window.calledNumbers` (exposed by useBingoGame)
- Sets `called` state with current called numbers

#### Checking Winner:
- User enters cartela ID in input field
- User clicks "Check" button (or presses Enter)
- `runCheck()` is called:

**Validation:**
- Checks if cartela is locked (shows "Locked" message, changes button to "unlock")
- Finds cartela in `cartelas` array by ID
- If not found: Shows "አልተመዘገበም" (Not registered), sets `msgType = "not-winner"`

**Winner Check:**
- Calls `checkCartelaWin(cartela, called, requiredWins)`

**File**: `src/lib/WinnerChecker.ts`

**Winner Check Process:**
1. **Reads Win Flags**: From `WIN_FLAGS`:
   - `checkRows`: true
   - `checkColumns`: true
   - `checkDiagonals`: true
   - `checkCorners`: false
   - `checkMiddle`: false

2. **Checks Rows** (if `checkRows === true`):
   - Iterates through 5 rows (0-4)
   - For each row, checks if all numbers in row are called (or 0 for free space)
   - If row is complete: Adds pattern `{ type: "row", indices: [...] }`
   - Returns array of winning rows

3. **Checks Columns** (if `checkColumns === true`):
   - Iterates through 5 columns (0-4)
   - For each column, checks if all numbers in column are called (or 0 for free space)
   - If column is complete: Adds pattern `{ type: "column", indices: [...] }`
   - Returns array of winning columns

4. **Checks Diagonals** (if `checkDiagonals === true`):
   - **Top-left to bottom-right**: Checks positions [0,0], [1,1], [2,2], [3,3], [4,4]
   - **Top-right to bottom-left**: Checks positions [0,4], [1,3], [2,2], [3,1], [4,0]
   - If diagonal is complete: Adds pattern `{ type: "diagonal", indices: [...] }`
   - Returns array of winning diagonals

5. **Checks Corners** (if `checkCorners === true`):
   - Checks positions [0,0], [0,4], [4,0], [4,4]
   - If all corners are called: Adds pattern `{ type: "corners", indices: [...] }`

6. **Checks Middle** (if `checkMiddle === true`):
   - Checks positions [1,1], [1,3], [3,1], [3,3]
   - If all middle positions are called: Adds pattern `{ type: "middle", indices: [...] }`

7. **Determines Winner**:
   - Counts total patterns found
   - If `patterns.length >= requiredWins`: `isWinner = true`
   - Returns: `{ isWinner, patterns }`

**Back to MiniTab:**
- If winner: 
  - Sets `statusMsg = "አሸንፏል"` (Won)
  - Sets `msgType = "winner"`
  - Sets `celebrate = true` (triggers confetti)
  - Sets `patterns` and `currentGrid`
  - Calls `onWinnerDetected(id)` (parent callback)
- If not winner:
  - Sets `statusMsg = "አላሸነፉም"` (Did not win)
  - Sets `msgType = "not-winner"`
  - Sets `buttonState = "lock"` (allows locking cartela)
  - Plays "nowin" sound

#### Lock/Unlock Functionality:
- **Lock Button**: Locks cartela (prevents re-checking)
  - Adds cartela ID to `lockedSet`
  - Shows "Locked" message
  - Changes button to "unlock"
- **Unlock Button**: Unlocks cartela (allows re-checking)
  - Removes cartela ID from `lockedSet`
  - Shows "Unlocked" message
  - Resets patterns and celebrate flag
  - Changes button to "check"

#### Grid Display:
- Shows 5×5 grid with B-I-N-G-O headers
- Displays cartela numbers
- Center cell (2,2) shows "Free"
- **Marked cells**: Highlighted if number is called or is free space
- **Win cells**: Highlighted with win line style if part of winning pattern
- If cartela is locked: Shows all zeros (hides actual numbers)

### 3.8 Winner Detection Callback (onWinner)

**File**: `src/components/bingo/BingoGame.tsx`

**When Winner is Detected:**
- `onWinner(cartelaId)` is called from MiniTab

#### Step 1: Play Win Sound
- Calls `playEffectSound("win")` to play win sound

#### Step 2: Prevent Duplicate Saves
- Checks if `endGameSaved === true`
- If true: Logs message and returns early (prevents duplicate API calls)

#### Step 3: Get Session Information
- Calls `getSession()` to get `token` and `userId`
- Validates authentication

#### Step 4: Check for Jackpot Alert Data
- Calls `getJackpotAlertData(userId)` to check for stored alert data
- Calls `hasPendingWithdrawal(userId)` to check for pending withdrawal

**If Alert Data or Pending Withdrawal Exists:**
- Sets `suppressNormalConfetti = true` (prevents normal confetti, jackpot alert will show its own)
- If alert data exists:
  - Calculates `derashAmount = Math.max(0, winningAmount - bonusDeductionAmount)`
  - Calculates `totalAmount = jackpotAmount + derashAmount`
  - Sets `jackpotAlertData` state
  - Sets `jackpotAlertOpen = true` (shows jackpot alert immediately)
  - Clears stored alert data: `clearJackpotAlertData(userId)`

#### Step 5: Save End Game to Backend
- Calls `BingoService.saveEndGame(token, commissionResult.id, cartelaId, onCall)`
- Endpoint: `/balance/save/end`
- Parameters:
  - `id`: Commission result ID (game ID)
  - `winningCartela`: Winning cartela ID
  - `onCall`: Number of calls when winner was detected (`calledNumbers.length`)
- If successful: Sets `endGameSaved = true`
- If failed: Shows alert "Failed to save end game result to backend."

#### Step 6: Handle Pending Withdrawal (If Exists)

**If `hasPendingWithdrawal(userId) === true`:**

**6a. Get Pending Withdrawal:**
- Calls `getPendingWithdrawal(userId)` to get withdrawal data
- Gets `amount` and optional `gameId`

**6b. Get User Details:**
- Calls `DashboardService.getUserDetails(token, userId)`
- Retrieves `gameRule` and `shopName`

**6c. Execute Withdrawal:**
- If `gameRule === 'ByGame' || gameRule === 'ByAmount'`:
  - Calls `BalanceService.saveBonus(token, {...})`:
    - `userId`: User ID
    - `shopName`: User's shop name
    - `transactionAmount`: Pending withdrawal amount
    - `transactionType`: `'Withdraw'`
  - If successful:
    - Logs: "Pending withdrawal executed successfully"
    
    **6d. Handle Jackpot Alert Data:**
    - Checks for existing alert data (from rollover scenario)
    - If exists: Uses existing data (includes rollover amounts)
    - If not exists: Stores new alert data with pending withdrawal amount
    
    **6e. Show Jackpot Alert:**
    - Gets final alert data: `getJackpotAlertData(userId)`
    - Calculates `derashAmount = Math.max(0, winningAmount - bonusDeductionAmount)`
    - Calculates `totalAmount = jackpotAmount + derashAmount`
    - Sets `jackpotAlertData` state
    - Sets `jackpotAlertOpen = true` (shows jackpot alert)
    - Clears stored alert data: `clearJackpotAlertData(userId)`
    
    **6f. Reset Bonus Tracking:**
    - Calls `clearPendingWithdrawalAndReset(userId, gameRule)`:
      - Clears pending withdrawal from bonus data
      - Resets `gamesPlayed = 0`
      - Resets `totalBonusAmount = 0`
      - Generates new `withdrawalThreshold` (random)
      - Resets `withdrawalType`
      - Saves updated data to localStorage
    - Logs: "Pending withdrawal cleared and tracking reset."

### 3.9 Jackpot Alert Component

**File**: `src/components/bingo/JackpotAlert.tsx`

**When Jackpot Alert Opens:**
- Full-screen overlay with dark background
- Confetti animation with 300 pieces
- Displays:
  - **Header**: "JACKPOT" (large yellow text)
  - **Jackpot Amount**: Bonus/jackpot amount (large yellow text)
  - **Subheader**: "DERASH" (large yellow text)
  - **Derash Amount**: Winner's prize for this game (large yellow text)
  - **Footer**: "TOTAL" (large yellow text)
  - **Total Amount**: Jackpot + Derash (largest yellow text)
  - **Currency**: "Birr"
  - **Close Button**: Red button to close alert

**Animation:**
- Fade-in animation
- Scale animation (spring effect)
- Staggered text animations (delay for each element)
- Confetti continuously falling

**When User Clicks Close:**
- Calls `onClose()` callback
- Sets `jackpotAlertOpen = false`
- Sets `suppressNormalConfetti = false` (resets flag)

### 3.10 Game Modals Component

**File**: `src/components/bingo/GameModals.tsx`

**Game Over Modal:**
- Shows when `gameOver === true`
- Displays:
  - Title: "Game Over!"
  - Message: "All 75 numbers have been called."
  - Button: "New Game" (calls `resetGame()`)

**Audio Error Modal:**
- Shows when `audioError !== null`
- Displays error message in red banner at bottom-left
- Example: "Audio manager unavailable - using fallback mode"

### 3.11 Display Information

**Bet Amount Display:**
- Shows: `BET:- {(commissionResult?.price ?? betAmount).toFixed(2)}`
- Uses commission result price if available, otherwise uses betAmount from hook

**Winner Prize Display:**
- Shows: `WINNER PRIZE`
- Amount: `{(Math.max(0, (commissionResult?.winningAmount ?? totalStake) - bonusDeductionAmount)).toFixed(2)}`
- Currency: "Birr"
- **Calculation**: `winningAmount - bonusDeductionAmount` (bonus deduction applied)
- Uses commission result winning amount if available, otherwise uses totalStake from hook

### 3.12 Custom Reset Handler

**File**: `src/components/bingo/BingoGame.tsx`

**handleResetGame():**
- **Purpose**: Handles pending withdrawal rollback before reset
- **Process**:
  1. Gets `userId` from session
  2. Checks if `hasPendingWithdrawal(userId) === true`
  3. If true: Calls `rollbackPendingWithdrawal(userId)`:
     - Clears `gameId` from pending withdrawal (keeps withdrawal pending)
     - Updates timestamp
     - Preserves jackpot for next game (doesn't lose it on reset)
  4. Calls `resetGame()` from hook (normal reset flow)

---

## 🔵 PHASE 4: Reset Flow

### 4.1 Reset Button Click

**When User Clicks "RESET" Button:**
- `handleResetGame()` is called (custom reset handler)

### 4.2 Pending Withdrawal Rollback

- If pending withdrawal exists: Rolls it back (preserves for next game)
- If no pending withdrawal: Proceeds normally

### 4.3 Reset Game State

**resetGame() from useBingoGame:**
- Clears `calledNumbers` state
- Sets `currentNumber = null`
- Sets `gameOver = false`
- Sets `hasShuffled = false`
- Resets `available.current = [1, 2, 3, ..., 75]`
- Plays "reset" effect sound
- **Navigates to `/bingo` page**: `router.push("/bingo")`

### 4.4 Return to Bingo Selection Page

- User is redirected to `/bingo` page
- SessionStorage data is preserved (can be synced with "Sync Previous")
- User can start a new game with same or different selections

---

## 🔵 ADDITIONAL CONCEPTS

### Sound Management

**SoundManager Context:**
- Manages audio playback for numbers and effects
- Supports multiple voice types (male, female, etc.)
- Supports speed adjustment
- Uses IndexedDB for audio caching
- Pre-loads all sounds for instant playback

**Sound Files:**
- Number sounds: `{letter}-{number}.mp3` (e.g., "B-5.mp3")
- Effect sounds: "alarm.mp3", "win.mp3", "paused.mp3", "shuffle.mp3", "bingo.mp3", "nowin.mp3", "fireworks.mp3"
- Located in `/public/audio/{gender}/` directories

### Cartela Data

**File**: `src/lib/cartelasData.ts`

- 150 cartelas (ID: 1-150)
- Each cartela: 5×5 grid of numbers
- Center cell (2,2) is always 0 (FREE space)
- Numbers follow BINGO rules:
  - B column: 1-15
  - I column: 16-30
  - N column: 31-45
  - G column: 46-60
  - O column: 61-75

### Win Patterns

**File**: `src/lib/WinnerChecker.ts`

- **Rows**: 5 horizontal rows
- **Columns**: 5 vertical columns
- **Diagonals**: 2 diagonal lines (top-left to bottom-right, top-right to bottom-left)
- **Corners**: 4 corner cells
- **Middle**: 4 middle cells (around free space)

### Bonus Tracking System

**File**: `src/lib/bonusTracker.ts`

**Purpose**: Tracks bonus deposits and triggers withdrawals based on game rules

**Storage**: localStorage with key `bonus_tracker_${userId}`

**Data Structure:**
```typescript
{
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
}
```

**Functions:**
- `initializeBonusTracking()`: Initializes tracking for user
- `recordBonusDeposit()`: Records deposit and increments counters
- `shouldTriggerWithdrawal()`: Checks if threshold reached
- `setPendingWithdrawal()`: Sets pending withdrawal for next game
- `clearPendingWithdrawalAndReset()`: Executes withdrawal and resets tracking
- `rollbackPendingWithdrawal()`: Rolls back withdrawal on game reset

### API Endpoints

**Bingo Service:**
- `POST /balance/calculate/calculate-commission`: Calculate commission and winning
- `POST /balance/save/end`: Save end game result

**Balance Service:**
- `POST /balance/saveBonus`: Deposit or withdraw bonus (transactionType: 'Deposit' | 'Withdraw')

**Dashboard Service:**
- `GET /dashboard/edit-user`: Get user details (including gameRule)
- `PUT /dashboard/ToggleUserStatus/{userId}`: Deactivate user

### SessionStorage Keys

- `bingo_commission_result`: Commission calculation result (JSON)
- `fromBingo`: Flag to allow access to bingocaller page ("1")
- `selectedNumbers`: Selected cartela IDs (JSON array)
- `bonus_deduction_amount`: Amount to deduct from winning (string)
- `zg_${userId}`: Required rows to win (string)

### LocalStorage Keys

- `bingo_current_selectedNumbers`: Current selections (real-time)
- `bingo_current_cardCount`: Current card count
- `bingo_current_betAmount`: Current bet amount
- `bingo_prev_selectedNumbers`: Previous game selections
- `bingo_prev_cardCount`: Previous game card count
- `bingo_prev_betAmount`: Previous game bet amount
- `bonus_tracker_${userId}`: Bonus tracking data (JSON)
- `jackpot_alert_${userId}`: Jackpot alert data (JSON)
- `soundSpeed`: Sound speed setting
- `voiceType`: Voice type setting (gender)

---

## 🔵 COMPLETE FLOW SUMMARY

1. **User opens `/bingo` page**
   - Selects cartelas (1-150)
   - Sets bet amount and required rows to win
   - Clicks "Play"

2. **Bonus logic executes** (if enabled)
   - Deposits bonus amount
   - Checks withdrawal threshold
   - Sets pending withdrawal if threshold reached

3. **Commission calculation**
   - Calls API to calculate commission and winning
   - Handles errors (insufficient balance, deactivated user)
   - Stores result in sessionStorage

4. **Navigation to `/bingocaller`**
   - Page validates sessionStorage data
   - Renders BingoGame component

5. **Game initialization**
   - Loads commission result and cartelas
   - Initializes audio system
   - Sets up available numbers (1-75)

6. **Gameplay**
   - User can shuffle balls (once per game)
   - User starts game
   - Numbers are drawn automatically at intervals
   - Each number plays audio and updates display
   - Bingo board updates with called numbers

7. **Winner detection**
   - User clicks "CHECK" button
   - MiniTab opens
   - User enters cartela ID
   - System checks for winning patterns
   - If winner: Saves end game, handles jackpot, shows alerts

8. **Game completion**
   - End game saved to backend
   - Pending withdrawal executed (if exists)
   - Jackpot alert shown (if applicable)
   - Game over modal shown (if all numbers called)

9. **Reset**
   - User clicks "RESET" button
   - Pending withdrawal rolled back (if exists)
   - Game state cleared
   - User redirected to `/bingo` page

---

## 🔵 ERROR HANDLING

### Insufficient Balance
- API returns `INSUFFICIENT_BALANCE` error
- User is deactivated
- User is logged out
- Alert shown to user

### User Deactivated
- API returns `USER_DEACTIVATED` error
- User is logged out
- Alert shown to user

### Audio Errors
- Audio initialization fails
- Error message displayed in modal
- Game continues with fallback mode

### Network Errors
- API calls fail
- Error messages shown to user
- Game state preserved

---

## 🔵 STATE MANAGEMENT

### Component State
- React `useState` hooks for local component state
- State updates trigger re-renders

### SessionStorage
- Temporary data for current session
- Cleared when browser tab closes
- Used for game data persistence

### LocalStorage
- Persistent data across sessions
- Used for settings, selections, bonus tracking
- Survives browser restarts

### Context
- `SoundManagerContext`: Audio management
- `SettingsContext`: User settings
- `SessionContext`: User session

---

## 🔵 PERFORMANCE OPTIMIZATIONS

### Audio Caching
- Sounds are cached in IndexedDB
- Pre-loaded on game initialization
- Instant playback without network delays

### Component Memoization
- `useMemo` for expensive calculations
- `useCallback` for stable function references
- Prevents unnecessary re-renders

### Lazy Loading
- Components loaded on demand
- Audio files loaded as needed

### State Updates
- Batched state updates
- Minimal re-renders
- Efficient DOM updates

---

This completes the comprehensive explanation of the Bingo game flow from opening the page to finishing a game and resetting. Every concept, function, API call, and state management detail has been covered.

