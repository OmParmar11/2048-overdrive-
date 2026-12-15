import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  PlayCircle,
  RefreshCw,
  Sparkles,
  WifiOff,
  X,
} from 'lucide-react';
import type { ThemeDefinition } from '../game/themes';
import { adService, type ActiveAdRequest } from '../services/adService';
import { soundService } from '../services/soundService';

interface AdOverlayProps {
  theme: ThemeDefinition;
}

export function AdOverlay({ theme }: AdOverlayProps) {
  const [ad, setAd] = useState<ActiveAdRequest | null>(null);
  const [remaining, setRemaining] = useState(0);
  const [retryFailedHint, setRetryFailedHint] = useState(false);

  useEffect(() => {
    return adService.subscribe((nextAd) => {
      setAd(nextAd);
      setRetryFailedHint(false);
      if (nextAd && nextAd.status === 'playing') {
        setRemaining(nextAd.durationSeconds);
      }
    });
  }, []);

  // Interrupt an active ad cleanly if the user turns off mobile data / Wi-Fi mid-playback
  useEffect(() => {
    if (!ad) return;
    const handleOffline = () => {
      adService.markOffline();
    };
    window.addEventListener('offline', handleOffline);
    return () => window.removeEventListener('offline', handleOffline);
  }, [ad]);

  useEffect(() => {
    if (!ad || ad.status !== 'playing' || remaining <= 0) return;
    const timer = window.setTimeout(() => {
      setRemaining((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [ad, remaining]);

  if (!ad) return null;

  const isOffline = ad.status === 'offline';
  const isComplete = !isOffline && remaining === 0;
  const progress =
    ad.durationSeconds > 0
      ? ((ad.durationSeconds - remaining) / ad.durationSeconds) * 100
      : 100;

  const handleClaim = () => {
    if (!isComplete) return;
    if (!adService.isOnline()) {
      adService.markOffline();
      return;
    }
    soundService.playReward();
    ad.onReward();
  };

  const handleCancel = () => {
    soundService.playButton();
    ad.onDismiss();
  };

  const handleRetry = () => {
    soundService.playButton();
    const reconnected = ad.retry();
    if (!reconnected) {
      setRetryFailedHint(true);
    }
  };

  return (
    <div
      className="absolute inset-0 z-50 flex items-center justify-center bg-black/65 px-5 backdrop-blur-sm"
      style={{
        paddingTop: 'calc(env(safe-area-inset-top, 0px) + 12px)',
        paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 12px)',
      }}
      role="dialog"
      aria-modal="true"
      aria-label={
        isOffline
          ? 'No Internet Connection'
          : ad.kind === 'rewarded'
            ? 'Simulated Rewarded Ad'
            : 'Sponsored Break'
      }
    >
      <div
        className="max-h-full w-full max-w-[380px] overflow-y-auto rounded-3xl border shadow-2xl"
        style={{
          backgroundColor: theme.modalBg,
          borderColor: theme.modalBorder,
        }}
      >
        {/* Top bar */}
        <div
          className="flex items-center justify-between border-b px-4 py-3"
          style={{ borderColor: theme.modalBorder }}
        >
          <div
            className="flex items-center gap-2 text-xs font-bold"
            style={{ color: theme.textPrimary }}
          >
            {isOffline ? (
              <WifiOff className="h-4 w-4 text-[#C43828]" />
            ) : (
              <PlayCircle className="h-4 w-4" style={{ color: theme.accentHex }} />
            )}
            <span>
              {isOffline
                ? 'Connection Required'
                : ad.kind === 'rewarded'
                  ? 'Rewarded Ad Preview'
                  : 'Interstitial Ad Preview'}
            </span>
          </div>
          <button
            type="button"
            onClick={handleCancel}
            className="flex h-8 w-8 items-center justify-center rounded-full transition-opacity hover:opacity-75"
            style={{
              backgroundColor: theme.modalSubBg,
              color: theme.textSecondary,
            }}
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {isOffline ? (
          <div className="flex flex-col items-center px-6 py-7 text-center">
            <div
              className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border"
              style={{
                backgroundColor: theme.modalSubBg,
                borderColor: theme.modalBorder,
                color: '#C43828',
              }}
            >
              <WifiOff className="h-8 w-8" />
            </div>

            <h3
              className="font-display text-xl font-extrabold"
              style={{ color: theme.textPrimary }}
            >
              No Internet Connection
            </h3>
            <p
              className="mt-2 text-xs leading-relaxed"
              style={{ color: theme.textSecondary }}
            >
              Mobile data or Wi-Fi is off. Turn on your connection to load an ad and
              claim <strong style={{ color: theme.textPrimary }}>{ad.rewardName}</strong>.
            </p>

            {retryFailedHint && (
              <p className="mt-2.5 text-[11px] font-bold text-[#C43828]">
                Still offline — please enable mobile data or Wi-Fi and try again.
              </p>
            )}

            <div className="mt-6 w-full space-y-2.5">
              <button
                type="button"
                onClick={handleRetry}
                className="font-display flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-2xl px-5 py-3 text-sm font-extrabold transition-all active:translate-y-[2px]"
                style={{
                  backgroundColor: theme.primaryBtnBg,
                  color: theme.primaryBtnText,
                  boxShadow: `0 4px 0 ${theme.primaryBtnBevel}`,
                }}
              >
                <RefreshCw className="h-4 w-4" />
                <span>Try Again</span>
              </button>

              <button
                type="button"
                onClick={handleCancel}
                className="min-h-[40px] w-full rounded-xl py-2 text-xs font-bold transition-opacity hover:opacity-80"
                style={{ color: theme.textSecondary }}
              >
                Back to Game
              </button>
            </div>
          </div>
        ) : (
          /* Simulated Ad Creative Stage */
          <div className="relative flex flex-col items-center px-6 py-7 text-center">
            <div className="relative mb-5 flex h-24 w-24 items-center justify-center">
              <svg className="h-24 w-24 -rotate-90" viewBox="0 0 96 96">
                <circle
                  cx="48"
                  cy="48"
                  r="42"
                  fill="none"
                  stroke={theme.feverTrackBg}
                  strokeWidth="6"
                />
                <circle
                  cx="48"
                  cy="48"
                  r="42"
                  fill="none"
                  stroke={isComplete ? '#2F855A' : theme.accentHex}
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeDasharray={2 * Math.PI * 42}
                  strokeDashoffset={2 * Math.PI * 42 * (1 - progress / 100)}
                  className="transition-all duration-700 ease-linear"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                {isComplete ? (
                  <CheckCircle2 className="h-10 w-10 text-[#2F855A]" />
                ) : (
                  <span
                    className="font-display text-3xl font-extrabold tabular-nums"
                    style={{ color: theme.textPrimary }}
                  >
                    {remaining}
                  </span>
                )}
              </div>
            </div>

            <p
              className="text-xs font-bold tracking-wide"
              style={{ color: theme.accentHex }}
            >
              Simulated Google AdMob Test Unit
            </p>
            <h3
              className="font-display mt-1.5 text-xl font-extrabold"
              style={{ color: theme.textPrimary }}
            >
              {ad.rewardName}
            </h3>
            <p
              className="mt-2 text-xs leading-relaxed"
              style={{ color: theme.textSecondary }}
            >
              {isComplete
                ? 'Ad complete! Tap below to claim your reward and jump straight back into the board.'
                : `Watching simulated sponsor preview (${remaining}s remaining)...`}
            </p>

            {/* Action button */}
            <div className="mt-6 w-full space-y-2.5">
              <button
                type="button"
                disabled={!isComplete}
                onClick={handleClaim}
                className={`font-display flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl px-5 py-3 text-sm font-extrabold transition-all ${
                  isComplete
                    ? 'cursor-pointer active:translate-y-[2px]'
                    : 'cursor-not-allowed'
                }`}
                style={
                  isComplete
                    ? {
                        backgroundColor: theme.primaryBtnBg,
                        color: theme.primaryBtnText,
                        boxShadow: `0 4px 0 ${theme.primaryBtnBevel}`,
                      }
                    : {
                        backgroundColor: theme.modalSubBg,
                        color: theme.textSecondary,
                        border: `1px solid ${theme.modalBorder}`,
                      }
                }
              >
                <Sparkles className="h-4 w-4" />
                <span>
                  {isComplete
                    ? ad.kind === 'rewarded'
                      ? 'Claim Reward'
                      : 'Continue'
                    : `Reward in ${remaining}s...`}
                </span>
              </button>

              {!isComplete && (
                <button
                  type="button"
                  onClick={handleCancel}
                  className="min-h-[38px] w-full rounded-xl py-2 text-xs font-semibold transition-opacity hover:opacity-80"
                  style={{ color: theme.textSecondary }}
                >
                  Skip (No Reward)
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
