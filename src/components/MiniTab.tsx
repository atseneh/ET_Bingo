
// src/components/MiniTab.tsx
"use client";

import React, { useState, useEffect, useCallback } from "react";
import Confetti from "react-confetti";
import { Cartela, WinningPattern } from "@/type/types";
import { checkCartelaWin } from "@/lib/WinnerChecker";
import styles from "./MiniTab.module.css";
import { getSession } from "next-auth/react";
import { useSoundManager } from "@/context/SoundManagerContext";

type ButtonState = "check" | "lock" | "unlock";

interface MiniTabProps {
  isOpen: boolean;
  cartelas: Cartela[];
  onClose(): void;
  /* eslint-disable-next-line no-unused-vars */
  onWinnerDetected(cartelaId: number): void;
  suppressNormalConfetti?: boolean;
}

export default function MiniTab({
  isOpen,
  cartelas,
  onClose,
  onWinnerDetected,
  suppressNormalConfetti = false,
}: MiniTabProps) {
  const soundManager = useSoundManager();
  const [cartelaId, setCartelaId] = useState<number | "">("");
  const [buttonState, setButtonState] = useState<ButtonState>("check");
  const [statusMsg, setStatusMsg] = useState("");
  const [msgType, setMsgType] = useState<"" | "winner" | "not-winner">("");
  const [lockedSet, setLockedSet] = useState<Set<number>>(new Set());
  const [patterns, setPatterns] = useState<WinningPattern[]>([]);
  const [called, setCalled] = useState<number[]>([]);
  const [celebrate, setCelebrate] = useState(false);
  const [currentGrid, setCurrentGrid] = useState<number[][]>([]);

  // how many rows required to win, read from sessionStorage key "zg_349"
  const [requiredWins, setRequiredWins] = useState(1);
  useEffect(() => {
    async function fetchZg() {
      let zg = 1;
      try {
        const session = await getSession();
        const userId = session?.user.user?.id;
        if (userId) {
          const stored = sessionStorage.getItem(`zg_${userId}`);
          const parsed = parseInt(stored || "1", 10);
          zg = isNaN(parsed) ? 1 : parsed;
        }
      } catch {}
      setRequiredWins(zg);
    }
    fetchZg();
  }, [isOpen]);

  // Helper function to play sounds using direct HTML5 Audio
  const playSound = useCallback(async (soundName: string) => {
    try {
      const gender = soundManager?.getConfig?.()?.gender || 'female';
      const audio = new window.Audio(`/audio/${gender}/${soundName}.mp3`);
      audio.volume = 0.8;
      await audio.play();
      console.log(`${soundName} sound played successfully`);
    } catch (error) {
      console.error(`Failed to play ${soundName} sound:`, error);
    }
  }, [soundManager]);

  // grab global calledNumbers once when opening
  useEffect(() => {
    if (isOpen) {
      // @ts-expect-error-አረ-ውይይይ
      setCalled(window.calledNumbers || []);
    }
  }, [isOpen]);

  // reset everything on close
  useEffect(() => {
    if (!isOpen) {
      setCartelaId("");
      setButtonState("check");
      setStatusMsg("");
      setMsgType("");
      setPatterns([]);
      setCelebrate(false);
      setCurrentGrid([]);
    }
  }, [isOpen]);

  const runCheck = useCallback(async () => {
    const id = cartelaId as number;

    // locked?
if (lockedSet.has(id)) {
  // alert(`Cartela ${id} is locked. Press "Unlock" to check it.`);
  setStatusMsg("Locked");
  setButtonState("unlock");
  return;
}

    const cart = cartelas.find((c) => c.id === id);
    if (!cart) {
      setStatusMsg("አልተመዘገበም");
      setMsgType("not-winner");
      return;
    }

    const { isWinner, patterns } = await checkCartelaWin(
      cart,
      called,
      requiredWins
    );
    setPatterns(patterns);
    setCurrentGrid(cart.numbers); // Store the actual numbers

    if (isWinner) {
      setStatusMsg(`አሸንፏል`);
      //  setStatusMsg(`🎉 Bingo!! ${requiredWins} row(s) complete!`);
      setMsgType("winner");
      setCelebrate(true);
      onWinnerDetected(id);
      // Win sound is played by parent component so no need to play here
    } else {
      setStatusMsg('አላሸነፈም');
      setMsgType("not-winner");
      setButtonState("lock");
      // Play not winner sound
      await playSound('nowin');
    }
  }, [cartelaId, cartelas, called, lockedSet, onWinnerDetected, requiredWins, playSound]);

  function handleButtonClick() {
    if (buttonState === "check") {
      if (typeof cartelaId !== "number") {
        setStatusMsg("Please enter a valid Cartela No.");
        setMsgType("not-winner");
        return;
      }
      runCheck();
    } else if (buttonState === "lock") {
      const id = cartelaId as number;
      setLockedSet(new Set(lockedSet).add(id));
      setStatusMsg(`Locked`);
      alert(`Cartela has been locked!`);
      setMsgType("");
      setButtonState("unlock");
    } else {
      // unlock
      const id = cartelaId as number;
      const copy = new Set(lockedSet);
      copy.delete(id);
      setLockedSet(copy);
      alert('Cartela has been Unlocked!')
      setStatusMsg(`Unlocked`);
      setMsgType("");
      setPatterns([]);
      setCelebrate(false);
      setButtonState("check");
    }
  }

  if (!isOpen) return null;

  // choose which 5×5 grid to show
  // Update the grid selection logic in the component
const grid = (() => {
  // If we have a current grid (from a winner), use that
  if (currentGrid.length > 0) {
    return currentGrid;
  }

  // If cartela is locked, show all zeros
  if (typeof cartelaId === "number" && lockedSet.has(cartelaId)) {
    return Array.from({ length: 5 }, (_, r) =>
      Array.from({ length: 5 }, (_, c) => (r === 2 && c === 2 ? 0 : 0))
    );
  }

  // If we're checking/showing a cartela (and it's not locked)
  if (buttonState !== "check" && typeof cartelaId === "number") {
    const c = cartelas.find((c) => c.id === cartelaId);
    if (c) return c.numbers;
  }
  
  // default all zeros, center free
  return Array.from({ length: 5 }, (_, r) =>
    Array.from({ length: 5 }, (_, c) => (r === 2 && c === 2 ? 0 : 0))
  );
})();

  return (
    <div className={styles.sidePanel}>
      {celebrate && !suppressNormalConfetti && <Confetti />}
      <div className={styles.modal}>
        <header className={styles.header}>
          <h3>Check Card{cartelaId ? ` No. – ${cartelaId}` : ""}</h3>
          <button className={styles.closeBtn} onClick={onClose}>×</button>
        </header>
        <div className={styles.body}>
          <div className={styles.gridContainer}>
            <div className={styles.gridHeader} >
              {["B", "I", "N", "G", "O"].map((l) => (
                <div key={l} className={styles.gridHeaderCell}>{l}</div>
              ))}
            </div>
            {grid.map((row, r) => (
              <div key={r} className={styles.gridRow}>
                {row.map((num, c) => {
                  const isCenter = r === 2 && c === 2;
                  const display = isCenter ? "Free" : num;
                  const isMarked = isCenter || called.includes(num);
                  const isWinCell = patterns.some(p =>
                    p.indices.some(([rr, cc]) => rr === r && cc === c)
                  );
                  return (
                    <div
                      key={c}
                      className={[
                        styles.gridCell,
                        isMarked ? styles.marked : "",
                        isWinCell ? styles.winLine : ""
                      ].join(" ")}
                    >
                      {display}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
          <div className={styles.controls}>
            <input
              type="text"
              min={1}
              max={150}
              placeholder="Cartela No."
              value={cartelaId}
              onChange={e => {
                setCartelaId(e.target.value === "" ? "" : +e.target.value);
                // reset when ID changes
                setStatusMsg("");
                setMsgType("");
                setPatterns([]);
                setCelebrate(false);
                setCurrentGrid([]);
                setButtonState("check");
              }}
              onKeyDown={e => {
                if (e.key === 'Enter') {
                  handleButtonClick();
                }
              }}
              className={styles.input}
            />
            <button className={styles.checkBtn} onClick={handleButtonClick}>
              {buttonState === "check"
                ? "Check"
                : buttonState === "lock"
                  ? "Lock"
                  : "Unlock"}
            </button>
            {statusMsg && (
              <p className={
                msgType === "winner"
                  ? styles.winner
                  : msgType === "not-winner"
                    ? styles.notWinner
                    : ""
              }>
                {statusMsg}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}