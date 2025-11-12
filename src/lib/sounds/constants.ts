// src/lib/sounds/constants.ts
import { Gender, SoundConfig } from './types';

export const BINGO_LETTERS = ['B', 'I', 'N', 'G', 'O'] as const;
export type BingoLetter = typeof BINGO_LETTERS[number];

export const NUMBER_RANGES: Record<BingoLetter, [number, number]> = {
  B: [1, 15],
  I: [16, 30],
  N: [31, 45],
  G: [46, 60],
  O: [61, 75]
};

export const EFFECT_SOUNDS: SoundConfig[] = [
  { name: 'alarm', file: 'alarm.mp3', category: 'effect' },
  { name: 'paused', file: 'paused.mp3', category: 'effect' },
  { name: 'shuffle', file: 'shuffle.mp3', category: 'effect' },
  { name: 'win', file: 'win.mp3', category: 'effect' },
];

export const getAllNumberSounds = (): SoundConfig[] => {
  const sounds: SoundConfig[] = [];
  
  for (const [letter, range] of Object.entries(NUMBER_RANGES)) {
    const [start, end] = range as [number, number];
    for (let i = start; i <= end; i++) {
      sounds.push({
        name: `${letter}-${i}`,
        file: `${letter}-${i}.mp3`,
        category: 'number',
        displayName: `${letter}-${i.toString().padStart(2, '0')}`
      });
    }
  }
  
  return sounds;
};

export const ALL_SOUNDS: SoundConfig[] = [
  ...EFFECT_SOUNDS,
  ...getAllNumberSounds()
];

export const getSoundPath = (gender: Gender, soundFile: string) => {
  return `/audio/${gender}/${soundFile}`;
};

// Voice options with display names for UI
export const VOICE_OPTIONS = [
  { value: 'male', label: 'Black Male' },
  { value: 'female', label: 'Female' },
  { value: 'modern-formal-male', label: 'Modern Formal Male' },
  { value: 'modern-informal-male', label: 'Modern Informal Male' },
  { value: 'addis-amharic-male', label: 'Addis Amharic Male' },
  { value: 'modern-amharic-male', label: 'Modern Amharic Male' },
  { value: 'nexus-amharic-female', label: 'Nexus Amharic Female' },
  { value: 'nexus-amharic-male', label: 'Nexus Amharic Male' },
  { value: 'english', label: 'English' },
] as const;

// Helper function to get display name for a voice type
export const getVoiceDisplayName = (voiceType: Gender): string => {
  const option = VOICE_OPTIONS.find(opt => opt.value === voiceType);
  return option?.label || voiceType;
};

