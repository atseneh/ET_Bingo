"use client";

import Navbar from "@/components/Navbar";
import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Grid3x3 } from "lucide-react";
import { useRouter } from "next/navigation";
// import { getData } from "@/lib/apiClient";
import { CODE_MAP } from "@/lib/sounds/constants";
import { BingoService } from "@/services/bingo.service";
import { getSession } from "next-auth/react";
import { useSoundManager } from "@/context/SoundManagerContext";
import { DashboardService } from "@/services/dashboard.service";
import { signOut } from "next-auth/react";
import { BalanceService } from "@/services/balance.service";
import {
  initializeBonusTracking,
  recordBonusDeposit,
  shouldTriggerWithdrawal,
  resetBonusTracking,
  storeJackpotAlertData,
  setPendingWithdrawal,
  hasPendingWithdrawal,
  getPendingWithdrawal,
  updatePendingWithdrawalAmount,
  updateJackpotAlertData,
} from "@/lib/bonusTracker";

export default function BingoBoard() {
  const router = useRouter();
  const soundManager = useSoundManager();
  const [selectedNumbers, setSelectedNumbers] = useState<number[]>([]);
  const [betAmount, setBetAmount] = useState(10);
  const [highlightedNumber, setHighlightedNumber] = useState<number | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [cardCount, setCardCount] = useState(1);
  const [requiredRowsToWin, setRequiredRowsToWin] = useState<number>(1);
  const [isPlaying, setIsPlaying] = useState(false);

  // Pre-load alarm audio objects to prevent delays
  const alarmAudio = useMemo(() => {
    // Check if we're in the browser environment
    if (typeof window === 'undefined') {
      return { female: null, male: null };
    }
    
    const female = new window.Audio('/audio/female/alarm.mp3');
    const male = new window.Audio('/audio/male/alarm.mp3');
    
    // Set volume once
    female.volume = 0.8;
    male.volume = 0.8;
    
    // Pre-load the audio files
    female.load();
    male.load();
    
    return { female, male };
  }, []);

  const letterCode = useMemo(() => {
    // choose whichever you want to index by:
    const index = selectedNumbers.length;
    const entry = CODE_MAP.find((e) => e.index === index);
    return entry ? entry.value : "";
  }, [selectedNumbers]);

      // === Effects ===
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () =>
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);

  // Save current selections to localStorage in real-time
  useEffect(() => {
    // Only save if we have actual selections (don't save empty arrays)
    if (selectedNumbers.length > 0) {
      localStorage.setItem('bingo_current_selectedNumbers', JSON.stringify(selectedNumbers));
    }
    
    // Always save count and bet amount
    localStorage.setItem('bingo_current_cardCount', cardCount.toString());
    localStorage.setItem('bingo_current_betAmount', betAmount.toString());
  }, [selectedNumbers, cardCount, betAmount]);

  // No automatic loading of selections on mount - only load when Sync Previous is clicked
  // This ensures users have full control over when their previous selections are restored

  // Your user id for building storage keys:
  // const userId = 349;

  // === Effects ===
  // useEffect(() => {
  //   const initGame = async () => {
  //     setLoading(true);
  //     setError(null);
  //     try {
  //       const session = await getSession();
  //       const token = session?.user.token;
  //       const userId = session?.user.user?.id;
  //       if (!token || !userId) throw new Error("No authentication token found");
  //       const started = await BingoService.startGame(token, userId);
  //       if (started) {
  //         setGame(started);
  //         // Only set selectedNumbers if not already set by user
  //         setSelectedNumbers((prev) => prev.length > 0 ? prev : (started.selectedNumbers || []));
  //         setBetAmount(started.betAmount || 5);
  //       }
  //     } catch (err) {
  //       setError(err instanceof Error ? err.message : "Failed to start game");
  //     } finally {
  //       setLoading(false);
  //     }
  //   };
  //   initGame();
  //   // eslint-disable-next-line
  // }, []);

  const saveSelection = async () => {
    // if (!game) return;
    const session = await getSession();
    const token = session?.user.token;
    if (!token) return;
    // await BingoService.saveSelection(token, game.id, numbers);
  };

  // === Handlers ===
  const toggleNumber = (num: number) => {
    setSelectedNumbers((prev) => {
      const already = prev.includes(num);
      const next = already ? prev.filter((n) => n !== num) : [...prev, num];
      if (!already) {
        setHighlightedNumber(num);
        setTimeout(() => setHighlightedNumber(null), 300);
      }
      
      // Don't clear localStorage - let the useEffect handle saving
      // This ensures we preserve the state even when empty
      
      saveSelection();
      return next;
    });
  };

  const handleBetClick = () => {
    const input = prompt("Enter the price", betAmount.toString());
    if (!input) return;
    const num = parseInt(input, 10);
    if (isNaN(num) || num <= 0 || num % 5 !== 0) {
      alert("Invalid input. Please enter a positive number that is a multiple of 5.");
      return;
    }
    setBetAmount(num);
  };

  const handleEnterNumber = async () => {
    // Create a local array to track numbers added during this session
    const sessionNumbers: number[] = [];
    
    const askForNumber = async () => {
      const input = prompt("Enter cartela number");
      
      // If user clicked cancel or entered empty string, stop
      if (input === null || input.trim() === "") {
        return;
      }
      
      const num = parseInt(input, 10);
      
      if (isNaN(num)) {
        alert("Please enter a valid number");
        setTimeout(askForNumber, 100); // Try again after delay
        return;
      }
      
      if (num < 1 || num > 150) {
        alert("Please enter a number between 1 and 150");
        setTimeout(askForNumber, 100); // Try again after delay
        return;
      }
      
      // Check both existing selected numbers and numbers added in this session
      if (selectedNumbers.includes(num) || sessionNumbers.includes(num)) {
        // Play alarm sound using pre-loaded audio objects to prevent delays
        try {
          const gender = soundManager?.getConfig?.()?.gender || 'female';
          const audio = alarmAudio[gender as keyof typeof alarmAudio] || alarmAudio.female;
          
          // Check if audio is available before using it
          if (audio) {
            // Reset audio to start and play without blocking
            audio.currentTime = 0;
            audio.play().catch(error => {
              console.error('Failed to play alarm sound:', error);
            });
          }
        } catch (error) {
          console.error('Failed to play alarm sound:', error);
        }

        alert(`Number ${num} is already selected!`);
        setTimeout(askForNumber, 100);
        return;
      }
      
      // Add to both the state and session tracking
      sessionNumbers.push(num);
      setSelectedNumbers(prev => [...prev, num]);
      setHighlightedNumber(num);
      
      // Wait for animation duration (reduced for better responsiveness)
      await new Promise(resolve => setTimeout(resolve, 300));
      
      // Clear highlight and ask for next number
      setHighlightedNumber(null);
      setTimeout(askForNumber, 100); // Wait a bit before next prompt
    };
    
    // Start the process
    askForNumber();
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement
        .requestFullscreen()
        .catch((err) =>
          console.error(`Error attempting to enable fullscreen: ${err.message}`)
        );
    } else {
      document.exitFullscreen();
    }
  };

  const getdatas = () => {
    // Replace getData with getdatas or remove if not needed
    // getData();
  };



  // Store previous game state in localStorage after a successful play
  const storePreviousGame = () => {
    localStorage.setItem('bingo_prev_selectedNumbers', JSON.stringify(selectedNumbers));
    localStorage.setItem('bingo_current_cardCount', cardCount.toString());
    localStorage.setItem('bingo_current_betAmount', betAmount.toString());
    
    // DON'T clear real-time localStorage - keep the current selections for future sync
    // This ensures users can still sync their latest selections even after playing
  };

  const handleZgChange = (newZg: number) => {
    setRequiredRowsToWin(Math.max(1, newZg));
  };

  const handlePlayClick = async () => {
    // Prevent multiple simultaneous requests
    if (isPlaying) {
      return;
    }

    if (selectedNumbers.length === 0) {
      alert("No number is selected. Please select at least one number to play.");
      return;
    }

    setIsPlaying(true);
    
    try {
      const session = await getSession();
      const token = session?.user.token;
      const userId = session?.user.user?.id;
      if (!token || !userId) throw new Error("No authentication token found");
      
      // Store requiredRowsToWin (ዝግ) in sessionStorage for this user
      sessionStorage.setItem(`zg_${userId}`, requiredRowsToWin.toString());
      
      // Initialize bonus deduction amount
      let bonusDeductionAmount = 0;
      
      // Check if jackpot/game rule feature is enabled
      try {
        const userDetails = await DashboardService.getUserDetails(token, userId);
        const gameRule = userDetails?.gameRule;
        
        // Only proceed with bonus logic if gameRule is enabled and 8+ cartelas selected
        if (gameRule && (gameRule === 'ByGame' || gameRule === 'ByAmount') && selectedNumbers.length >= 8) {
          // Initialize bonus tracking for this user
          const bonusData = initializeBonusTracking(userId, gameRule);
          
          // Amount for one cartela (deposit amount)
          const oneCartelaAmount = betAmount;
          bonusDeductionAmount = oneCartelaAmount;
          
          // Get user's shop name
          const shopName = userDetails?.shopName || session?.user.user?.shopName || '';
          
          // Debug logging
          console.log('=== BONUS TRACKER DEBUG ===');
          console.log('Game Rule:', gameRule);
          console.log('Current Games Played:', bonusData.gamesPlayed);
          console.log('Current Total Bonus:', bonusData.totalBonusAmount);
          console.log('Withdrawal Threshold:', bonusData.withdrawalThreshold);
          console.log('Withdrawal Type:', bonusData.withdrawalType);
          
          // STEP 1: First, deposit and increment the counter
          const updatedBonusData = recordBonusDeposit(userId, oneCartelaAmount);
          console.log('After Incrementing - Games Played:', updatedBonusData.gamesPlayed);
          console.log('After Incrementing - Total Bonus:', updatedBonusData.totalBonusAmount);
          
          // STEP 2: Deposit to backend
          const depositResult = await BalanceService.saveBonus(token, {
            userId,
            shopName,
            transactionAmount: oneCartelaAmount,
            transactionType: 'Deposit',
          });
          
          if (depositResult.success) {
            console.log('✅ Bonus deposit successful:', oneCartelaAmount);
          } else {
            console.log('❌ Bonus deposit failed');
            bonusDeductionAmount = 0;
          }
          
           // STEP 3: Check if we've reached the withdrawal threshold OR if there's already a pending withdrawal
          const shouldWithdraw = shouldTriggerWithdrawal(updatedBonusData);
          const hasExistingPending = hasPendingWithdrawal(userId);
          
          console.log('Should withdraw after this deposit?', shouldWithdraw);
          console.log('Has existing pending withdrawal?', hasExistingPending);
          
          // Only set new pending withdrawal if threshold reached and no existing pending
          if (shouldWithdraw && !hasExistingPending) {
            console.log('🎉 WITHDRAWAL THRESHOLD REACHED! Setting pending withdrawal for next completed game:', updatedBonusData.totalBonusAmount);
            
            // Generate a unique game session ID for tracking
            const gameSessionId = `${userId}_${Date.now()}`;
            
            // Set pending withdrawal instead of immediately withdrawing
            setPendingWithdrawal(userId, updatedBonusData.totalBonusAmount, gameSessionId);
            
            // Store jackpot alert data for display after game completion
            storeJackpotAlertData(userId, updatedBonusData.totalBonusAmount, 0, updatedBonusData.totalBonusAmount);
            
            console.log('✅ Pending withdrawal set. Will be executed on next successful game completion.');
          } else if (hasExistingPending) {
            console.log('ℹ️ Pending withdrawal already exists, adding current bonus deposit to rollover amount');
            
            // Update pending withdrawal amount to include the current bonus deposit (rollover scenario)
            updatePendingWithdrawalAmount(userId, oneCartelaAmount);
            
            // Update jackpot alert data to reflect the new total amount
            updateJackpotAlertData(userId, oneCartelaAmount);
            
            console.log('🔄 Rollover: Added current bonus deposit to pending withdrawal');
          }
          
          console.log('=== END BONUS TRACKER DEBUG ===');
        }
      } catch (bonusError) {
        console.error('Bonus processing error:', bonusError);
        // Continue with normal flow even if bonus logic fails
        bonusDeductionAmount = 0;
      }
      
      const result = await BingoService.calculateCommissionAndWinning(token, selectedNumbers.length, betAmount);
      
      // Check if result is an error response
      if (result && 'type' in result) {
        // Handle insufficient balance error
        if (result.type === 'INSUFFICIENT_BALANCE' && result.shouldDeactivateUser) {
          try {
            // Deactivate the user
            const deactivateResult = await DashboardService.deactivateUser(token, userId);
            if (deactivateResult.success) {
              // Show message to user
              alert('Your balance is insufficient to continue playing. Your account has been deactivated. Please contact administrator to re-fill your credit.');
              
              // Force logout the user
              await signOut({ callbackUrl: '/login' });
              return;
            } else {
              alert('Failed to deactivate user account. Please contact administrator.');
            }
          } catch (deactivateError) {
            alert('Error deactivating user account. Please contact administrator.');
          }
        } else if (result.type === 'USER_DEACTIVATED') {
          // User is already deactivated
          alert('Your account has been deactivated due to insufficient balance. Please contact administrator to re-fill your credit.');
          await signOut({ callbackUrl: '/login' });
          return;
        } else {
          // Other error
          alert(result.message || 'Failed to calculate commission and winning. Please try again.');
        }
        
        setIsPlaying(false);
        return;
      }
      
      // Success case - proceed with normal flow
      if (result) {
        // Store bonus deduction amount for display adjustment in bingocaller
        if (bonusDeductionAmount > 0) {
          sessionStorage.setItem("bonus_deduction_amount", bonusDeductionAmount.toString());
        } else {
          sessionStorage.removeItem("bonus_deduction_amount");
        }
        
        sessionStorage.setItem("bingo_commission_result", JSON.stringify(result));
        sessionStorage.setItem("fromBingo", "1");
        sessionStorage.setItem("selectedNumbers", JSON.stringify(selectedNumbers));
        storePreviousGame();
        router.push("/bingocaller");
      } else {
        setIsPlaying(false);
      }
    } catch (error) {
      setIsPlaying(false);
    }
  };

  const handleSyncPrevious = () => {
    // Check all available localStorage data
    const realTimeNumbers = localStorage.getItem('bingo_current_selectedNumbers');
    const realTimeCount = localStorage.getItem('bingo_current_cardCount');
    const realTimeBet = localStorage.getItem('bingo_current_betAmount');
    const prevGameNumbers = localStorage.getItem('bingo_prev_selectedNumbers');
    const prevGameCount = localStorage.getItem('bingo_prev_cardCount');
    const prevGameBet = localStorage.getItem('bingo_prev_betAmount');
    
    let numbersToSync: number[] = [];
    let countToSync: number = 1;
    let betToSync: number = 10;
    
    // Priority 1: Real-time localStorage (most recent) - ALWAYS USE THIS IF AVAILABLE
    if (realTimeNumbers && realTimeNumbers !== '[]') {
      try {
        const parsed = JSON.parse(realTimeNumbers);
        
        if (parsed && Array.isArray(parsed) && parsed.length > 0) {
          numbersToSync = parsed;
        }
      } catch (error) {
        // Silent error handling
      }
    }
    
    // Priority 2: Previous game localStorage
    if (numbersToSync.length === 0 && prevGameNumbers) {
      try {
        const parsed = JSON.parse(prevGameNumbers);
        if (parsed && Array.isArray(parsed) && parsed.length > 0) {
          numbersToSync = parsed;
        }
      } catch (error) {
        // Silent error handling
      }
    }
    
    // Priority 3: Current state (if no localStorage data)
    if (numbersToSync.length === 0) {
      numbersToSync = [...selectedNumbers];
    }
    
    // Sync card count - prioritize real-time
    if (realTimeCount && realTimeCount !== '0') {
      const cnt = parseInt(realTimeCount, 10);
      if (!isNaN(cnt) && cnt > 0) {
        countToSync = cnt;
      }
    } else if (prevGameCount) {
      const cnt = parseInt(prevGameCount, 10);
      if (!isNaN(cnt) && cnt > 0) {
        countToSync = cnt;
      }
    } else {
      countToSync = cardCount;
    }
    
    // Sync bet amount - prioritize real-time
    if (realTimeBet && realTimeBet !== '0') {
      const bet = parseInt(realTimeBet, 10);
      if (!isNaN(bet) && bet > 0) {
        betToSync = bet;
      }
    } else if (prevGameBet) {
      const bet = parseInt(prevGameBet, 10);
      if (!isNaN(bet) && bet > 0) {
        betToSync = bet;
      }
    } else {
      betToSync = betAmount;
    }
    
    // Clear current selections first to ensure UI updates
    setSelectedNumbers([]);
    
    // Then set the new selections
    setTimeout(() => {
      setSelectedNumbers(numbersToSync);
      setCardCount(countToSync);
      setBetAmount(betToSync);
    }, 50);
  };

  // === Render ===
  return (
    <>
      <Navbar />

      {isFullscreen && <div className="fixed inset-0 bg-black z-30" />}

      <AnimatePresence>
        {highlightedNumber !== null && (
          <motion.div
            key={highlightedNumber}
            initial={{
              y: 100,
              x: 900,
              opacity: 0,
              scale: 0.3,
              backgroundColor: "#dbce34",
            }}
            animate={{
              y: 100,
              x: 800,
              opacity: 1,
              scale: 2,
            }}
            exit={{
              y: -200,
              x: 900,
              opacity: 0,
              scale: 0.5,
              backgroundColor: "#3498db",
            }}
            transition={{
              // entry animation
              duration: 0.3,
              ease: "easeOut",

              // exit animation overrides
              default: { duration: 0.2, ease: "easeIn" },
              backgroundColor: { duration: 0.1, ease: "linear" },
            }}
            className="fixed flex justify-center items-center z-50 pointer-events-none rounded-full w-44 h-44"
          >
            <div className="text-black w-full h-full flex items-center justify-center text-6xl font-bold ">
              {highlightedNumber}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div
        className={`p-4 pl-16 min-h-screen ${
          isFullscreen ? "fixed inset-0 z-40 bg-black p-0" : "jj"
        }`}
      >
        {!isFullscreen && (
          <div className="bg-[#f5f5f5] border border-[#ddd] shadow rounded px-4 py-4 w-full max-w-[1275px] mb-4 font-semibold text-md flex items-center justify-between">
            <div className="flex items-center justify-center">
              <Grid3x3 size={16} className="mr-2" /> SELECT CARD
            </div>
            {letterCode}
          </div>
        )}

        <div
          className={`${
            isFullscreen
              ? "w-full p-4"
              : "border-3 border-black h-100 p-3 pr-18 max-w-[1260px]"
          } overflow-x-hidden rounded-sm`}
        >
          <div
            className="grid gap-3"
            style={{
              display: "grid",
              gridTemplateColumns: isFullscreen
                ? "repeat(auto-fit, minmax(3.5rem, 1fr))" // Responsivee in fullscreen
                : "repeat(15, minmax(2.5rem, 1fr))", // Fixed 15 columns in normal mode
              gap: "0.75rem",
              ...(isFullscreen && {
                maxWidth: "calc(24 * (3.5rem + 0.75rem))", // Limits to max 24 columns
              }),
            }}
          >
            {Array.from({ length: 150 }, (_, i) => i + 1).map((num) => {
              const isSelected = selectedNumbers.includes(num);
              return (
                <motion.button
                  key={num}
                  onClick={() => toggleNumber(num)}
                  whileTap={{ scale: 1.2 }}
                  className={`rounded-full border-2 text-2xl font-bold border-accent-foreground transition-all ${
                    isSelected ? "bg-orange-500" : "bg-white"
                  } ${isFullscreen ? "w-16 h-16" : "w-16 h-16"}`}
                  style={{
                    boxShadow: "0 4px 15px 0 rgba(45, 54, 65, 0.75)",
                  }}
                >
                  {num}
                </motion.button>
              );
            })}
          </div>
        </div>

        <div
          className={`w-full ${
            isFullscreen ? "mt-20 py-4 z-50" : " max-w-[1450px]"
          } flex items-center justify-center gap-4 font-bold`}
        >
          <button
            onClick={handleEnterNumber}
            style={{
              backgroundImage: "linear-gradient(to right, #6253e1, #852D91)",
              boxShadow: "0 4px 15px 0 rgba(126, 52, 161, 0.75)",
            }}
            className="px-4 py-2 rounded shadow"
          >
            EnterCard
          </button>

          <button
            onClick={handleSyncPrevious}
            style={{
              backgroundImage: "linear-gradient(to right, #6253e1, #852D91)",
              boxShadow: "0 4px 15px 0 rgba(126, 52, 161, 0.75)",
            }}
            className="px-4 py-2 rounded shadow"
          >
            Sync Previous
          </button>

                     <button
             onClick={() => getdatas()}
             style={{
               backgroundImage: "linear-gradient(to right, #6253e1, #852D91)",
               boxShadow: "0 4px 15px 0 rgba(126, 52, 161, 0.75)",
             }}
             className="px-4 py-2 rounded shadow mr-8"
           >
             Fetch
           </button>

           

          <div className="grid items-center justify-center text-center gap-2 mr-10">
            <span className="font-semibold text-lg underline">ዝግ</span>
            <div className="flex gap-2 justify-center items-center">
              <button
                onClick={() => handleZgChange(requiredRowsToWin - 1)}
                className="px-3 py-1 rounded h-fit"
                style={{
                  backgroundImage:
                    "linear-gradient(to right, #f15e64, #e14e53)",
                  boxShadow: "0 5px 15px rgba(242, 97, 103, .4)",
                }}
              >
                -
              </button>
              <span
                className="px-7 py-2 rounded text-sm"
                style={{
                  backgroundImage:
                    "linear-gradient(to right, #fc6076, #ff9a44)",
                  boxShadow: "0 4px 15px 0 rgba(252, 104, 110, 0.75)",
                }}
              >
                {requiredRowsToWin}
              </span>
              <button
                onClick={() => handleZgChange(requiredRowsToWin + 1)}
                className="px-3 py-1 rounded h-fit"
                style={{
                  backgroundImage:
                    "linear-gradient(to right, #25aae1, #4481eb)",
                  boxShadow: "0 4px 15px 0 rgba(65, 132, 234, 0.75)",
                }}
              >
                +
              </button>
            </div>
          </div>

          <div className="grid items-center justify-center text-center gap-2 pr-3">
            <span className="font-semibold text-lg underline">BET(BIRR)</span>
            <div className="flex gap-2 justify-center items-center">
              <button
                onClick={() => setBetAmount((v) => Math.max(5, v - 5))}
                className="px-3 py-1 rounded h-fit"
                style={{
                  backgroundImage:
                    "linear-gradient(to right, #f15e64, #e14e53)",
                  boxShadow: "0 5px 15px rgba(242, 97, 103, .4)",
                }}
              >
                -
              </button>
              <button
                onClick={handleBetClick}
                className="px-7 py-2 rounded text-sm"
                style={{
                  backgroundImage:
                    "linear-gradient(to right, #fc6076, #ff9a44)",
                  boxShadow: "0 4px 15px 0 rgba(252, 104, 110, 0.75)",
                }}
              >
                {betAmount}
              </button>
              <button
                onClick={() => setBetAmount((v) => v + 10)}
                className="px-3 py-1 rounded h-fit"
                style={{
                  backgroundImage:
                    "linear-gradient(to right, #25aae1, #4481eb)",
                  boxShadow: "0 4px 15px 0 rgba(65, 132, 234, 0.75)",
                }}
              >
                +
              </button>
            </div>
          </div>

          <div className="gap-16 flex items-center justify-center">
            <button
              onClick={handlePlayClick}
              disabled={isPlaying}
              style={{
                backgroundImage: isPlaying 
                  ? "linear-gradient(to right, #9ca3af, #6b7280)" 
                  : "linear-gradient(to right, #6253e1, #852D91)",
                boxShadow: isPlaying 
                  ? "0 4px 15px 0 rgba(107, 114, 128, 0.75)" 
                  : "0 4px 15px 0 rgba(126, 52, 161, 0.75)",
                cursor: isPlaying ? "not-allowed" : "pointer",
                opacity: isPlaying ? 0.7 : 1,
              }}
              className="px-10 text-md py-2 rounded h-fit shadow-lg shadow-[#852D91]/60 transition-all duration-200"
            >
              {isPlaying ? "Play" : "Play"}
            </button>
            <button
              onClick={toggleFullscreen}
              style={{
                backgroundImage: "linear-gradient(to right, #6253e1, #852D91)",
                boxShadow: "0 4px 15px 0 rgba(126, 52, 161, 0.75)",
              }}
              className={`px-4 py-2 rounded h-fit shadow ${
                isFullscreen ? "absolute right-10 bottom-10" : "mt-10"
              }`}
            >
              {isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
            </button>
          </div>
        </div>
              </div>
      </>
  );
}
