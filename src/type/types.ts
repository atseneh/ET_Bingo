// types/types.ts

// Coordinates in a cartela grid: [row, column]
export type Coordinate = [number, number];

// Single bingo card structure
export interface Cartela {
  id: number;
  numbers: number[][]; // 5x5 grid of numbers, zero represents "FREE"
}

// Pattern result after evaluation (row, column, diagonal, etc.)
export interface WinningPattern {
  type: "row" | "column" | "diagonal" | "corners" | "middle";
  indices: Coordinate[]; // List of grid positions part of the win
}

// Response structure from /calculate/calculate-commission
export interface CommissionResponse {
  commission: number;
  winningAmount: number;
  id: number; // gameId assigned by the backend
}

// Response structure from /check/getwinningpattern
export interface WinningFlagResponse {
  checkRows: boolean;
  checkColumns: boolean;
  checkDiagonals: boolean;
  checkCorners: boolean;
  checkMiddle: boolean;
}

// Firework animation trigger response
export interface FireworkResponse {
  firework: boolean;
}
