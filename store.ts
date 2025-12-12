import { create } from 'zustand';
import { GameState } from './types';

interface GameStore {
  gameState: GameState;
  score: number;
  lives: number;
  playerX: number; // -1 (left), 0 (center), 1 (right) mapped to world coords
  gameSpeed: number;
  inputType: 'MOUSE' | 'CAMERA';
  isCameraReady: boolean;
  
  // Actions
  setGameState: (state: GameState) => void;
  addScore: (points: number) => void;
  removeLife: () => void;
  setPlayerX: (x: number) => void;
  resetGame: () => void;
  setGameSpeed: (speed: number) => void;
  setInputType: (type: 'MOUSE' | 'CAMERA') => void;
  setCameraReady: (ready: boolean) => void;
}

export const useGameStore = create<GameStore>((set) => ({
  gameState: GameState.START,
  score: 0,
  lives: 3,
  playerX: 0,
  gameSpeed: 10,
  inputType: 'MOUSE',
  isCameraReady: false,

  setGameState: (state) => set({ gameState: state }),
  addScore: (points) => set((state) => ({ score: state.score + points })),
  removeLife: () => set((state) => {
    const newLives = state.lives - 1;
    return { 
      lives: newLives, 
      gameState: newLives <= 0 ? GameState.GAME_OVER : state.gameState 
    };
  }),
  setPlayerX: (x) => set({ playerX: x }),
  resetGame: () => set({ 
    gameState: GameState.PLAYING, 
    score: 0, 
    lives: 3, 
    playerX: 0, 
    gameSpeed: 15 // Initial speed
  }),
  setGameSpeed: (speed) => set({ gameSpeed: speed }),
  setInputType: (type) => set({ inputType: type }),
  setCameraReady: (ready) => set({ isCameraReady: ready }),
}));