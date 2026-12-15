import { useCallback, useEffect, useRef, useState } from 'react';
import { Sparkles } from 'lucide-react';
import {
  BLITZ_START_SECONDS,
  applyHammer,
  applyMove,
  applyRevive,
  applySwap,
  applyUndo,
  createNewGame,
  getHighestTileValue,
} from './game/engine';
import { THEMES } from './game/themes';
import type {
  Direction,
  FloatingText,
  GameMode,
  GameState,
  Particle,
  PlayerProfile,
  PowerUpType,
  Screen,
  ThemeId,
  Tile,
} from './game/types';
import { adService } from './services/adService';
import { soundService } from './services/soundService';
import { clearProfileStorage, loadProfile, saveProfile } from './services/storageService';
import { AdOverlay } from './components/AdOverlay';
import { GameOverModal } from './components/GameOverModal';
import { GameScreen } from './components/GameScreen';
import { HomeScreen } from './components/HomeScreen';
import { HowToPlayModal } from './components/HowToPlayModal';
import { SettingsModal } from './components/SettingsModal';
import { ThemesModal } from './components/ThemesModal';

export default function App() {
  const [profile, setProfile] = useState<PlayerProfile>(() => loadProfile());
  const [screen, setScreen] = useState<Screen>('home');
  const [game, setGame] = useState<GameState>(() =>
    createNewGame(loadProfile().selectedMode)
  );
  const [runStartBest, setRunStartBest] = useState<number>(0);

  // Modals
  const [showThemes, setShowThemes] = useState(false);
  const [showHowToPlay, setShowHowToPlay] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [show2048Celebration, setShow2048Celebration] = useState(false);

  // Power-Up targeting state
  const [activePowerUp, setActivePowerUp] = useState<PowerUpType | null>(null);
  const [swapFirstTileId, setSwapFirstTileId] = useState<number | null>(null);

  // Juice / FX state
  const [isShaking, setIsShaking] = useState(false);
  const [feverFlash, setFeverFlash] = useState(false);
  const [timeBonusFlash, setTimeBonusFlash] = useState(false);
  const [isAdOpen, setIsAdOpen] = useState(false);
  const [floatingTexts, setFloatingTexts] = useState<FloatingText[]>([]);
  const [particles, setParticles] = useState<Particle[]>([]);
  const [bgLoadError, setBgLoadError] = useState(false);
  const [isTabHidden, setIsTabHidden] = useState<boolean>(() =>
    typeof document !== 'undefined' ? document.hidden : false
  );

  const fxTimersRef = useRef<number[]>([]);
  const fxIdRef = useRef(1);
  const prevBlitzTimeRef = useRef<number | null>(null);

  const theme = THEMES[profile.activeTheme] ?? THEMES.tactile_light;

  // Reset backdrop image fallback flag when switching themes
  useEffect(() => {
    setBgLoadError(false);
  }, [profile.activeTheme]);

  // Sync browser chrome theme-color and body background with active theme
  useEffect(() => {
    document.body.style.backgroundColor = theme.outerBackdrop;
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', theme.canvasBg);
    }
  }, [theme.canvasBg, theme.outerBackdrop]);

  // Sync audio & haptics settings with SoundService
  useEffect(() => {
    soundService.configure(
      profile.settings.soundEnabled,
      profile.settings.hapticsEnabled
    );
  }, [profile.settings.soundEnabled, profile.settings.hapticsEnabled]);

  // Persist profile automatically to localStorage (including adsWatchedForEspresso)
  useEffect(() => {
    saveProfile(profile);
  }, [profile]);

  // Track active AdOverlay so Blitz countdown pauses fairly during ads
  useEffect(() => {
    return adService.subscribe((ad) => setIsAdOpen(Boolean(ad)));
  }, []);

  // Pause Blitz countdown cleanly if the browser tab is hidden/minimized
  useEffect(() => {
    const handleVisibility = () => {
      setIsTabHidden(document.hidden);
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, []);

  // Blitz Mode 60-second live countdown clock (waits only for first swipe of a fresh run; pauses on modals/ads/background tab)
  const blitzAwaitingFirstMove =
    game.mode === 'blitz' &&
    game.moveCount === 0 &&
    (game.timeLeft ?? BLITZ_START_SECONDS) >= BLITZ_START_SECONDS &&
    !game.hasRevived;

  const blitzTimerPaused =
    screen !== 'play' ||
    game.mode !== 'blitz' ||
    blitzAwaitingFirstMove ||
    game.isGameOver ||
    showThemes ||
    showHowToPlay ||
    showSettings ||
    show2048Celebration ||
    isAdOpen ||
    isTabHidden;

  useEffect(() => {
    if (blitzTimerPaused) return;

    const intervalId = window.setInterval(() => {
      setGame((curr) => {
        if (curr.mode !== 'blitz' || curr.isGameOver || curr.timeLeft === null) {
          return curr;
        }
        const awaitingFirst =
          curr.moveCount === 0 &&
          curr.timeLeft >= BLITZ_START_SECONDS &&
          !curr.hasRevived;
        if (awaitingFirst) {
          return curr;
        }
        const nextSecs = Math.max(0, curr.timeLeft - 1);
        if (nextSecs === 0) {
          return {
            ...curr,
            timeLeft: 0,
            isGameOver: true,
            gameOverReason: 'time_up',
          };
        }
        return {
          ...curr,
          timeLeft: nextSecs,
        };
      });
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [blitzTimerPaused]);

  // Play Blitz countdown ticks and time-up SFX outside React state updaters
  useEffect(() => {
    if (screen !== 'play' || game.mode !== 'blitz') {
      prevBlitzTimeRef.current = null;
      return;
    }
    const prev = prevBlitzTimeRef.current;
    const curr = game.timeLeft;
    prevBlitzTimeRef.current = curr;

    if (prev !== null && curr !== null && curr < prev) {
      if (curr === 0) {
        soundService.playGameOver();
      } else if (curr <= 5) {
        soundService.playCountdownTick();
      }
    }
  }, [screen, game.mode, game.timeLeft]);

  // Clean up FX timers on unmount
  useEffect(() => {
    return () => {
      for (const t of fxTimersRef.current) {
        window.clearTimeout(t);
      }
    };
  }, []);

  const scheduleTimer = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      fxTimersRef.current = fxTimersRef.current.filter((t) => t !== id);
      fn();
    }, ms);
    fxTimersRef.current.push(id);
  }, []);

  const spawnFloatingText = useCallback(
    (item: Omit<FloatingText, 'id'>) => {
      const id = `ft_${fxIdRef.current++}`;
      setFloatingTexts((prev) => [...prev.slice(-10), { ...item, id }]);
      scheduleTimer(() => {
        setFloatingTexts((prev) => prev.filter((x) => x.id !== id));
      }, 840);
    },
    [scheduleTimer]
  );

  const spawnParticles = useCallback(
    (row: number, col: number, color: string, count = 8) => {
      const batch: Particle[] = [];
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
        const dist = 26 + Math.random() * 34;
        batch.push({
          id: `pt_${fxIdRef.current++}`,
          row,
          col,
          tx: Math.cos(angle) * dist,
          ty: Math.sin(angle) * dist,
          color,
          size: 4 + Math.random() * 4,
        });
      }
      const batchIds = new Set(batch.map((b) => b.id));
      setParticles((prev) => [...prev.slice(-32), ...batch]);
      scheduleTimer(() => {
        setParticles((prev) => prev.filter((p) => !batchIds.has(p.id)));
      }, 540);
    },
    [scheduleTimer]
  );

  const triggerShake = useCallback(() => {
    setIsShaking(false);
    window.requestAnimationFrame(() => {
      setIsShaking(true);
      scheduleTimer(() => setIsShaking(false), 250);
    });
  }, [scheduleTimer]);

  const syncGameIntoProfile = useCallback((nextGame: GameState) => {
    setProfile((prev) => {
      const prevBest = prev.highScores[nextGame.mode] || 0;
      const nextBest = Math.max(prevBest, nextGame.score);
      const nextSaved = { ...prev.savedGames };
      if (nextGame.isGameOver) {
        delete nextSaved[nextGame.mode];
      } else {
        nextSaved[nextGame.mode] = nextGame;
      }
      return {
        ...prev,
        highScores: {
          ...prev.highScores,
          [nextGame.mode]: nextBest,
        },
        savedGames: nextSaved,
      };
    });
  }, []);

  // Keep active game progress, power-up refills, Blitz clock, and game-over state synced cleanly to localStorage
  useEffect(() => {
    if (screen === 'play') {
      syncGameIntoProfile(game);
    }
  }, [screen, game, syncGameIntoProfile]);

  const startFreshGame = useCallback(
    (mode: GameMode) => {
      const fresh = createNewGame(mode);
      setGame(fresh);
      setRunStartBest(profile.highScores[mode] || 0);
      setActivePowerUp(null);
      setSwapFirstTileId(null);
      setShow2048Celebration(false);
      setFloatingTexts([]);
      setParticles([]);
      setScreen('play');
      syncGameIntoProfile(fresh);
    },
    [profile.highScores, syncGameIntoProfile]
  );

  const continueSavedGame = useCallback(() => {
    const mode = profile.selectedMode;
    const saved = profile.savedGames[mode];
    if (saved && !saved.isGameOver) {
      setGame(saved);
      setRunStartBest(profile.highScores[mode] || 0);
      setActivePowerUp(null);
      setSwapFirstTileId(null);
      setShow2048Celebration(false);
      setScreen('play');
    } else {
      startFreshGame(mode);
    }
  }, [profile.highScores, profile.savedGames, profile.selectedMode, startFreshGame]);

  const handleSwipe = useCallback(
    (dir: Direction) => {
      if (
        screen !== 'play' ||
        activePowerUp !== null ||
        showThemes ||
        showHowToPlay ||
        showSettings ||
        show2048Celebration ||
        isAdOpen
      ) {
        return;
      }

      const outcome = applyMove(game, dir);
      if (!outcome.moved) return;

      setGame(outcome.nextState);
      syncGameIntoProfile(outcome.nextState);

      // Play procedural audio feedback
      soundService.playSwipe();

      if (outcome.merges.length > 0) {
        const hasWildcardMerge = outcome.merges.some((m) => m.wasWildcard);
        if (hasWildcardMerge) {
          soundService.playWildcardMerge();
        } else {
          soundService.playMerge(outcome.highestMergeValue, outcome.merges.length);
        }

        // Floating "+64!" & combo popups
        outcome.merges.forEach((m, idx) => {
          const isTopCombo = idx === 0 && outcome.merges.length >= 2;
          spawnFloatingText({
            row: m.row,
            col: m.col,
            text: m.wasWildcard ? `★ +${m.value}!` : `+${m.value}!`,
            subtext: isTopCombo ? `COMBO x${outcome.merges.length}!` : undefined,
            tone: m.wasWildcard ? 'wildcard' : isTopCombo ? 'combo' : 'score',
          });

          if (m.value >= 128 || m.wasWildcard) {
            spawnParticles(
              m.row,
              m.col,
              m.wasWildcard ? '#F4C430' : theme.accentHex,
              m.value >= 256 ? 12 : 8
            );
          }
        });
      }

      if (outcome.highestMergeValue >= 128) {
        triggerShake();
      }

      if (outcome.feverTriggered) {
        soundService.playFever();
        setFeverFlash(true);
        scheduleTimer(() => setFeverFlash(false), 720);
      }

      if (outcome.bonusSeconds > 0) {
        soundService.playBonusTime();
        setTimeBonusFlash(true);
        scheduleTimer(() => setTimeBonusFlash(false), 680);
        for (const cell of outcome.bonusMergeCells) {
          spawnParticles(cell.row, cell.col, '#2F855A', 10);
          spawnFloatingText({
            row: cell.row,
            col: cell.col,
            text: '+3s!',
            tone: 'time',
          });
        }
      }

      if (outcome.reached2048Now) {
        soundService.playFever();
        setShow2048Celebration(true);
      }

      if (outcome.nextState.isGameOver) {
        soundService.playGameOver();
      }
    },
    [
      activePowerUp,
      game,
      isAdOpen,
      scheduleTimer,
      screen,
      show2048Celebration,
      showHowToPlay,
      showSettings,
      showThemes,
      spawnFloatingText,
      spawnParticles,
      syncGameIntoProfile,
      theme.accentHex,
      triggerShake,
    ]
  );

  const handlePowerUpClick = useCallback(
    (type: PowerUpType) => {
      if (
        game.isGameOver ||
        showThemes ||
        showHowToPlay ||
        showSettings ||
        show2048Celebration ||
        isAdOpen
      ) {
        return;
      }

      const currentCount = game.powerUps[type];
      if (currentCount <= 0) {
        soundService.playButton();
        setActivePowerUp(null);
        setSwapFirstTileId(null);
        const label =
          type === 'undo' ? 'Undo' : type === 'hammer' ? 'Hammer' : 'Swap';
        adService.showRewardedAd(`+2 ${label} Power-Ups`, () => {
          setGame((curr) => ({
            ...curr,
            powerUps: {
              ...curr.powerUps,
              [type]: curr.powerUps[type] + 2,
            },
          }));
        });
        return;
      }

      if (type === 'undo') {
        const undone = applyUndo(game);
        if (undone) {
          soundService.playUndo();
          setActivePowerUp(null);
          setSwapFirstTileId(null);
          setFeverFlash(false);
          setTimeBonusFlash(false);
          setGame(undone);
          syncGameIntoProfile(undone);
        }
        return;
      }

      soundService.playButton();
      if (activePowerUp === type) {
        setActivePowerUp(null);
        setSwapFirstTileId(null);
      } else {
        setActivePowerUp(type);
        setSwapFirstTileId(null);
      }
    },
    [
      activePowerUp,
      game,
      isAdOpen,
      show2048Celebration,
      showHowToPlay,
      showSettings,
      showThemes,
      syncGameIntoProfile,
    ]
  );

  const handleTileTap = useCallback(
    (tile: Tile) => {
      if (!activePowerUp || game.isGameOver || isAdOpen) return;

      if (activePowerUp === 'hammer') {
        const result = applyHammer(game, tile.id);
        if (result) {
          soundService.playShatter();
          triggerShake();
          spawnParticles(result.removed.row, result.removed.col, '#D45B38', 14);
          spawnFloatingText({
            row: result.removed.row,
            col: result.removed.col,
            text: 'SMASH!',
            tone: 'combo',
          });
          setGame(result.nextState);
          syncGameIntoProfile(result.nextState);
        }
        setActivePowerUp(null);
        return;
      }

      if (activePowerUp === 'swap') {
        if (swapFirstTileId === null) {
          soundService.playButton();
          setSwapFirstTileId(tile.id);
          return;
        }
        if (swapFirstTileId === tile.id) {
          soundService.playButton();
          setSwapFirstTileId(null);
          return;
        }
        const swapped = applySwap(game, swapFirstTileId, tile.id);
        if (swapped) {
          soundService.playSwap();
          setGame(swapped);
          syncGameIntoProfile(swapped);
        }
        setActivePowerUp(null);
        setSwapFirstTileId(null);
      }
    },
    [
      activePowerUp,
      game,
      isAdOpen,
      spawnFloatingText,
      spawnParticles,
      swapFirstTileId,
      syncGameIntoProfile,
      triggerShake,
    ]
  );

  const handleWatchAdRevive = useCallback(() => {
    if (game.hasRevived || !game.isGameOver) return;

    const isTimeUp = game.mode === 'blitz' && game.gameOverReason === 'time_up';
    const rewardLabel = isTimeUp
      ? 'Blitz Revive: +15 Seconds'
      : 'Revive: Blast all 2s & 4s';

    adService.showRewardedAd(rewardLabel, () => {
      const { nextState, blasted, addedSeconds } = applyRevive(game);
      setGame(nextState);
      syncGameIntoProfile(nextState);
      if (blasted.length > 0) {
        soundService.playShatter();
        triggerShake();
        for (const t of blasted) {
          spawnParticles(t.row, t.col, theme.accentHex, 10);
        }
      }
      if (addedSeconds > 0) {
        soundService.playBonusTime();
        setTimeBonusFlash(true);
        scheduleTimer(() => setTimeBonusFlash(false), 850);
        spawnFloatingText({
          row: 1.5,
          col: 1.5,
          text: `+${addedSeconds}s!`,
          tone: 'time',
        });
      }
    });
  }, [
    game,
    scheduleTimer,
    spawnFloatingText,
    spawnParticles,
    syncGameIntoProfile,
    theme.accentHex,
    triggerShake,
  ]);

  const handleGameOverNewGame = useCallback(() => {
    adService.showInterstitialAd(() => {
      startFreshGame(game.mode);
    });
  }, [game.mode, startFreshGame]);

  const handleWatchAdForTheme = useCallback(
    (themeId: ThemeId) => {
      const def = THEMES[themeId];
      const currentCount =
        themeId === 'cozy_espresso'
          ? profile.adsWatchedForEspresso
          : (profile.themeAdProgress[themeId] ?? 0);
      const nextCount = Math.min(def.adsRequired, currentCount + 1);

      adService.showRewardedAd(
        `Unlock ${def.name} (${nextCount}/${def.adsRequired})`,
        () => {
          setProfile((prev) => {
            const prevWatched =
              themeId === 'cozy_espresso'
                ? prev.adsWatchedForEspresso
                : (prev.themeAdProgress[themeId] ?? 0);
            const watchedNow = Math.min(def.adsRequired, prevWatched + 1);
            const unlockedNow = watchedNow >= def.adsRequired;
            const unlockedThemes = unlockedNow
              ? Array.from(new Set<ThemeId>([...prev.unlockedThemes, themeId]))
              : prev.unlockedThemes;

            return {
              ...prev,
              adsWatchedForEspresso:
                themeId === 'cozy_espresso'
                  ? watchedNow
                  : prev.adsWatchedForEspresso,
              themeAdProgress: {
                ...prev.themeAdProgress,
                [themeId]: watchedNow,
              },
              unlockedThemes,
              activeTheme: unlockedNow ? themeId : prev.activeTheme,
            };
          });
        }
      );
    },
    [profile.adsWatchedForEspresso, profile.themeAdProgress]
  );

  // Keyboard shortcuts (Arrow Keys / WASD / Escape / Enter / Z)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
        return;
      }

      if (e.key === 'Escape') {
        if (activePowerUp) {
          setActivePowerUp(null);
          setSwapFirstTileId(null);
        } else if (show2048Celebration) {
          setShow2048Celebration(false);
        } else if (showThemes) {
          setShowThemes(false);
        } else if (showHowToPlay) {
          setShowHowToPlay(false);
        } else if (showSettings) {
          setShowSettings(false);
        }
        return;
      }

      if (showThemes || showHowToPlay || showSettings || show2048Celebration || isAdOpen) {
        return;
      }

      if (screen === 'home') {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          continueSavedGame();
        }
        return;
      }

      if (screen === 'play' && !game.isGameOver) {
        const key = e.key.toLowerCase();
        if (e.key === 'ArrowUp' || key === 'w') {
          e.preventDefault();
          handleSwipe('up');
        } else if (e.key === 'ArrowDown' || key === 's') {
          e.preventDefault();
          handleSwipe('down');
        } else if (e.key === 'ArrowLeft' || key === 'a') {
          e.preventDefault();
          handleSwipe('left');
        } else if (e.key === 'ArrowRight' || key === 'd') {
          e.preventDefault();
          handleSwipe('right');
        } else if (key === 'z' && !e.metaKey && !e.ctrlKey) {
          if (game.powerUps.undo > 0 && game.history.length > 0) {
            e.preventDefault();
            handlePowerUpClick('undo');
          }
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    activePowerUp,
    continueSavedGame,
    game.history.length,
    game.isGameOver,
    game.powerUps.undo,
    handlePowerUpClick,
    handleSwipe,
    isAdOpen,
    screen,
    show2048Celebration,
    showHowToPlay,
    showSettings,
    showThemes,
  ]);

  const currentModeBest = profile.highScores[game.mode] || 0;

  return (
    <div
      className="relative flex h-[100dvh] max-h-[100dvh] w-full items-center justify-center overflow-hidden transition-colors duration-300 md:p-3"
      style={{ backgroundColor: theme.outerBackdrop }}
    >
      {/* Mobile-First Responsive Shell: edge-to-edge 100dvh on phones, neatly centered max-480px on tablets, foldables & desktop */}
      <main
        className="relative flex h-full w-full max-w-[480px] flex-col overflow-hidden transition-colors duration-300 md:h-[min(96dvh,920px)] md:rounded-[32px] md:border md:shadow-[0_24px_60px_-16px_rgba(0,0,0,0.22)]"
        style={{
          backgroundColor: theme.canvasBg,
          borderColor: theme.panelBorder,
        }}
      >
        {/* Optional Generated Backdrop & Scrim for Atmospheric Themes */}
        {theme.bgImage && !bgLoadError && (
          <img
            src={theme.bgImage}
            alt=""
            referrerPolicy="no-referrer"
            onError={() => setBgLoadError(true)}
            className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-85 transition-opacity duration-300"
          />
        )}
        {theme.scrimColor && (
          <div
            className="pointer-events-none absolute inset-0"
            style={{ backgroundColor: theme.scrimColor }}
            aria-hidden="true"
          />
        )}

        {/* Active Screen */}
        {screen === 'home' ? (
          <HomeScreen
            profile={profile}
            theme={theme}
            onSelectMode={(mode) =>
              setProfile((prev) => ({ ...prev, selectedMode: mode }))
            }
            onUpdateNickname={(nickname) =>
              setProfile((prev) => ({ ...prev, nickname }))
            }
            onPlayNew={() => startFreshGame(profile.selectedMode)}
            onContinue={continueSavedGame}
            onOpenThemes={() => setShowThemes(true)}
            onOpenHowToPlay={() => setShowHowToPlay(true)}
            onOpenSettings={() => setShowSettings(true)}
          />
        ) : (
          <GameScreen
            game={game}
            bestScore={currentModeBest}
            theme={theme}
            activePowerUp={activePowerUp}
            swapFirstTileId={swapFirstTileId}
            isShaking={isShaking}
            feverFlash={feverFlash}
            timeBonusFlash={timeBonusFlash}
            floatingTexts={floatingTexts}
            particles={particles}
            onHome={() => {
              setActivePowerUp(null);
              setSwapFirstTileId(null);
              setScreen('home');
            }}
            onRestart={() => startFreshGame(game.mode)}
            onSwipe={handleSwipe}
            onTileTap={handleTileTap}
            onPowerUpClick={handlePowerUpClick}
            onCancelPowerUp={() => {
              setActivePowerUp(null);
              setSwapFirstTileId(null);
            }}
          />
        )}

        {/* 2048 Reached Celebration Overlay */}
        {screen === 'play' && show2048Celebration && !game.isGameOver && (
          <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/55 px-5 backdrop-blur-sm">
            <div
              className="w-full max-w-[340px] rounded-3xl border p-6 text-center shadow-2xl"
              style={{
                backgroundColor: theme.modalBg,
                borderColor: theme.accentHex,
              }}
            >
              <div
                className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl"
                style={{
                  backgroundColor: `${theme.accentHex}22`,
                  color: theme.accentHex,
                }}
              >
                <Sparkles className="h-7 w-7" />
              </div>
              <h2
                className="font-display text-2xl font-black"
                style={{ color: theme.textPrimary }}
              >
                2048 REACHED!
              </h2>
              <p
                className="mt-2 text-xs leading-relaxed"
                style={{ color: theme.textSecondary }}
              >
                You forged the 2048 tile. Keep sliding for an even higher Fever score!
              </p>
              <button
                type="button"
                onClick={() => {
                  soundService.playButton();
                  setShow2048Celebration(false);
                }}
                className="font-display mt-5 min-h-[48px] w-full rounded-2xl text-sm font-extrabold transition-all active:translate-y-[2px]"
                style={{
                  backgroundColor: theme.primaryBtnBg,
                  color: theme.primaryBtnText,
                  boxShadow: `0 4px 0 ${theme.primaryBtnBevel}`,
                }}
              >
                Keep Playing
              </button>
            </div>
          </div>
        )}

        {/* Game Over & Second-Chance Revive Modal */}
        {screen === 'play' && game.isGameOver && (
          <GameOverModal
            score={game.score}
            bestScore={currentModeBest}
            highestTile={getHighestTileValue(game.tiles)}
            isNewBest={game.score > runStartBest}
            hasRevived={game.hasRevived}
            reason={game.gameOverReason}
            theme={theme}
            onWatchAdRevive={handleWatchAdRevive}
            onNewGame={handleGameOverNewGame}
            onGoHome={() => setScreen('home')}
          />
        )}

        {/* Themes Modal */}
        {showThemes && (
          <ThemesModal
            profile={profile}
            activeTheme={theme}
            onSelectTheme={(id) =>
              setProfile((prev) => ({ ...prev, activeTheme: id }))
            }
            onWatchAdForTheme={handleWatchAdForTheme}
            onClose={() => setShowThemes(false)}
          />
        )}

        {/* How to Play Modal */}
        {showHowToPlay && (
          <HowToPlayModal theme={theme} onClose={() => setShowHowToPlay(false)} />
        )}

        {/* Settings Modal */}
        {showSettings && (
          <SettingsModal
            settings={profile.settings}
            theme={theme}
            onToggleSound={() => {
              setProfile((prev) => {
                const nextEnabled = !prev.settings.soundEnabled;
                soundService.configure(nextEnabled, prev.settings.hapticsEnabled);
                if (nextEnabled) soundService.playButton();
                return {
                  ...prev,
                  settings: { ...prev.settings, soundEnabled: nextEnabled },
                };
              });
            }}
            onToggleHaptics={() => {
              setProfile((prev) => {
                const nextHaptics = !prev.settings.hapticsEnabled;
                soundService.configure(prev.settings.soundEnabled, nextHaptics);
                if (nextHaptics) soundService.vibrate(15);
                soundService.playButton();
                return {
                  ...prev,
                  settings: { ...prev.settings, hapticsEnabled: nextHaptics },
                };
              });
            }}
            onResetData={() => {
              const freshProfile = clearProfileStorage();
              setProfile(freshProfile);
              setGame(createNewGame('classic'));
              setScreen('home');
            }}
            onClose={() => setShowSettings(false)}
          />
        )}

        {/* Global Simulated AdMob Rewarded / Interstitial Overlay */}
        <AdOverlay theme={theme} />
      </main>
    </div>
  );
}
