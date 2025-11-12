// src/components/bingo/BingoCaller.tsx
'use client';

import React from 'react';
import { useSoundManager } from '@/context/SoundManagerContext';
import { BINGO_LETTERS, NUMBER_RANGES } from '@/lib/sounds/constants';

export const BingoCaller = () => {
  const soundManager = useSoundManager();
    if (!soundManager) {
    return null;
  }
  const config = soundManager.getConfig();

  const callNumber = (letter: string, number: number) => {
    soundManager.playSound(`${letter}-${number}`);
  };

  const playEffect = (effect: string) => {
    soundManager.playSound(effect);
  };

  const toggleGender = () => {
    // Cycle through all available voice types
    const voiceTypes = ['male', 'female', 'modern-formal-male', 'modern-informal-male', 'addis-amharic-male', 'modern-amharic-male', 'nexus-amharic-female', 'nexus-amharic-male', 'english'] as const;
    const currentIndex = voiceTypes.indexOf(config.gender as any);
    const nextIndex = (currentIndex + 1) % voiceTypes.length;
    soundManager.updateConfig({
      gender: voiceTypes[nextIndex]
    });
  };

  const setVolume = (volume: number) => {
    soundManager.updateConfig({ volume });
  };

  return (
    <div className="bingo-caller p-4 max-w-2xl mx-auto">
      <div className="grid grid-cols-5 gap-4 mb-6">
        {BINGO_LETTERS.map((letter) => (
          <div key={letter} className="letter-column">
            <h3 className="text-xl font-bold text-center mb-2">{letter}</h3>
            <div className="grid grid-cols-1 gap-1">
              {Array.from(
                { length: NUMBER_RANGES[letter][1] - NUMBER_RANGES[letter][0] + 1 },
                (_, i) => NUMBER_RANGES[letter][0] + i
              ).map((number) => (
                <button
                  key={`${letter}-${number}`}
                  onClick={() => callNumber(letter, number)}
                  className="px-3 py-2 bg-blue-100 hover:bg-blue-200 rounded text-center"
                >
                  {letter}-{number.toString().padStart(2, '0')}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="controls flex flex-wrap gap-4 justify-center">
        <button
          onClick={() => playEffect('bingo')}
          className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600"
        >
          Bingo!
        </button>
        <button
          onClick={() => playEffect('win')}
          className="px-4 py-2 bg-yellow-500 text-white rounded hover:bg-yellow-600"
        >
          Win Sound
        </button>
        <button
          onClick={() => playEffect('shuffle')}
          className="px-4 py-2 bg-purple-500 text-white rounded hover:bg-purple-600"
        >
          Shuffle
        </button>
        <button
          onClick={toggleGender}
          className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600"
        >
          Next Voice ({config.gender})
        </button>
        <div className="flex items-center gap-2">
          <span>Volume:</span>
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={config.volume}
            onChange={(e) => setVolume(parseFloat(e.target.value))}
            className="w-24"
          />
        </div>
      </div>
    </div>
  );
};