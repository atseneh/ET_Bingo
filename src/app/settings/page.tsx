// app/settings/page.tsx
"use client";

import React, { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import { Grid3x3 } from "lucide-react";
import { useSounds } from "@/hooks/useSounds";
import { useSettings } from "@/hooks/useSettings";
import PatternPreview from "@/components/PatternPreview";
import { VOICE_OPTIONS, getVoiceDisplayName } from "@/lib/sounds/constants";
import type { Gender } from "@/lib/sounds/types";

export default function SettingsPage() {
  const { settings, isLoading, updateSettings, isAuthenticated } = useSettings();
  const { setGender, setSpeed: applySpeed } = useSounds();

  // Local form state - initialize with undefined to prevent showing defaults
  const [speed, setSpeed] = useState<string | undefined>(undefined);
  const [voice, setVoice] = useState<Gender | undefined>(undefined);
  const [hoverPattern, setHoverPattern] = useState<string | null>(null);
  const [anyHorizontal, setAnyHorizontal] = useState<boolean | undefined>(undefined);
  const [anyVertical, setAnyVertical] = useState<boolean | undefined>(undefined);
  const [anyDiagonal, setAnyDiagonal] = useState<boolean | undefined>(undefined);
  const [fourCorners, setFourCorners] = useState<boolean | undefined>(undefined);
  const [fourMiddle, setFourMiddle] = useState<boolean | undefined>(undefined);
  const [isSaving, setIsSaving] = useState(false);

  // Initialize form state from settings
  useEffect(() => {
    if (settings) {
      setSpeed(settings.soundSpeed.toString());
      // Handle backward compatibility for existing 'male'/'female' values
      const voiceType = settings.voiceType as Gender;
      setVoice(voiceType);
      setAnyHorizontal(settings.checkRows);
      setAnyVertical(settings.checkColumns);
      setAnyDiagonal(settings.checkDiagonals);
      setFourCorners(settings.checkCorners);
      setFourMiddle(settings.checkMiddle);
    }
  }, [settings]);

  // Don't render the form until we have the settings loaded
  if (isLoading || speed === undefined || voice === undefined || 
      anyHorizontal === undefined || anyVertical === undefined || 
      anyDiagonal === undefined || fourCorners === undefined || 
      fourMiddle === undefined) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <div className="flex items-center justify-center h-64">
          <div className="text-lg">Loading settings...</div>
        </div>
      </div>
    );
  }

  const saveSoundSettings = async () => {
    setIsSaving(true);
    try {
      if (!isAuthenticated) {
        // Fallback to localStorage for unauthenticated users
        localStorage.setItem("soundSpeed", speed);
        localStorage.setItem("soundVoice", voice);
        applySpeed(parseFloat(speed));
        setGender(voice);
        alert("✅ Sound settings updated (local storage)");
        return;
      }

      const success = await updateSettings({
        soundSpeed: parseFloat(speed),
        voiceType: voice as 'male' | 'female' | 'modern-formal-male' | 'modern-informal-male' | 'addis-amharic-male' | 'modern-amharic-male' | 'nexus-amharic-female' | 'nexus-amharic-male' | 'english',
      });

      if (success) {
        applySpeed(parseFloat(speed));
        setGender(voice);
        alert("✅ Sound settings updated and saved to backend");
      } else {
        alert("❌ Failed to update sound settings");
      }
    } finally {
      setIsSaving(false);
    }
  };

  const savePatternSettings = async () => {
    setIsSaving(true);
    try {
      if (!isAuthenticated) {
        // Fallback to localStorage for unauthenticated users
        localStorage.setItem("patternHorizontal", String(anyHorizontal));
        localStorage.setItem("patternVertical", String(anyVertical));
        localStorage.setItem("patternDiagonal", String(anyDiagonal));
        localStorage.setItem("patternFourCorners", String(fourCorners));
        localStorage.setItem("patternFourMiddle", String(fourMiddle));
        alert("✅ Pattern settings updated (local storage)");
        return;
      }

      const success = await updateSettings({
        checkRows: anyHorizontal,
        checkColumns: anyVertical,
        checkDiagonals: anyDiagonal,
        checkCorners: fourCorners,
        checkMiddle: fourMiddle,
      });

      if (success) {
        alert("✅ Pattern settings updated and saved to backend");
      } else {
        alert("❌ Failed to update pattern settings");
      }
    } finally {
      setIsSaving(false);
    }
  };

  // const saveAllSettings = async () => {
  //   setIsSaving(true);
  //   try {
  //     if (!isAuthenticated) {
  //       // Save all to localStorage
  //       localStorage.setItem("soundSpeed", speed);
  //       localStorage.setItem("soundVoice", voice);
  //       localStorage.setItem("patternHorizontal", String(anyHorizontal));
  //       localStorage.setItem("patternVertical", String(anyVertical));
  //       localStorage.setItem("patternDiagonal", String(anyDiagonal));
  //       localStorage.setItem("patternFourCorners", String(fourCorners));
  //       localStorage.setItem("patternFourMiddle", String(fourMiddle));
  //       applySpeed(parseFloat(speed));
  //       setGender(voice as never);
  //       alert("✅ All settings updated (local storage)");
  //       return;
  //     }

  //     const success = await updateSettings({
  //       soundSpeed: parseFloat(speed),
  //       voiceType: voice.toLowerCase() as 'male' | 'female',
  //       checkRows: anyHorizontal,
  //       checkColumns: anyVertical,
  //       checkDiagonals: anyDiagonal,
  //       checkCorners: fourCorners,
  //       checkMiddle: fourMiddle,
  //     });

  //     if (success) {
  //       applySpeed(parseFloat(speed));
  //       setGender(voice as never);
  //       alert("✅ All settings updated and saved to backend");
  //     } else {
  //       alert("❌ Failed to update settings");
  //     }
  //   } finally {
  //     setIsSaving(false);
  //   }
  // };

  return (
    <div className="min-h-screen">
      <Navbar />

      <div className="max-w-[1280px] p-6 grid md:flex gap-6">
        {/* SOUND SETTING */}
        <div className="bg-white shadow rounded w-full max-w-lg h-fit">
          <div className="px-4 py-3 border-b-2 border-blue-500 flex items-center font-semibold text-gray-800">
            <Grid3x3 size={16} className="mr-2" /> SOUND SETTING
          </div>
          <div className="p-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Speed
              </label>
              <input
                type="number"
                min="1"
                step="1"
                max='6'
                value={speed}
                onChange={(e) => setSpeed(e.target.value)}
                className="w-full rounded border-gray-300 border px-3 py-2 text-sm focus:ring-1 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Voice
              </label>
              <select
                value={voice}
                onChange={(e) => setVoice(e.target.value as Gender)}
                className="w-full rounded border-gray-300 border px-3 py-2 text-sm focus:ring-1 focus:ring-blue-500"
              >
                {VOICE_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
            <button
              onClick={saveSoundSettings}
              disabled={isSaving}
              className="mt-2 px-4 py-2 bg-[#3d8fd8] text-white rounded disabled:opacity-50"
            >
              {isSaving ? "Saving..." : "Update Sound Setting"}
            </button>
          </div>
        </div>

        {/* CHECKING PATTERN */}
        <div className="bg-white shadow rounded relative w-full">
          <div className="px-4 py-3 border-b-2 border-blue-500 flex items-center font-semibold text-gray-800">
            <Grid3x3 size={16} className="mr-2" /> CHECKING PATTERN
          </div>
          <div className="p-6 space-y-8">
            {([
              ["Any Horizontal", anyHorizontal, setAnyHorizontal, "horizontal"],
              ["Any Vertical", anyVertical, setAnyVertical, "vertical"],
              ["Any Diagonal", anyDiagonal, setAnyDiagonal, "diagonal"],
              ["4 Single Corner", fourCorners, setFourCorners, "corners"],
              ["4 Single Middle", fourMiddle, setFourMiddle, "middle"],
            ] as const).map(([label, val, setter, key]) => (
              <label
                key={key}
                className="flex items-center space-x-2 relative"
                onMouseEnter={() => setHoverPattern(key)}
                onMouseLeave={() => setHoverPattern(null)}
              >
                <input
                  type="checkbox"
                  checked={val}
                  onChange={(e) => setter(e.target.checked)}
                  className="h-4 w-4 rounded border-gray-300 text-blue-600"
                />
                <span>{label}</span>
                {hoverPattern === key && (
                  <PatternPreview pattern={key as never} />
                )}
              </label>
            ))}
            <button
              onClick={savePatternSettings}
              disabled={isSaving}
              className="mt-2 px-4 py-2 bg-[#3d8fd8] text-white rounded disabled:opacity-50"
            >
              {isSaving ? "Saving..." : "Update Pattern"}
            </button>
          </div>
        </div>

        {/* FIREWORK SETTING */}
        {/* Removed Firework section */}
      </div>

      {/* SAVE ALL BUTTON */}
      {/* <div className="max-w-[1280px] p-6">
        <button
          onClick={saveAllSettings}
          disabled={isSaving}
          className="w-full px-6 py-3 bg-green-600 text-white rounded-lg font-semibold disabled:opacity-50 hover:bg-green-700"
        >
          {isSaving ? "Saving All Settings..." : "Save All Settings"}
        </button>
        {isAuthenticated && (
          <p className="text-sm text-gray-600 mt-2 text-center">
            Settings will be saved to your account and synced across devices
          </p>
        )}
      </div> */}
    </div>
  );
}
