"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import CurrentCallDisplay from "./CurrentCallDisplay";
import BingoBoard from "./BingoBoard";
import GameControls from "./GameControls";
import ShuffleAnimation from "./ShuffleAnimation";
import GameModals from "./GameModals";

import { useBingoGame } from "@/hooks/useBingoGame";
import { Cartela } from "@/type/types";
import { CARTELAS_DATA } from "@/lib/cartelasData";
import MiniTab from "../MiniTab";
import type { BingoCommissionResult } from "@/services/bingo.service";
import { BingoService } from "@/services/bingo.service";
import { getSession } from "next-auth/react";
import JackpotAlert from "./JackpotAlert";
import { 
  getJackpotAlertData, 
  clearJackpotAlertData, 
  hasPendingWithdrawal, 
  getPendingWithdrawal,
  clearPendingWithdrawalAndReset,
  storeJackpotAlertData,
  rollbackPendingWithdrawal 
} from "@/lib/bonusTracker";
import { BalanceService } from "@/services/balance.service";
import { DashboardService } from "@/services/dashboard.service";

export default function BingoGame() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [miniOpen, setMiniOpen] = useState(false);
  const [cartelas, setCartelas] = useState<Cartela[]>([]);
  const [commissionResult, setCommissionResult] = useState<BingoCommissionResult | null>(null);
  const [endGameSaved, setEndGameSaved] = useState(false);
  const [bonusDeductionAmount, setBonusDeductionAmount] = useState(0);
  const [jackpotAlertOpen, setJackpotAlertOpen] = useState(false);
  const [jackpotAlertData, setJackpotAlertData] = useState<{
    jackpotAmount: number;
    derashAmount: number;
    totalAmount: number;
  } | null>(null);
  const [suppressNormalConfetti, setSuppressNormalConfetti] = useState(false);

  useEffect(() => {
    if (!sessionStorage.getItem("fromBingo")) {
      router.push("/bingo");
    } else {
      setReady(true);
    }
    // Read commission result from sessionStorage
    const raw = sessionStorage.getItem("bingo_commission_result");
    if (raw) {
      try {
        setCommissionResult(JSON.parse(raw));
      } catch {}
    }
    
    // Read bonus deduction amount from sessionStorage
    const bonusDeduction = sessionStorage.getItem("bonus_deduction_amount");
    if (bonusDeduction) {
      try {
        setBonusDeductionAmount(parseFloat(bonusDeduction));
      } catch {
        setBonusDeductionAmount(0);
      }
    }
  }, [router]);

  useEffect(() => {
    const raw = sessionStorage.getItem("selectedNumbers") || "[]";
    const ids = JSON.parse(raw) as number[];
    setCartelas(CARTELAS_DATA.filter((c) => ids.includes(c.id)));
  }, []);

  const {
    calledNumbers,
    currentNumber,
    isRunning,
    gameOver,
    isShuffling,
    isLoading,
    audioError,
    startGame,
    pauseGame,
    resetGame,
    
    shuffleAnimation,
    toggleFullscreen,
    getLetter,
    betAmount,
    totalStake,
    playEffectSound,
    hasShuffled,
  } = useBingoGame();

  if (!ready) return null;

  const openMini = async () => {
    playEffectSound("paused");
    pauseGame();
    setMiniOpen(true);
  };

  // Custom reset handler that handles pending withdrawal rollback
  const handleResetGame = async () => {
    try {
      const session = await getSession();
      const userId = session?.user.user?.id;
      
      // Check if there's a pending withdrawal that needs to be rolled back
      if (userId && hasPendingWithdrawal(userId)) {
        console.log('🔄 GAME RESET: Rolling back pending withdrawal to preserve jackpot for next game');
        rollbackPendingWithdrawal(userId);
      }
    } catch (error) {
      console.error('Error handling reset with pending withdrawal:', error);
    }
    
    // Call the original reset function
    resetGame();
  };
  
  const onWinner = async (cartelaId: number) => {
    playEffectSound("win");
    if (endGameSaved) {
      console.log("End game already saved, skipping saveEndGame call.");
      return;
    }
    try {
      if (!commissionResult) return;
      const session = await getSession();
      const token = session?.user.token;
      const userId = session?.user.user?.id;
      if (!token || !userId) throw new Error("No authentication token found");
      
      // Check immediately if there's jackpot alert data available OR pending withdrawal that will trigger jackpot
      const alertData = getJackpotAlertData(userId);
      const hasPending = hasPendingWithdrawal(userId);
      
      if (alertData || hasPending) {
        // Set suppress flag to prevent normal confetti for both scenarios
        setSuppressNormalConfetti(true);
        
        if (alertData) {
          // Calculate the actual derash amount (winner's prize for this game)
          const derashAmount = Math.max(0, (commissionResult.winningAmount ?? 0) - bonusDeductionAmount);
          const totalAmount = alertData.jackpotAmount + derashAmount;
          
          // Update alert data with correct derash amount
          setJackpotAlertData({
            jackpotAmount: alertData.jackpotAmount,
            derashAmount: derashAmount,
            totalAmount: totalAmount,
          });
          
          // Show jackpot alert immediately - no delay to ensure it shows simultaneously with game end
          setJackpotAlertOpen(true);
          
          // Clear the stored alert data
          clearJackpotAlertData(userId);
        }
        // Note: If hasPending but no alertData, the jackpot alert will be triggered later in the pending withdrawal processing
      }
      const onCall = calledNumbers.length;
      const res = await BingoService.saveEndGame(token, commissionResult.id, cartelaId, onCall);
      if (!res.success) {
        alert("Failed to save end game result to backend.");
      } else {
        setEndGameSaved(true);
      }
      
      // STEP 1: Handle pending withdrawal if it exists
      if (hasPendingWithdrawal(userId)) {
        console.log('🎯 EXECUTING PENDING WITHDRAWAL on successful game completion');
        
        try {
          const pendingWithdrawal = getPendingWithdrawal(userId);
          if (pendingWithdrawal) {
            // Get user details to determine game rule
            const userDetails = await DashboardService.getUserDetails(token, userId);
            const gameRule = userDetails?.gameRule;
            const shopName = userDetails?.shopName || session?.user.user?.shopName || '';
            
            if (gameRule && (gameRule === 'ByGame' || gameRule === 'ByAmount')) {
              // Execute the actual withdrawal to backend
              const withdrawResult = await BalanceService.saveBonus(token, {
                userId,
                shopName,
                transactionAmount: pendingWithdrawal.amount,
                transactionType: 'Withdraw',
              });
              
              if (withdrawResult.success) {
                console.log('✅ Pending withdrawal executed successfully:', pendingWithdrawal.amount);
                
                // Check if there's already jackpot alert data (from rollover scenario)
                const existingAlertData = getJackpotAlertData(userId);
                if (existingAlertData) {
                  console.log('🔄 Using existing jackpot alert data with rollover amounts:', existingAlertData.jackpotAmount);
                  // Don't overwrite - just keep the existing alert data that includes rollover
                } else {
                  // Only store new alert data if none exists (shouldn't happen in normal flow)
                  storeJackpotAlertData(userId, pendingWithdrawal.amount, 0, pendingWithdrawal.amount);
                }
                
                // Check for alert data after withdrawal processing and show jackpot alert immediately
                const finalAlertData = getJackpotAlertData(userId);
                if (finalAlertData) {
                  // Calculate the actual derash amount (winner's prize for this game)
                  const derashAmount = Math.max(0, (commissionResult.winningAmount ?? 0) - bonusDeductionAmount);
                  const totalAmount = finalAlertData.jackpotAmount + derashAmount;
                  
                  // Update alert data with correct derash amount
                  setJackpotAlertData({
                    jackpotAmount: finalAlertData.jackpotAmount,
                    derashAmount: derashAmount,
                    totalAmount: totalAmount,
                  });
                  
                  // Show jackpot alert immediately - no delay
                  setJackpotAlertOpen(true);
                  
                  // Clear the stored alert data
                  clearJackpotAlertData(userId);
                }
                
                // Clear pending withdrawal and reset tracking
                clearPendingWithdrawalAndReset(userId, gameRule);
                console.log('✅ Pending withdrawal cleared and tracking reset.');
              } else {
                console.log('❌ Failed to execute pending withdrawal');
              }
            }
          }
        } catch (error) {
          console.error('Error executing pending withdrawal:', error);
        }
      }
    } catch {
      alert("Failed to save end game result to backend.");
    }
    console.log("winner", cartelaId);
  };

  return (
    <>
      <MiniTab
        isOpen={miniOpen}
        cartelas={cartelas}
        onClose={() => {
          setMiniOpen(false);
          setSuppressNormalConfetti(false); // Reset flag when closing
        }}
        onWinnerDetected={onWinner}
        suppressNormalConfetti={suppressNormalConfetti}
      />

      <div className="w-screen h-screen bg-[#002f67] text-white p-4 flex flex-col gap-4">
        <ShuffleAnimation
          isShuffling={isShuffling}
          setIsShuffling={() => {}}
          playEffectSound={playEffectSound}
        />

        <div className="flex w-8xl gap-6">
          <CurrentCallDisplay
            currentNumber={currentNumber}
            isLoading={isLoading}
            getLetter={getLetter}
             calledNumbers={calledNumbers}
          />
          <BingoBoard calledNumbers={calledNumbers} />
        </div>
       

        <div className="flex justify-between w-full">
          <div className="border-6 border-orange-400 px-4 h-fit  bg-gray-900 font-bold text-3xl ml-6 mt-6 text-gray-400">
            BET:- {(commissionResult?.price ?? betAmount).toFixed(2)}
          </div>
          <div className="text-center pr-8 mr-32 grid gap-2">
            <div className="text-2xl">WINNER PRIZE</div>
            <div className="text-7xl font-bold">
              {(Math.max(0, (commissionResult?.winningAmount ?? totalStake) - bonusDeductionAmount)).toFixed(2)}
            </div>
            <div className="text-4xl">Birr</div>
          </div>
        </div>

        <GameControls
          isLoading={isLoading}
          isRunning={isRunning}
          gameOver={gameOver}
          isShuffling={isShuffling}
          calledNumbers={calledNumbers}
          shuffleAnimation={shuffleAnimation}
          startGame={startGame}
          pauseGame={pauseGame}
          checkWinner={openMini}
          resetGame={handleResetGame}
          toggleFullscreen={toggleFullscreen}
          betAmount={betAmount}
          hasShuffled={hasShuffled}
        />

        <GameModals
          gameOver={gameOver}
          resetGame={handleResetGame}
          audioError={audioError}
        />

        {/* Jackpot Alert - Full screen overlay */}
        {jackpotAlertData && (
          <JackpotAlert
            isOpen={jackpotAlertOpen}
            onClose={() => {
              setJackpotAlertOpen(false);
              setSuppressNormalConfetti(false); // Reset flag when jackpot alert closes
            }}
            jackpotAmount={jackpotAlertData.jackpotAmount}
            derashAmount={jackpotAlertData.derashAmount}
            totalAmount={jackpotAlertData.totalAmount}
          />
        )}
      </div>
    </>
  );
}
