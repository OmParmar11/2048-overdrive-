import { Home, Play, RotateCcw, Sparkles, Timer, Trophy, Zap } from 'lucide-react';
import type { ThemeDefinition } from '../game/themes';
import type { GameOverReason } from '../game/types';
import { soundService } from '../services/soundService';

interface GameOverModalProps {
  score: number;
  bestScore: number;
  highestTile: number;
  isNewBest: boolean;
  hasRevived: boolean;
  reason?: GameOverReason;
  theme: ThemeDefinition;
  onWatchAdRevive: () => void;
  onNewGame: () => void;
  onGoHome: () => void;
}

export function GameOverModal({
  score,
  bestScore,
  highestTile,
  isNewBest,
  hasRevived,
  reason = 'no_moves',
  theme,
  onWatchAdRevive,
  onNewGame,
  onGoHome,
}: GameOverModalProps) {
  const isTimeUp = reason === 'time_up';

  return (
    <div
      className="absolute inset-0 z-40 flex items-center justify-center bg-black/55 px-5 backdrop-blur-sm"
      style={{
        paddingTop: 'calc(env(safe-area-inset-top, 0px) + 12px)',
        paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 12px)',
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Game Over"
    >
      <div
        className="max-h-full w-full max-w-[380px] overflow-y-auto rounded-3xl border p-6 text-center shadow-2xl"
        style={{
          backgroundColor: theme.modalBg,
          borderColor: theme.modalBorder,
        }}
      >
        <div
          className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl border"
          style={{
            backgroundColor: theme.modalSubBg,
            borderColor: theme.modalBorder,
            color: isTimeUp ? theme.accentHex : '#C43828',
          }}
        >
          {isTimeUp ? <Timer className="h-7 w-7" /> : <Zap className="h-7 w-7" />}
        </div>

        <h2
          className="font-display text-2xl font-black tracking-tight"
          style={{ color: theme.textPrimary }}
        >
          {isTimeUp ? "Time's Up!" : 'No Moves Left'}
        </h2>

        {isNewBest && score > 0 && (
          <div
            className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-extrabold"
            style={{ color: theme.accentHex }}
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>New Personal Best!</span>
          </div>
        )}

        {/* Score Summary */}
        <div className="mt-5 grid grid-cols-2 gap-2.5">
          <div
            className="rounded-2xl border p-3"
            style={{
              backgroundColor: theme.scoreCardBg,
              borderColor: theme.scoreCardBorder,
            }}
          >
            <div
              className="text-[11px] font-bold uppercase"
              style={{ color: theme.textSecondary }}
            >
              Final Score
            </div>
            <div
              className="font-display mt-0.5 text-2xl font-extrabold tabular-nums"
              style={{ color: theme.textPrimary }}
            >
              {score.toLocaleString()}
            </div>
          </div>

          <div
            className="rounded-2xl border p-3"
            style={{
              backgroundColor: theme.scoreCardBg,
              borderColor: theme.scoreCardBorder,
            }}
          >
            <div
              className="flex items-center justify-center gap-1 text-[11px] font-bold uppercase"
              style={{ color: theme.textSecondary }}
            >
              <Trophy className="h-3 w-3" style={{ color: theme.accentHex }} />
              <span>Best Score</span>
            </div>
            <div
              className="font-display mt-0.5 text-2xl font-extrabold tabular-nums"
              style={{ color: theme.accentHex }}
            >
              {Math.max(bestScore, score).toLocaleString()}
            </div>
          </div>
        </div>

        <p className="mt-3 text-xs font-semibold" style={{ color: theme.textSecondary }}>
          Highest Tile Reached{' '}
          <span
            className="font-display font-extrabold tabular-nums"
            style={{ color: theme.textPrimary }}
          >
            {highestTile}
          </span>
        </p>

        {/* Actions */}
        <div className="mt-5 space-y-2.5">
          {!hasRevived ? (
            <>
              <button
                type="button"
                onClick={() => {
                  soundService.playButton();
                  onWatchAdRevive();
                }}
                className="font-display flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-extrabold transition-all active:translate-y-[2px]"
                style={{
                  backgroundColor: theme.primaryBtnBg,
                  color: theme.primaryBtnText,
                  boxShadow: `0 4px 0 ${theme.primaryBtnBevel}`,
                }}
              >
                <Play className="h-4 w-4 shrink-0 fill-current" />
                <span>
                  {isTimeUp
                    ? 'Watch Ad for +15 Seconds'
                    : 'Watch Ad to Revive (Blast all 2s & 4s)'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  soundService.playButton();
                  onNewGame();
                }}
                className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-2xl border px-4 py-2.5 text-sm font-bold transition-all active:scale-[0.98]"
                style={{
                  backgroundColor: theme.modalSubBg,
                  borderColor: theme.modalBorder,
                  color: theme.textPrimary,
                }}
              >
                <RotateCcw className="h-4 w-4" />
                <span>No Thanks, New Game</span>
              </button>
            </>
          ) : (
            <>
              <p
                className="rounded-xl border px-3 py-2 text-[11px] font-semibold"
                style={{
                  backgroundColor: theme.modalSubBg,
                  borderColor: theme.modalBorder,
                  color: theme.textSecondary,
                }}
              >
                Second chance already used for this run
              </p>

              <button
                type="button"
                onClick={() => {
                  soundService.playButton();
                  onNewGame();
                }}
                className="font-display flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-extrabold transition-all active:translate-y-[2px]"
                style={{
                  backgroundColor: theme.primaryBtnBg,
                  color: theme.primaryBtnText,
                  boxShadow: `0 4px 0 ${theme.primaryBtnBevel}`,
                }}
              >
                <RotateCcw className="h-4 w-4" />
                <span>Play Again</span>
              </button>
            </>
          )}

          <button
            type="button"
            onClick={() => {
              soundService.playButton();
              onGoHome();
            }}
            className="flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-xl text-xs font-bold transition-opacity hover:opacity-80"
            style={{ color: theme.textSecondary }}
          >
            <Home className="h-3.5 w-3.5" />
            <span>Back to Home</span>
          </button>
        </div>
      </div>
    </div>
  );
}
