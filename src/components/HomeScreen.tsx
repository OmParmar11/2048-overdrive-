import { useEffect, useRef, useState } from 'react';
import {
  Check,
  Grid2x2,
  Grid3x3,
  HelpCircle,
  Palette,
  Pencil,
  Play,
  RotateCcw,
  Settings,
  Timer,
  Trophy,
  User,
} from 'lucide-react';
import type { GameMode, PlayerProfile } from '../game/types';
import { getTileStyle, type ThemeDefinition } from '../game/themes';
import { soundService } from '../services/soundService';
import { OverdriveLogo } from './OverdriveLogo';

interface HomeScreenProps {
  profile: PlayerProfile;
  theme: ThemeDefinition;
  onSelectMode: (mode: GameMode) => void;
  onUpdateNickname: (name: string) => void;
  onPlayNew: () => void;
  onContinue: () => void;
  onOpenThemes: () => void;
  onOpenHowToPlay: () => void;
  onOpenSettings: () => void;
}

const MODE_CARDS: Array<{
  id: GameMode;
  title: string;
  gridLabel: string;
  desc: string;
  icon: typeof Grid2x2;
}> = [
  {
    id: 'classic',
    title: 'Classic',
    gridLabel: '4×4',
    desc: 'Fever mode & power-ups',
    icon: Grid2x2,
  },
  {
    id: 'zen',
    title: 'Zen',
    gridLabel: '5×5',
    desc: 'Bigger grid, relaxed play',
    icon: Grid3x3,
  },
  {
    id: 'blitz',
    title: 'Blitz Mode',
    gridLabel: '4×4',
    desc: '60s rush · 64+ adds +3s',
    icon: Timer,
  },
];

