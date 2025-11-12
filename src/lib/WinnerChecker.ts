// src/lib/WinnerChecker.ts

import { Cartela, WinningPattern } from "@/type/types";
import { WIN_FLAGS } from "./winFlags";

// Coordinate type alias
type Coordinate = [number, number];

export async function checkCartelaWin(
  cartela: Cartela,
  calledNumbers: number[],
  requiredWins: number
): Promise<{ isWinner: boolean; patterns: WinningPattern[] }> {
  const { checkRows, checkColumns, checkDiagonals, checkCorners, checkMiddle } = WIN_FLAGS;
  const patterns: WinningPattern[] = [];

  if (checkRows) {
    patterns.push(...getWinningRows(cartela.numbers, calledNumbers));
  }
  if (checkColumns) {
    patterns.push(...getWinningColumns(cartela.numbers, calledNumbers));
  }
  if (checkDiagonals) {
    patterns.push(...getWinningDiagonals(cartela.numbers, calledNumbers));
  }
  if (checkCorners && checkCornersFn(cartela.numbers, calledNumbers)) {
    patterns.push({ type: "corners", indices: getCornerIndices() });
  }
  if (checkMiddle && checkMiddleFn(cartela.numbers, calledNumbers)) {
    patterns.push({ type: "middle", indices: getMiddleIndices() });
  }

  const isWinner = patterns.length >= requiredWins;
  return { isWinner, patterns };
}

// Helpers:

function getWinningRows(numbers: number[][], called: number[]): WinningPattern[] {
  const rows: WinningPattern[] = [];
  for (let r = 0; r < 5; r++) {
    let valid = true;
    const indices: Coordinate[] = [];
    for (let c = 0; c < 5; c++) {
      const num = numbers[r][c];
      if (num !== 0 && !called.includes(num)) {
        valid = false;
        break;
      }
      indices.push([r, c]);
    }
    if (valid) rows.push({ type: "row", indices });
  }
  return rows;
}

function getWinningColumns(numbers: number[][], called: number[]): WinningPattern[] {
  const cols: WinningPattern[] = [];
  for (let c = 0; c < 5; c++) {
    let valid = true;
    const indices: Coordinate[] = [];
    for (let r = 0; r < 5; r++) {
      const num = numbers[r][c];
      if (num !== 0 && !called.includes(num)) {
        valid = false;
        break;
      }
      indices.push([r, c]);
    }
    if (valid) cols.push({ type: "column", indices });
  }
  return cols;
}

function getWinningDiagonals(numbers: number[][], called: number[]): WinningPattern[] {
  const patterns: WinningPattern[] = [];
  // TL→BR
  let ok = true;
  const diag1: Coordinate[] = [];
  for (let i = 0; i < 5; i++) {
    const num = numbers[i][i];
    if (num !== 0 && !called.includes(num)) {
      ok = false;
      break;
    }
    diag1.push([i, i]);
  }
  if (ok) patterns.push({ type: "diagonal", indices: diag1 });

  // TR→BL
  ok = true;
  const diag2: Coordinate[] = [];
  for (let i = 0; i < 5; i++) {
    const num = numbers[i][4 - i];
    if (num !== 0 && !called.includes(num)) {
      ok = false;
      break;
    }
    diag2.push([i, 4 - i]);
  }
  if (ok) patterns.push({ type: "diagonal", indices: diag2 });

  return patterns;
}

function checkCornersFn(numbers: number[][], called: number[]): boolean {
  return getCornerIndices().every(([r, c]) => numbers[r][c] === 0 || called.includes(numbers[r][c]));
}

function checkMiddleFn(numbers: number[][], called: number[]): boolean {
  return getMiddleIndices().every(([r, c]) => numbers[r][c] === 0 || called.includes(numbers[r][c]));
}

function getCornerIndices(): Coordinate[] {
  return [
    [0, 0],
    [0, 4],
    [4, 0],
    [4, 4],
  ];
}

function getMiddleIndices(): Coordinate[] {
  return [
    [1, 1],
    [1, 3],
    [3, 1],
    [3, 3],
  ];
}