export const CODE_MAP: { index: number; value: string }[] = [
  { index: 1, value: "K" },
  { index: 2, value: "C" },
  { index: 3, value: "Y" },
  { index: 4, value: "W" },
  { index: 5, value: "X" },
  { index: 6, value: "I" },
  { index: 7, value: "M" },
  { index: 8, value: "Z" },
  { index: 9, value: "E" },
  { index: 10, value: "KR" },
  { index: 11, value: "KK" },
  { index: 12, value: "KC" },
  { index: 13, value: "KY" },
  { index: 14, value: "KW" },
  { index: 15, value: "KX" },
  { index: 16, value: "KI" },
  { index: 17, value: "KM" },
  { index: 18, value: "KZ" },
  { index: 19, value: "KE" },
  { index: 20, value: "CR" },
  { index: 21, value: "CK" },
  { index: 22, value: "CC" },
  { index: 23, value: "CY" },
  { index: 24, value: "CW" },
  { index: 25, value: "CX" },
  { index: 26, value: "CI" },
  { index: 27, value: "CM" },
  { index: 28, value: "CZ" },
  { index: 29, value: "CE" },
  { index: 30, value: "YR" },
  { index: 31, value: "YK" },
  { index: 32, value: "YC" },
  { index: 33, value: "YY" },
  { index: 34, value: "YW" },
  { index: 35, value: "YX" },
  { index: 36, value: "YI" },
  { index: 37, value: "YM" },
  { index: 38, value: "YZ" },
  { index: 39, value: "YE" },
  { index: 40, value: "WR" },
  { index: 41, value: "WK" },
  { index: 42, value: "WC" },
  { index: 43, value: "WY" },
  { index: 44, value: "WW" },
  { index: 45, value: "WX" },
  { index: 46, value: "WI" },
  { index: 47, value: "WM" },
  { index: 48, value: "WZ" },
  { index: 49, value: "WE" },
  { index: 50, value: "XR" },
  { index: 51, value: "XK" },
  { index: 52, value: "XC" },
  { index: 53, value: "XY" },
  { index: 54, value: "XW" },
  { index: 55, value: "XX" },
  { index: 56, value: "XI" },
  { index: 57, value: "XM" },
  { index: 58, value: "XZ" },
  { index: 59, value: "XE" },
  { index: 60, value: "IR" },
  { index: 61, value: "IK" },
  { index: 62, value: "IC" },
  { index: 63, value: "IY" },
  { index: 64, value: "IW" },
  { index: 65, value: "IX" },
  { index: 66, value: "II" },
  { index: 67, value: "IM" },
  { index: 68, value: "IZ" },
  { index: 69, value: "IE" },
  { index: 70, value: "MR" },
  { index: 71, value: "MK" },
  { index: 72, value: "MC" },
  { index: 73, value: "MY" },
  { index: 74, value: "MW" },
  { index: 75, value: "MX" },
  { index: 76, value: "MI" },
  { index: 77, value: "MM" },
  { index: 78, value: "MZ" },
  { index: 79, value: "ME" },
  { index: 80, value: "ZR" },
  { index: 81, value: "ZK" },
  { index: 82, value: "ZC" },
  { index: 83, value: "ZY" },
  { index: 84, value: "ZW" },
  { index: 85, value: "ZX" },
  { index: 86, value: "ZI" },
  { index: 87, value: "ZM" },
  { index: 88, value: "ZZ" },
  { index: 89, value: "ZE" },
  { index: 90, value: "ER" },
  { index: 91, value: "EK" },
  { index: 92, value: "EC" },
  { index: 93, value: "EY" },
  { index: 94, value: "EW" },
  { index: 95, value: "EX" },
  { index: 96, value: "EI" },
  { index: 97, value: "EM" },
  { index: 98, value: "EZ" },
  { index: 99, value: "EE" },
  { index: 100, value: "KRR" },
  { index: 101, value: "KRK" },
  { index: 102, value: "KRC" },
  { index: 103, value: "KRY" },
  { index: 104, value: "KRW" },
  { index: 105, value: "KRX" },
  { index: 106, value: "KRI" },
  { index: 107, value: "KRM" },
  { index: 108, value: "KRZ" },
  { index: 109, value: "KRE" },
  { index: 110, value: "KKR" },
  { index: 111, value: "KKK" },
  { index: 112, value: "KKC" },
  { index: 113, value: "KKY" },
  { index: 114, value: "KKW" },
  { index: 115, value: "KKX" },
  { index: 116, value: "KKI" },
  { index: 117, value: "KKM" },
  { index: 118, value: "KKZ" },
  { index: 119, value: "KKE" },
  { index: 120, value: "KCR" },
  { index: 121, value: "KCK" },
  { index: 122, value: "KCC" },
  { index: 123, value: "KCY" },
  { index: 124, value: "KCW" },
  { index: 125, value: "KCX" },
  { index: 126, value: "KCI" },
  { index: 127, value: "KCM" },
  { index: 128, value: "KCZ" },
  { index: 129, value: "KCE" },
  { index: 130, value: "KYR" },
  { index: 131, value: "KYK" },
  { index: 132, value: "KYC" },
  { index: 133, value: "KYY" },
  { index: 134, value: "KYW" },
  { index: 135, value: "KYX" },
  { index: 136, value: "KYI" },
  { index: 137, value: "KYM" },
  { index: 138, value: "KYZ" },
  { index: 139, value: "KYE" },
  { index: 140, value: "KWR" },
  { index: 141, value: "KWK" },
  { index: 142, value: "KWC" },
  { index: 143, value: "KWY" },
  { index: 144, value: "KWW" },
  { index: 145, value: "KWX" },
  { index: 146, value: "KWI" },
  { index: 147, value: "KWM" },
  { index: 148, value: "KWZ" },
  { index: 149, value: "KWE" },
  { index: 150, value: "KXR" },
];