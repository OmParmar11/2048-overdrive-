import {
  Check,
  Coffee,
  Crown,
  Flower2,
  Gem,
  Lock,
  Play,
  Sparkles,
  Sun,
  X,
  Zap,
} from 'lucide-react';
import { THEME_LIST, type ThemeDefinition } from '../game/themes';
import type { PlayerProfile, ThemeId } from '../game/types';
import { soundService } from '../services/soundService';

interface ThemesModalProps {
  profile: PlayerProfile;
  activeTheme: ThemeDefinition;
  onSelectTheme: (id: ThemeId) => void;
  onWatchAdForTheme: (id: ThemeId) => void;
  onClose: () => void;
}

const THEME_ICONS: Record<ThemeId, typeof Sun> = {
  tactile_light: Sun,
  cozy_espresso: Coffee,
  cyber_neon: Zap,
  midnight_gold: Crown,
  emerald_glass: Gem,
  sakura_sunset: Flower2,
};

export function ThemesModal({
  profile,
  activeTheme,
  onSelectTheme,
  onWatchAdForTheme,
  onClose,
}: ThemesModalProps) {
  return (
    <div
      className="absolute inset-0 z-40 flex items-center justify-center bg-black/55 px-4 backdrop-blur-sm"
      style={{
        paddingTop: 'calc(env(safe-area-inset-top, 0px) + 12px)',
        paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 12px)',
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Visual Themes"
      onClick={onClose}
    >
      <div
        className="flex max-h-full w-full max-w-[400px] flex-col overflow-hidden rounded-3xl border shadow-2xl"
        style={{
          backgroundColor: activeTheme.modalBg,
          borderColor: activeTheme.modalBorder,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="flex items-center justify-between border-b px-5 py-4"
          style={{ borderColor: activeTheme.modalBorder }}
        >
          <div>
            <h2
              className="font-display text-lg font-extrabold"
              style={{ color: activeTheme.textPrimary }}
            >
              Themes
            </h2>
            <p className="text-xs" style={{ color: activeTheme.textSecondary }}>
              Switch materials and tile palettes instantly
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              soundService.playButton();
              onClose();
            }}
            className="flex h-10 w-10 items-center justify-center rounded-xl border transition-transform active:scale-95"
            style={{
              backgroundColor: activeTheme.modalSubBg,
              borderColor: activeTheme.modalBorder,
              color: activeTheme.textPrimary,
            }}
            aria-label="Close themes"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-3 overflow-y-auto p-4">
          {THEME_LIST.map((item) => {
            const isUnlocked = profile.unlockedThemes.includes(item.id);
            const isActive = profile.activeTheme === item.id;
            const watched =
              item.id === 'cozy_espresso'
                ? profile.adsWatchedForEspresso
                : (profile.themeAdProgress[item.id] ?? 0);
            const ThemeIcon = THEME_ICONS[item.id] ?? Sun;

            return (
              <div
                key={item.id}
                className="relative overflow-hidden rounded-2xl border p-3.5 transition-all"
                style={{
                  backgroundColor: item.canvasBg,
                  borderColor: isActive ? activeTheme.accentHex : item.panelBorder,
                  boxShadow: isActive ? `0 0 0 2px ${activeTheme.accentHex}44` : 'none',
                }}
              >
                {/* Optional generated backdrop thumbnail for atmospheric dark themes */}
                {item.bgImage && (
                  <>
                    <img
                      src={item.bgImage}
                      alt=""
                      referrerPolicy="no-referrer"
                      className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-40"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/70 via-black/45 to-black/35" />
                  </>
                )}

                <div className="relative z-10 flex items-center justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg"
                        style={{
                          backgroundColor: item.panelBg,
                          color: item.accentHex,
                        }}
                      >
                        <ThemeIcon className="h-4 w-4" />
                      </span>
                      <h3
                        className="font-display truncate text-sm font-extrabold"
                        style={{ color: item.textPrimary }}
                      >
                        {item.name}
                      </h3>
                      {!isUnlocked && (
                        <Lock
                          className="h-3.5 w-3.5 shrink-0"
                          style={{ color: item.accentHex }}
                        />
                      )}
                    </div>

                    <p
                      className="mt-1 text-xs leading-snug"
                      style={{ color: item.textSecondary }}
                    >
                      {item.tagline}
                    </p>

                    {/* Tactile tile palette swatches */}
                    <div className="mt-2.5 flex items-center gap-1.5">
                      {item.previewSwatches.map((hex, i) => (
                        <span
                          key={i}
                          className="h-5 w-7 rounded-md border shadow-xs"
                          style={{
                            backgroundColor: hex,
                            borderColor: item.panelBorder,
                          }}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="shrink-0">
                    {isUnlocked ? (
                      <button
                        type="button"
                        onClick={() => {
                          soundService.playButton();
                          onSelectTheme(item.id);
                        }}
                        className="flex min-h-[42px] items-center gap-1.5 rounded-xl px-3.5 text-xs font-extrabold whitespace-nowrap transition-transform active:scale-95"
                        style={
                          isActive
                            ? {
                                backgroundColor: item.accentHex,
                                color: item.accentTextOnFill,
                              }
                            : {
                                backgroundColor: item.panelBg,
                                color: item.textPrimary,
                                border: `1px solid ${item.panelBorder}`,
                              }
                        }
                      >
                        {isActive ? (
                          <>
                            <Check className="h-3.5 w-3.5" />
                            <span>Active</span>
                          </>
                        ) : (
                          <span>Equip</span>
                        )}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          soundService.playButton();
                          onWatchAdForTheme(item.id);
                        }}
                        className="flex min-h-[44px] flex-col items-center justify-center rounded-xl px-3 py-1.5 transition-transform active:scale-95"
                        style={{
                          backgroundColor: item.accentHex,
                          color: item.accentTextOnFill,
                          boxShadow: `0 3px 0 ${item.primaryBtnBevel}`,
                        }}
                      >
                        <span className="flex items-center gap-1 text-xs font-extrabold whitespace-nowrap">
                          <Play className="h-3 w-3 fill-current" />
                          <span>Unlock with Ad</span>
                        </span>
                        <span className="text-[10px] font-bold tabular-nums opacity-90">
                          {watched}/{item.adsRequired} Watched
                        </span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div
          className="flex items-center justify-center gap-1.5 border-t px-4 py-3 text-[11px] font-medium"
          style={{
            borderColor: activeTheme.modalBorder,
            color: activeTheme.textSecondary,
          }}
        >
          <Sparkles className="h-3.5 w-3.5" style={{ color: activeTheme.accentHex }} />
          <span>Unlocked themes stay saved permanently on your device</span>
        </div>
      </div>
    </div>
  );
}
