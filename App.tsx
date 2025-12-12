import React, { useEffect } from 'react';
import GameScene from './components/GameScene';
import InputManager from './components/InputManager';
import { useGameStore } from './store';
import { GameState } from './types';

const App: React.FC = () => {
  const gameState = useGameStore((state) => state.gameState);
  const score = useGameStore((state) => state.score);
  const lives = useGameStore((state) => state.lives);
  const setGameState = useGameStore((state) => state.setGameState);
  const resetGame = useGameStore((state) => state.resetGame);
  const inputType = useGameStore((state) => state.inputType);

  return (
    <div className="relative w-full h-screen overflow-hidden font-sans select-none">
      {/* 3D Scene */}
      <GameScene />

      {/* Input Handling (Camera/Mouse) */}
      <InputManager />

      {/* HUD - Always Visible during play */}
      {gameState === GameState.PLAYING && (
        <div className="absolute top-4 right-4 flex flex-col items-end gap-2">
          <div className="bg-white/80 backdrop-blur px-4 py-2 rounded-xl shadow-lg border-2 border-orange-400">
            <span className="text-2xl font-bold text-orange-600">🥕 {score}</span>
          </div>
          <div className="flex gap-1">
            {[...Array(3)].map((_, i) => (
              <span key={i} className={`text-3xl transition-opacity duration-300 ${i < lives ? 'opacity-100' : 'opacity-20 grayscale'}`}>
                ❤️
              </span>
            ))}
          </div>
          <div className="text-xs text-white bg-black/30 px-2 py-1 rounded">
             Input: {inputType === 'CAMERA' ? '🖐️ Hand Tracking' : '🖱️ Mouse'}
          </div>
        </div>
      )}

      {/* Start Screen */}
      {gameState === GameState.START && (
        <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center z-40 backdrop-blur-sm">
          <div className="bg-white p-8 rounded-3xl shadow-2xl text-center max-w-md border-4 border-blue-400 transform transition-all hover:scale-105">
            <h1 className="text-5xl font-extrabold text-blue-600 mb-2 tracking-tighter">Hamster Run</h1>
            <p className="text-gray-600 mb-6">Dodge boxes! Eat carrots!</p>
            
            <div className="bg-blue-50 p-4 rounded-xl mb-6 text-left text-sm text-gray-700">
              <p className="mb-2"><strong>How to Play:</strong></p>
              <ul className="list-disc pl-5 space-y-1">
                <li>Show your hand to the camera 🖐️</li>
                <li>Move your index finger Left/Right</li>
                <li>Or use your Mouse if camera fails</li>
              </ul>
            </div>

            <button 
              onClick={() => {
                resetGame(); // Sets state to PLAYING
              }}
              className="bg-green-500 hover:bg-green-600 text-white text-2xl font-bold py-4 px-10 rounded-full shadow-lg transition-transform active:scale-95 w-full"
            >
              START RUNNING
            </button>
          </div>
        </div>
      )}

      {/* Game Over Screen */}
      {gameState === GameState.GAME_OVER && (
        <div className="absolute inset-0 bg-red-900/80 flex flex-col items-center justify-center z-50 backdrop-blur-md">
          <div className="bg-white p-10 rounded-3xl shadow-2xl text-center border-4 border-red-500 animate-bounce-short">
            <h2 className="text-6xl font-black text-red-600 mb-2">GAME OVER</h2>
            <p className="text-xl text-gray-500 mb-6">The hamster is tired.</p>
            
            <div className="text-4xl font-bold text-orange-500 mb-8">
              Score: {score}
            </div>

            <button 
              onClick={() => resetGame()}
              className="bg-blue-500 hover:bg-blue-600 text-white text-xl font-bold py-3 px-8 rounded-full shadow-lg transition-transform hover:scale-110 active:scale-95"
            >
              Try Again ↺
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;