export function HomeScreen({
  profile,
  theme,
  onSelectMode,
  onUpdateNickname,
  onPlayNew,
  onContinue,
  onOpenThemes,
  onOpenHowToPlay,
  onOpenSettings,
}: HomeScreenProps) {
  const [editingName, setEditingName] = useState(false);
  const [draftName, setDraftName] = useState(profile.nickname);
  const [bouncingTileIdx, setBouncingTileIdx] = useState<number | null>(null);
  const bounceTimerRef = useRef<number | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      if (bounceTimerRef.current !== null) {
        window.clearTimeout(bounceTimerRef.current);
      }
    };
  }, []);

  const triggerHeroTileTap = (idx: number, value: number, isWildcard?: boolean) => {
    if (isWildcard) {
      soundService.playWildcardMerge();
    } else {
      soundService.playMerge(value, 1);
    }
    setBouncingTileIdx(null);
    window.requestAnimationFrame(() => {
      setBouncingTileIdx(idx);
      if (bounceTimerRef.current !== null) {
        window.clearTimeout(bounceTimerRef.current);
      }
      bounceTimerRef.current = window.setTimeout(() => {
        setBouncingTileIdx(null);
      }, 340);
    });
  };

  useEffect(() => {
    setDraftName(profile.nickname);
  }, [profile.nickname]);

  useEffect(() => {
    if (editingName) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [editingName]);

  const commitName = () => {
    const cleaned = draftName.trim().slice(0, 16) || 'Player 1';
    onUpdateNickname(cleaned);
    setDraftName(cleaned);
    setEditingName(false);
    soundService.playButton();
  };

  const selectedMode = profile.selectedMode;
  const savedGame = profile.savedGames[selectedMode];
  const hasSavedGame = Boolean(
    savedGame &&
      !savedGame.isGameOver &&
      (savedGame.moveCount > 0 ||
        (savedGame.mode === 'blitz' && (savedGame.timeLeft ?? 60) < 60))
  );
  const currentBest = profile.highScores[selectedMode] || 0;
  const activeModeMeta = MODE_CARDS.find((m) => m.id === selectedMode) ?? MODE_CARDS[0];

  const showcaseTiles: Array<{ value: number; isWildcard?: boolean; tilt: string; delay: string }> = [
    { value: 8, tilt: '-rotate-3', delay: '0ms' },
    { value: 64, tilt: 'rotate-2', delay: '220ms' },
    { value: 256, tilt: '-rotate-2', delay: '440ms' },
    { value: 2048, tilt: 'rotate-2', delay: '660ms' },
    { value: 0, isWildcard: true, tilt: '-rotate-3', delay: '880ms' },
  ];

  return (
    <div
      className="relative z-10 flex h-full min-h-0 w-full flex-col justify-between overflow-hidden"
      style={{
        paddingTop: 'calc(env(safe-area-inset-top, 0px) + 12px)',
        paddingBottom: 'max(44px, calc(env(safe-area-inset-bottom, 0px) + 32px))',
        paddingLeft: 'calc(env(safe-area-inset-left, 0px) + 16px)',
        paddingRight: 'calc(env(safe-area-inset-right, 0px) + 16px)',
      }}
    >
      {/* Top Bar: Editable Player Nickname pill + Settings icon */}
      <div className="flex shrink-0 items-center justify-between gap-2.5">
        {editingName ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              commitName();
            }}
            className="flex h-10 items-center gap-1.5 rounded-full border pl-3 pr-1"
            style={{
              backgroundColor: theme.panelSelectedBg,
              borderColor: theme.accentHex,
            }}
          >
            <User className="h-4 w-4 shrink-0" style={{ color: theme.textSecondary }} />
            <input
              ref={inputRef}
              type="text"
              value={draftName}
              maxLength={16}
              onChange={(e) => setDraftName(e.target.value)}
              onBlur={commitName}
              aria-label="Player nickname"
              className="w-28 bg-transparent text-sm font-bold outline-none"
              style={{ color: theme.textPrimary }}
            />
            <button
              type="submit"
              className="flex h-8 w-8 items-center justify-center rounded-full transition-transform active:scale-95"
              style={{
                backgroundColor: theme.accentHex,
                color: theme.accentTextOnFill,
              }}
              aria-label="Save nickname"
            >
              <Check className="h-4 w-4" />
            </button>
          </form>
        ) : (
          <button
            type="button"
            onClick={() => {
              soundService.playButton();
              setEditingName(true);
            }}
            className="group flex h-10 max-w-[210px] items-center gap-2 rounded-full border px-3 text-left transition-all active:scale-[0.98]"
            style={{
              backgroundColor: theme.panelBg,
              borderColor: theme.panelBorder,
            }}
            aria-label="Edit player nickname"
          >
            <span
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full"
              style={{
                backgroundColor: theme.accentHex,
                color: theme.accentTextOnFill,
              }}
            >
              <User className="h-3.5 w-3.5" />
            </span>
            <span
              className="truncate text-sm font-bold"
              style={{ color: theme.textPrimary }}
            >
              {profile.nickname}
            </span>
            <Pencil
              className="h-3.5 w-3.5 shrink-0 transition-opacity group-hover:opacity-100"
              style={{ color: theme.textSecondary, opacity: 0.75 }}
            />
          </button>
        )}

        <button
          type="button"
          onClick={() => {
            soundService.playButton();
            onOpenSettings();
          }}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-transform active:scale-95"
          style={{
            backgroundColor: theme.panelBg,
            borderColor: theme.panelBorder,
            color: theme.textPrimary,
          }}
          aria-label="Open settings"
        >
          <Settings className="h-5 w-5" />
        </button>
      </div>

      {/* Upper Tactile Hero Showcase Card: Live Themed Keycap Strip + 2048 FEVER Lockup + Best Score */}
      <div
        className="mt-3 flex shrink-0 flex-col items-center rounded-[26px] border px-4 pt-3.5 pb-3"
        style={{
          backgroundColor: theme.panelBg,
          borderColor: theme.panelBorder,
          boxShadow: theme.isDark
            ? 'inset 0 1px 0 rgba(255,255,255,0.06), 0 8px 22px rgba(0,0,0,0.24)'
            : 'inset 0 1px 0 rgba(255,255,255,0.55), 0 6px 18px rgba(34,34,34,0.05)',
        }}
      >
        {/* Recessed Mini Tactile Tile Tray (live-synced to active theme!) */}
        <div
          className="mb-2.5 flex w-full items-center justify-center gap-2 rounded-2xl border px-3 py-2"
          style={{
            backgroundColor: theme.boardBg,
            borderColor: theme.boardBorder,
            boxShadow: theme.cellShadow,
          }}
        >
          {showcaseTiles.map((item, idx) => {
            const spec = getTileStyle(theme, item.value);
            const isBouncing = bouncingTileIdx === idx;
            return (
              <div
                key={idx}
                className="animate-hero-float"
                style={{ animationDelay: item.delay }}
              >
                <div className={item.tilt}>
                  <button
                    type="button"
                    onClick={() => triggerHeroTileTap(idx, item.value, item.isWildcard)}
                    aria-label={item.isWildcard ? 'Wildcard tile' : `Tile ${item.value}`}
                    className={`font-display flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border font-extrabold tabular-nums transition-colors duration-200 ${
                      isBouncing ? 'animate-hero-bounce' : ''
                    }`}
                    style={
                      item.isWildcard
                        ? {
                            backgroundImage: `linear-gradient(135deg, ${theme.accentSecondaryHex}, ${theme.accentHex}, #F4C430, #4A9B74, ${theme.accentSecondaryHex})`,
                            backgroundSize: '220% 220%',
                            borderColor: '#FFFFFF',
                            color: '#FFFFFF',
                            fontSize: '18px',
                            boxShadow: `0 3px 0 ${theme.primaryBtnBevel}, 0 5px 10px rgba(0,0,0,0.18), inset 0 1px 0 rgba(255,255,255,0.45)`,
                          }
                        : {
                            backgroundColor: spec.bg,
                            borderColor: spec.border,
                            color: spec.text,
                            fontSize:
                              item.value >= 1000
                                ? '11px'
                                : item.value >= 100
                                  ? '13px'
                                  : '15px',
                            boxShadow: `0 3px 0 ${spec.bevelColor}, 0 4px 8px rgba(0,0,0,${
                              theme.isDark ? '0.28' : '0.1'
                            }), inset 0 1px 0 rgba(255,255,255,0.28)`,
                          }
                    }
                  >
                    {item.isWildcard ? '★' : item.value}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <OverdriveLogo theme={theme} />

        {/* Selected Mode High Score Readout */}
        <div
          className="mt-2 flex items-center gap-2 rounded-xl border px-3.5 py-1.5"
          style={{
            backgroundColor: theme.scoreCardBg,
            borderColor: theme.scoreCardBorder,
          }}
        >
          <Trophy className="h-3.5 w-3.5 shrink-0" style={{ color: theme.accentHex }} />
          <span className="text-xs font-semibold" style={{ color: theme.textSecondary }}>
            {activeModeMeta.title} Best
          </span>
          <span style={{ color: theme.textSecondary }} aria-hidden="true">
            ·
          </span>
          <span
            className="font-display text-sm font-extrabold tabular-nums"
            style={{ color: theme.textPrimary }}
          >
            {currentBest.toLocaleString()}
          </span>
        </div>
      </div>

      {/* Middle Section: Mode Selector Cards */}
      <div className="my-auto w-full space-y-2 py-2">
          {MODE_CARDS.map((card) => {
            const Icon = card.icon;
            const isSelected = selectedMode === card.id;
            const modeBest = profile.highScores[card.id] || 0;
            const modeSaved = profile.savedGames[card.id];
            const hasInProgress = Boolean(
              modeSaved &&
                !modeSaved.isGameOver &&
                (modeSaved.moveCount > 0 ||
                  (modeSaved.mode === 'blitz' && (modeSaved.timeLeft ?? 60) < 60))
            );

            return (
              <button
                key={card.id}
                type="button"
                onClick={() => {
                  soundService.playButton();
                  onSelectMode(card.id);
                }}
                className="relative flex w-full items-center gap-3 rounded-2xl border px-3 py-2.5 text-left transition-all duration-150 active:scale-[0.985]"
                style={{
                  backgroundColor: isSelected ? theme.panelSelectedBg : theme.panelBg,
                  borderColor: isSelected ? theme.accentHex : theme.panelBorder,
                  boxShadow: isSelected
                    ? `0 3px 0 ${theme.accentHex}33`
                    : '0 1px 0 rgba(0,0,0,0.03)',
                }}
              >
                <div
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors"
                  style={{
                    backgroundColor: isSelected
                      ? theme.accentHex
                      : theme.scoreCardBg,
                    color: isSelected ? theme.accentTextOnFill : theme.textPrimary,
                  }}
                >
                  <Icon className="h-5 w-5" />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <span
                        className="font-display text-[15px] font-extrabold"
                        style={{ color: theme.textPrimary }}
                      >
                        {card.title}
                      </span>
                      <span
                        className="text-xs font-semibold"
                        style={{ color: theme.textSecondary }}
                      >
                        {card.gridLabel}
                      </span>
                    </div>
                    <span
                      className="font-display text-xs font-bold tabular-nums"
                      style={{ color: isSelected ? theme.accentHex : theme.textSecondary }}
                    >
                      {hasInProgress
                        ? `Saved · ${modeSaved!.score.toLocaleString()}`
                        : modeBest > 0
                          ? `Best ${modeBest.toLocaleString()}`
                          : 'Ready'}
                    </span>
                  </div>
                  <p
                    className="mt-0.5 text-xs whitespace-nowrap"
                    style={{ color: theme.textSecondary }}
                  >
                    {card.desc}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

      {/* Bottom Action Cluster positioned comfortably in the lower thumb zone */}
      <div className="w-full shrink-0 space-y-2 pt-1">
        {hasSavedGame ? (
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                soundService.playButton();
                onContinue();
              }}
              className="font-display flex min-h-[50px] flex-1 items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-base font-extrabold tracking-wide transition-all duration-100 active:translate-y-[2px]"
              style={{
                backgroundColor: theme.primaryBtnBg,
                color: theme.primaryBtnText,
                boxShadow: `0 4px 0 ${theme.primaryBtnBevel}`,
              }}
            >
              <Play className="h-4 w-4 fill-current" />
              <span className="whitespace-nowrap">
                CONTINUE ({savedGame!.score.toLocaleString()})
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundService.playButton();
                onPlayNew();
              }}
              className="flex min-h-[50px] items-center justify-center gap-1.5 rounded-2xl border px-3.5 text-xs font-bold transition-all active:translate-y-[1px]"
              style={{
                backgroundColor: theme.panelBg,
                borderColor: theme.panelBorder,
                color: theme.textPrimary,
              }}
              aria-label="Start new game"
              title="Start fresh game"
            >
              <RotateCcw className="h-4 w-4" />
              <span className="whitespace-nowrap">New</span>
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => {
              soundService.playButton();
              onPlayNew();
            }}
            className="font-display flex min-h-[50px] w-full items-center justify-center gap-2 rounded-2xl px-6 py-3 text-base font-black tracking-wider transition-all duration-100 active:translate-y-[2px]"
            style={{
              backgroundColor: theme.primaryBtnBg,
              color: theme.primaryBtnText,
              boxShadow: `0 4px 0 ${theme.primaryBtnBevel}`,
            }}
          >
            <Play className="h-5 w-5 fill-current" />
            <span>PLAY</span>
          </button>
        )}

        {/* Secondary Buttons: Themes & How to Play */}
        <div className="grid grid-cols-2 gap-2 pt-0.5">
          <button
            type="button"
            onClick={() => {
              soundService.playButton();
              onOpenThemes();
            }}
            className="flex min-h-[44px] items-center justify-center gap-2 rounded-2xl border px-3 py-2 text-sm font-bold transition-all active:scale-[0.98]"
            style={{
              backgroundColor: theme.panelBg,
              borderColor: theme.panelBorder,
              color: theme.textPrimary,
            }}
          >
            <Palette className="h-4 w-4 shrink-0" style={{ color: theme.accentHex }} />
            <span className="whitespace-nowrap">Themes</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundService.playButton();
              onOpenHowToPlay();
            }}
            className="flex min-h-[44px] items-center justify-center gap-2 rounded-2xl border px-3 py-2 text-sm font-bold transition-all active:scale-[0.98]"
            style={{
              backgroundColor: theme.panelBg,
              borderColor: theme.panelBorder,
              color: theme.textPrimary,
            }}
          >
            <HelpCircle
              className="h-4 w-4 shrink-0"
              style={{ color: theme.accentSecondaryHex }}
            />
            <span className="whitespace-nowrap">How to Play</span>
          </button>
        </div>
      </div>
    </div>
  );
}
