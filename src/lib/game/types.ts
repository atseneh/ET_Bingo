// lib/game/types.ts
export interface BingoNumber {
  number: number;
  called: boolean;
}

export interface Cartela {
  id: number;
  numbers: number[][];
  locked?: boolean;
}

export interface GameState {
  calledNumbers: number[];
  selectedCartelas: Cartela[];
  isPlaying: boolean;
  betAmount: number;
  potentialPrize: number;
  winningPatterns: {id: number; pattern: string}[];
}

export type GameAction =
  | { type: 'START_GAME' }
  | { type: 'PAUSE_GAME' }
  | { type: 'RESET_GAME' }
  | { type: 'CALL_NUMBER'; payload: number }
  | { type: 'ADD_CARTELA'; payload: Cartela }
  | { type: 'REMOVE_CARTELA'; payload: number }
  | { type: 'LOCK_CARTELA'; payload: number }
  | { type: 'UNLOCK_CARTELA'; payload: number }
  | { type: 'SET_BET'; payload: number }
  | { type: 'SET_WINNERS'; payload: {id: number; pattern: string}[] };