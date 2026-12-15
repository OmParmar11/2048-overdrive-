import { useEffect, useState } from 'react';
import {
  ArrowLeftRight,
  Flame,
  Hammer,
  Home,
  Play,
  RotateCcw,
  Timer,
  Undo2,
  WifiOff,
  X,
} from 'lucide-react';
import { FEVER_THRESHOLD } from '../game/engine';
import type {
  Direction,
  FloatingText,
  GameState,
  Particle,
  PowerUpType,
  Tile,
} from '../game/types';
import type { ThemeDefinition } from '../game/themes';
import { soundService } from '../services/soundService';
import { GameBoard } from './GameBoard';

interface GameScreenProps {
  game: GameState;
  bestScore: number;
  theme: ThemeDefinition;
  activePowerUp: PowerUpType | null;
  swapFirstTileId: number | null;
  isShaking: boolean;
  feverFlash: boolean;
  timeBonusFlash: boolean;
  floatingTexts: FloatingText[];
  particles: Particle[];
  onHome: () => void;
  onRestart: () => void;
  onSwipe: (dir: Direction) => void;
  onTileTap: (tile: Tile) => void;
  onPowerUpClick: (type: PowerUpType) => void;
  onCancelPowerUp: () => void;
}

export function GameScreen({
  game,
  bestScore,
  theme,
  activePowerUp,
  swapFirstTileId,
  isShaking,
  feverFlash,
  timeBonusFlash,
  floatingTexts,
  particles,
  onHome,
  onRestart,
  onSwipe,
  onTileTap,
  onPowerUpClick,
  onCancelPowerUp,
}: GameScreenProps) {
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  const feverPercent = feverFlash
    ? 100
    : Math.min(100, Math.round((game.feverStreak / FEVER_THRESHOLD) * 100));

  const timeLeft = game.mode === 'blitz' ? (game.timeLeft ?? 0) : null;
  const isLowTime = timeLeft !== null && timeLeft <= 10;

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const rem = secs % 60;
    return `${mins}:${rem.toString().padStart(2, '0')}`;
  };

  const modeLabel =
    game.mode === 'classic'
      ? 'Classic 4×4'
      : game.mode === 'zen'
        ? 'Zen 5×5'
        : 'Blitz 4×4';

  const powerUpButtons: Array<{
    type: PowerUpType;
    label: string;
    count: number;
    icon: typeof Undo2;
    disabled?: boolean;
  }> = [
    {
      type: 'undo',
      label: 'Undo',
      count: game.powerUps.undo,
      icon: Undo2,
      disabled: game.powerUps.undo > 0 && game.history.length === 0,
    },
    {
      type: 'hammer',
      label: 'Hammer',
      count: game.powerUps.hammer,
      icon: Hammer,
    },
    {
      type: 'swap',
      label: 'Swap',
      count: game.powerUps.swap,
      icon: ArrowLeftRight,
      disabled: game.powerUps.swap > 0 && game.tiles.length < 2,
    },
  ];

  return (
    <div className="relative z-10 flex h-full min-h-0 w-full flex-col overflow-hidden">
      {/* Main Interactive Area (strictly separated from the bottom AdMob Banner Space) */}
      <div
        className="flex min-h-0 flex-1 flex-col gap-2"
        style={{
          paddingTop: 'calc(env(safe-area-inset-top, 0px) + 10px)',
          paddingLeft: 'calc(env(safe-area-inset-left, 0px) + 14px)',
          paddingRight: 'calc(env(safe-area-inset-right, 0px) + 14px)',
          paddingBottom: '10px',
        }}
      >
        {/* Top HUD: Home · Score · Best · Restart */}
        <header className="flex shrink-0 items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              soundService.playButton();
              onHome();
            }}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border transition-transform active:scale-95"
            style={{
              backgroundColor: theme.panelBg,
              borderColor: theme.panelBorder,
              color: theme.textPrimary,
            }}
            aria-label="Return to Home"
          >
            <Home className="h-5 w-5" />
          </button>

          <div className="grid flex-1 grid-cols-2 gap-2">
            <div
              className="flex flex-col items-center justify-center rounded-2xl border px-3 py-1.5"
              style={{
                backgroundColor: theme.scoreCardBg,
                borderColor: theme.scoreCardBorder,
              }}
            >
              <span
                className="text-[10px] font-bold tracking-wider uppercase"
                style={{ color: theme.textSecondary }}
              >
                Score
              </span>
              <span
                className="font-display text-lg leading-tight font-extrabold tabular-nums"
                style={{ color: theme.textPrimary }}
              >
                {game.score.toLocaleString()}
              </span>
            </div>

            <div
              className="flex flex-col items-center justify-center rounded-2xl border px-3 py-1.5"
              style={{
                backgroundColor: theme.scoreCardBg,
                borderColor: theme.scoreCardBorder,
              }}
            >
              <span
                className="text-[10px] font-bold tracking-wider uppercase"
                style={{ color: theme.textSecondary }}
              >
                Best
              </span>
              <span
                className="font-display text-lg leading-tight font-extrabold tabular-nums"
                style={{ color: theme.accentHex }}
              >
                {Math.max(bestScore, game.score).toLocaleString()}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              soundService.playButton();
              onRestart();
            }}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border transition-transform active:scale-95"
            style={{
              backgroundColor: theme.panelBg,
              borderColor: theme.panelBorder,
              color: theme.textPrimary,
            }}
            aria-label="Restart Game"
          >
            <RotateCcw className="h-5 w-5" />
          </button>
        </header>

        {/* Fever Bar (or Active Power-Up Targeting Banner in same slot for zero layout shift) */}
        <div className="shrink-0">
          {activePowerUp ? (
            <div
              className="flex min-h-[48px] items-center justify-between gap-2 rounded-2xl border px-3.5 py-1.5 text-xs font-bold"
              style={{
                backgroundColor: `${theme.accentHex}1A`,
                borderColor: theme.accentHex,
                color: theme.textPrimary,
              }}
            >
              <span className="leading-snug">
                {activePowerUp === 'hammer'
                  ? 'Hammer armed: Tap any tile to shatter it'
                  : swapFirstTileId === null
                    ? 'Swap armed: Tap the first tile to swap'
                    : 'Now tap a second tile to swap positions'}
              </span>
              <button
                type="button"
                onClick={() => {
                  soundService.playButton();
                  onCancelPowerUp();
                }}
                className="flex h-8 shrink-0 items-center gap-1 rounded-xl px-2.5 text-xs font-bold transition-transform active:scale-95"
                style={{
                  backgroundColor: theme.dockBtnBg,
                  color: theme.dockBtnText,
                }}
              >
                <X className="h-3.5 w-3.5" />
                <span>Cancel</span>
              </button>
            </div>
          ) : (
            <div
              className="flex min-h-[48px] flex-col justify-center rounded-2xl border px-3.5 py-1.5 transition-all"
              style={{
                backgroundColor: theme.panelBg,
                borderColor: feverFlash ? theme.accentHex : theme.panelBorder,
              }}
            >
              <div className="mb-1 flex items-center justify-between text-xs">
                <div className="flex items-center gap-1.5">
                  <Flame
                    className="h-3.5 w-3.5 shrink-0"
                    style={{ color: theme.accentHex }}
                  />
                  <span
                    className="font-display font-extrabold tracking-wide"
                    style={{ color: theme.textPrimary }}
                  >
                    {feverFlash ? 'FEVER! ★ WILD' : 'FEVER BAR'}
                  </span>
                  <span style={{ color: theme.textSecondary }} aria-hidden="true">
                    •
                  </span>
                  <span
                    className="font-display font-extrabold tabular-nums"
                    style={{ color: theme.accentHex }}
                  >
                    {feverFlash ? '100%' : `${feverPercent}%`}
                  </span>
                </div>

                <div className="flex items-center gap-1.5 text-xs font-bold">
                  {timeLeft !== null ? (
                    <span
                      className={`font-display flex items-center gap-1 tabular-nums transition-transform duration-150 ${
                        timeBonusFlash ? 'scale-110' : ''
                      }`}
                      style={{
                        color: timeBonusFlash
                          ? '#2F855A'
                          : isLowTime
                            ? '#C43828'
                            : theme.textPrimary,
                      }}
                    >
                      <Timer className="h-3.5 w-3.5" />
                      <span>{formatTime(timeLeft)}</span>
                      {timeBonusFlash && (
                        <span className="text-[11px] font-extrabold text-[#2F855A]">
                          +3s
                        </span>
                      )}
                    </span>
                  ) : (
                    <span
                      className="text-[11px] font-semibold"
                      style={{ color: theme.textSecondary }}
                    >
                      {modeLabel}
                    </span>
                  )}
                </div>
              </div>

              {/* Clean Warm Pill Progress Track */}
              <div
                className="relative h-2 w-full overflow-hidden rounded-full"
                style={{ backgroundColor: theme.feverTrackBg }}
              >
                <div
                  className="h-full rounded-full transition-all duration-200 ease-out"
                  style={{
                    width: `${feverPercent}%`,
                    backgroundColor: theme.feverFillColor,
                  }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Flexible Auto-Scaling Board Stage: fits perfectly on 360×640 short phones and 20:9 tall phones */}
        <div
          className="relative flex min-h-0 w-full flex-1 items-center justify-center"
          style={{ containerType: 'size' }}
        >
          <GameBoard
            gridSize={game.gridSize}
            tiles={game.tiles}
            theme={theme}
            activePowerUp={activePowerUp}
            swapFirstTileId={swapFirstTileId}
            isShaking={isShaking}
            feverFlash={feverFlash}
            floatingTexts={floatingTexts}
            particles={particles}
            onSwipe={onSwipe}
            onTileTap={onTileTap}
          />
        </div>

        {/* Power-Up Dock (Three Tactile Dark-Charcoal Buttons below grid) */}
        <div className="grid shrink-0 grid-cols-3 gap-2.5 pt-2">
          {powerUpButtons.map((btn) => {
            const Icon = btn.icon;
            const isActive = activePowerUp === btn.type;
            const needsAd = btn.count === 0;
            const isDisabled = Boolean(btn.disabled);

            return (
              <button
                key={btn.type}
                type="button"
                disabled={isDisabled}
                onClick={() => onPowerUpClick(btn.type)}
                className={`relative flex min-h-[58px] flex-col items-center justify-center gap-1 rounded-2xl border px-2 py-2 transition-all duration-100 ${
                  isDisabled
                    ? 'cursor-not-allowed opacity-45'
                    : 'cursor-pointer active:translate-y-[2px]'
                }`}
                style={{
                  backgroundColor: isActive ? theme.accentHex : theme.dockBtnBg,
                  borderColor: isActive
                    ? theme.accentHex
                    : theme.isDark
                      ? '#453226'
                      : '#141414',
                  color: isActive ? theme.accentTextOnFill : theme.dockBtnText,
                  boxShadow: isDisabled
                    ? 'none'
                    : `0 4px 0 ${isActive ? theme.primaryBtnBevel : theme.dockBtnBevel}`,
                }}
              >
                {/* Small circular badge ("1") or "AD +2" when 0 */}
                {needsAd ? (
                  <span
                    className="absolute -top-2.5 right-1.5 flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[10px] font-extrabold shadow"
                    style={{
                      backgroundColor: theme.accentHex,
                      color: theme.accentTextOnFill,
                    }}
                  >
                    <Play className="h-2.5 w-2.5 fill-current" />
                    <span>AD +2</span>
                  </span>
                ) : (
                  <span
                    className="font-display absolute -top-2 right-2 flex h-5 w-5 items-center justify-center rounded-full border text-[11px] font-extrabold tabular-nums shadow-sm"
                    style={{
                      backgroundColor: theme.dockBadgeBg,
                      color: theme.dockBadgeText,
                      borderColor: theme.panelBorder,
                    }}
                  >
                    {btn.count}
                  </span>
                )}

                <Icon className="h-5 w-5" />
                <span className="text-xs font-bold whitespace-nowrap">{btn.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Fixed 50px Bottom Banner Ad Safe Zone lifted safely above Android 3-button / dynamic gesture nav bars */}
      <aside
        className="w-full shrink-0 border-t select-none"
        style={{
          backgroundColor: theme.bannerBg,
          borderColor: theme.bannerBorder,
          color: theme.bannerText,
          paddingTop: '4px',
          paddingBottom: 'max(18px, calc(env(safe-area-inset-bottom, 0px) + 6px))',
          paddingLeft: 'calc(env(safe-area-inset-left, 0px) + 12px)',
          paddingRight: 'calc(env(safe-area-inset-right, 0px) + 12px)',
        }}
        aria-label="AdMob Banner Space"
      >
        <div
          className="mx-auto flex h-[50px] w-full max-w-[360px] items-center justify-center rounded-xl border px-3"
          style={{
            backgroundColor: theme.canvasBg,
            borderColor: theme.panelBorder,
          }}
        >
          <div className="flex items-center gap-2 text-[11px] font-semibold tracking-wide">
            {isOnline ? (
              <>
                <span
                  className="rounded border px-1.5 py-0.5 text-[9px] font-extrabold"
                  style={{
                    borderColor: theme.panelBorder,
                    backgroundColor: theme.panelBg,
                    color: theme.textPrimary,
                  }}
                >
                  AD
                </span>
                <span>AdMob Banner Space</span>
              </>
            ) : (
              <>
                <WifiOff className="h-3.5 w-3.5 opacity-75" />
                <span>Offline · Connect to load ads</span>
              </>
            )}
          </div>
        </div>
      </aside>
    </div>
  );
}
