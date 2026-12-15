/**
 * adService.ts — Clean Mock Google AdMob Architecture for 2048: FEVER
 *
 * Swap-in guide for production Android / Capacitor / WebView AdMob:
 * 1. Replace `showRewardedAd` internals with `@capacitor-community/admob`
 *    (AdMob.prepareRewardVideoAd + AdMob.showRewardVideoAd) and invoke
 *    `onReward()` inside the RewardedAdPluginEvents.Rewarded listener.
 * 2. When offline or when AdMob fires `onAdFailedToLoad` (no fill / network error),
 *    surface the offline/no-data notice and NEVER grant rewards without a verified fill.
 * 3. Replace `showInterstitialAd` internals with AdMob.prepareInterstitial
 *    + AdMob.showInterstitial, skipping silently if offline.
 * 4. Configure production Ad Unit IDs in ADMOB_CONFIG below.
 */

export const ADMOB_CONFIG = {
  // Replace with your live Google AdMob unit IDs before Play Store release
  bannerUnitId: 'ca-app-pub-3940256099942544/6300978111',
  interstitialUnitId: 'ca-app-pub-3940256099942544/1033173712',
  rewardedUnitId: 'ca-app-pub-3940256099942544/5224354917',
  simulatedDurationSeconds: 3,
} as const;

export type ActiveAdKind = 'rewarded' | 'interstitial';
export type ActiveAdStatus = 'playing' | 'offline';

export interface ActiveAdRequest {
  id: number;
  kind: ActiveAdKind;
  status: ActiveAdStatus;
  rewardName: string;
  durationSeconds: number;
  onReward: () => void;
  onDismiss: () => void;
  retry: () => boolean;
}

type AdListener = (ad: ActiveAdRequest | null) => void;

class AdService {
  private activeAd: ActiveAdRequest | null = null;
  private listeners = new Set<AdListener>();
  private nextRequestId = 1;
  private interstitialCounter = 0;

  /** Returns true when the browser/device reports an active network connection. */
  public isOnline(): boolean {
    if (typeof navigator === 'undefined') return true;
    return navigator.onLine;
  }

  /** Subscribe the root AdOverlay UI component to active ad requests. */
  public subscribe(listener: AdListener): () => void {
    this.listeners.add(listener);
    listener(this.activeAd);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify(): void {
    for (const listener of this.listeners) {
      listener(this.activeAd);
    }
  }

  /**
   * Transitions an in-progress ad into the offline state if mobile data / Wi-Fi
   * drops mid-playback so rewards cannot be claimed without connectivity.
   */
  public markOffline(): void {
    if (!this.activeAd) return;
    if (this.activeAd.kind === 'interstitial') {
      const dismiss = this.activeAd.onDismiss;
      dismiss();
      return;
    }
    if (this.activeAd.status === 'offline') return;
    this.activeAd = {
      ...this.activeAd,
      status: 'offline',
    };
    this.notify();
  }

  /**
   * Opens a 3-second simulated Rewarded Ad overlay with countdown timer
   * and a "Claim Reward" completion button.
   *
   * If mobile data / Wi-Fi is off, shows a friendly No Internet prompt and
   * never grants the reward until connectivity is restored and the ad completes.
   */
  public showRewardedAd(rewardName: string, onReward: () => void): void {
    if (this.activeAd) return;

    const requestId = this.nextRequestId++;
    const initialStatus: ActiveAdStatus = this.isOnline() ? 'playing' : 'offline';

    const buildRequest = (status: ActiveAdStatus): ActiveAdRequest => ({
      id: requestId,
      kind: 'rewarded',
      status,
      rewardName,
      durationSeconds: ADMOB_CONFIG.simulatedDurationSeconds,
      onReward: () => {
        if (!this.isOnline()) {
          this.markOffline();
          return;
        }
        this.activeAd = null;
        this.notify();
        onReward();
      },
      onDismiss: () => {
        this.activeAd = null;
        this.notify();
      },
      retry: () => {
        if (!this.isOnline()) {
          return false;
        }
        this.activeAd = buildRequest('playing');
        this.notify();
        return true;
      },
    });

    this.activeAd = buildRequest(initialStatus);
    this.notify();
  }

  /**
   * Trigger an interstitial ad at natural breakpoints (e.g. post-game restart).
   * Applies a light frequency cap (every 3rd call) and skips silently when offline
   * so offline players can keep starting new games smoothly.
   */
  public showInterstitialAd(onComplete?: () => void): void {
    this.interstitialCounter += 1;

    // Skip interstitials silently when offline or when frequency-capped
    if (!this.isOnline() || this.interstitialCounter % 3 !== 0 || this.activeAd) {
      onComplete?.();
      return;
    }

    const finish = () => {
      this.activeAd = null;
      this.notify();
      onComplete?.();
    };

    this.activeAd = {
      id: this.nextRequestId++,
      kind: 'interstitial',
      status: 'playing',
      rewardName: 'Sponsored Break',
      durationSeconds: 2,
      onReward: finish,
      onDismiss: finish,
      retry: () => false,
    };
    this.notify();
  }
}

export const adService = new AdService();
