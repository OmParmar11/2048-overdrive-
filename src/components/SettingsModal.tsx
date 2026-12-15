import { useState } from 'react';
import { Smartphone, Trash2, Volume2, VolumeX, X } from 'lucide-react';
import type { SettingsState } from '../game/types';
import type { ThemeDefinition } from '../game/themes';
import { soundService } from '../services/soundService';

interface SettingsModalProps {
  settings: SettingsState;
  theme: ThemeDefinition;
  onToggleSound: () => void;
  onToggleHaptics: () => void;
  onResetData: () => void;
  onClose: () => void;
}

export function SettingsModal({
  settings,
  theme,
  onToggleSound,
  onToggleHaptics,
  onResetData,
  onClose,
}: SettingsModalProps) {
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <div
      className="absolute inset-0 z-40 flex items-center justify-center bg-black/55 px-4 backdrop-blur-sm"
      style={{
        paddingTop: 'calc(env(safe-area-inset-top, 0px) + 12px)',
        paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 12px)',
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Settings"
      onClick={onClose}
    >
      <div
        className="flex max-h-full w-full max-w-[380px] flex-col overflow-hidden rounded-3xl border shadow-2xl"
        style={{
          backgroundColor: theme.modalBg,
          borderColor: theme.modalBorder,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="flex items-center justify-between border-b px-5 py-4"
          style={{ borderColor: theme.modalBorder }}
        >
          <h2
            className="font-display text-lg font-extrabold"
            style={{ color: theme.textPrimary }}
          >
            Settings
          </h2>
          <button
            type="button"
            onClick={() => {
              soundService.playButton();
              onClose();
            }}
            className="flex h-10 w-10 items-center justify-center rounded-xl border transition-transform active:scale-95"
            style={{
              backgroundColor: theme.modalSubBg,
              borderColor: theme.modalBorder,
              color: theme.textPrimary,
            }}
            aria-label="Close settings"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-3 p-4">
          {/* Sound Effects Toggle */}
          <button
            type="button"
            onClick={onToggleSound}
            className="flex min-h-[60px] w-full items-center justify-between rounded-2xl border px-4 py-3 text-left transition-colors"
            style={{
              backgroundColor: theme.modalSubBg,
              borderColor: theme.modalBorder,
            }}
          >
            <div className="flex items-center gap-3">
              <div
                className="flex h-10 w-10 items-center justify-center rounded-xl"
                style={{
                  backgroundColor: theme.canvasBg,
                  color: settings.soundEnabled ? theme.accentHex : theme.textSecondary,
                }}
              >
                {settings.soundEnabled ? (
                  <Volume2 className="h-5 w-5" />
                ) : (
                  <VolumeX className="h-5 w-5" />
                )}
              </div>
              <div>
                <div
                  className="text-sm font-bold"
                  style={{ color: theme.textPrimary }}
                >
                  Sound Effects
                </div>
                <div className="text-xs" style={{ color: theme.textSecondary }}>
                  {settings.soundEnabled ? 'Synthesized arcade SFX on' : 'Muted'}
                </div>
              </div>
            </div>

            <div
              className="relative h-7 w-12 rounded-full transition-colors"
              style={{
                backgroundColor: settings.soundEnabled
                  ? theme.accentHex
                  : theme.feverTrackBg,
              }}
            >
              <span
                className={`absolute top-1 left-1 h-5 w-5 rounded-full bg-white shadow transition-transform duration-150 ${
                  settings.soundEnabled ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </div>
          </button>

          {/* Vibration / Haptics Toggle */}
          <button
            type="button"
            onClick={onToggleHaptics}
            className="flex min-h-[60px] w-full items-center justify-between rounded-2xl border px-4 py-3 text-left transition-colors"
            style={{
              backgroundColor: theme.modalSubBg,
              borderColor: theme.modalBorder,
            }}
          >
            <div className="flex items-center gap-3">
              <div
                className="flex h-10 w-10 items-center justify-center rounded-xl"
                style={{
                  backgroundColor: theme.canvasBg,
                  color: settings.hapticsEnabled ? theme.accentHex : theme.textSecondary,
                }}
              >
                <Smartphone className="h-5 w-5" />
              </div>
              <div>
                <div
                  className="text-sm font-bold"
                  style={{ color: theme.textPrimary }}
                >
                  Vibration & Haptics
                </div>
                <div className="text-xs" style={{ color: theme.textSecondary }}>
                  {settings.hapticsEnabled ? 'Tactile pulse on merges' : 'Disabled'}
                </div>
              </div>
            </div>

            <div
              className="relative h-7 w-12 rounded-full transition-colors"
              style={{
                backgroundColor: settings.hapticsEnabled
                  ? theme.accentHex
                  : theme.feverTrackBg,
              }}
            >
              <span
                className={`absolute top-1 left-1 h-5 w-5 rounded-full bg-white shadow transition-transform duration-150 ${
                  settings.hapticsEnabled ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </div>
          </button>

          {/* Reset All Data */}
          <div className="pt-2">
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => {
                  soundService.playButton();
                  setConfirmReset(true);
                }}
                className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl border border-[#C43828]/35 bg-[#C43828]/10 px-4 py-3 text-sm font-bold text-[#C43828] transition-colors hover:bg-[#C43828]/15"
              >
                <Trash2 className="h-4 w-4" />
                <span>Reset All Data</span>
              </button>
            ) : (
              <div className="space-y-2.5 rounded-2xl border border-[#C43828]/45 bg-[#C43828]/10 p-3 text-center">
                <p className="text-xs font-semibold" style={{ color: theme.textPrimary }}>
                  Clear all high scores, saved games, nickname, and unlocked themes?
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      soundService.playButton();
                      setConfirmReset(false);
                    }}
                    className="min-h-[40px] rounded-xl border text-xs font-bold"
                    style={{
                      backgroundColor: theme.modalBg,
                      borderColor: theme.modalBorder,
                      color: theme.textPrimary,
                    }}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundService.playShatter();
                      onResetData();
                      setConfirmReset(false);
                      onClose();
                    }}
                    className="min-h-[40px] rounded-xl bg-[#C43828] text-xs font-bold text-white"
                  >
                    Confirm Reset
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
