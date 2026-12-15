import type { GameMode, GameState, PlayerProfile, ThemeId } from '../game/types';

const STORAGE_KEY = 'overdrive_2048_profile_v2';
const ESPRESSO_ADS_KEY = 'adsWatchedForEspresso';

const ALL_THEMES: ThemeId[] = [
  'tactile_light',
  'cozy_espresso',
  'cyber_neon',
  'midnight_gold',
  'emerald_glass',
  'sakura_sunset',
];

function createDefaultAdProgress(): Record<ThemeId, number> {
  return {
    tactile_light: 0,
    cozy_espresso: 0,
    cyber_neon: 0,
    midnight_gold: 0,
    emerald_glass: 0,
    sakura_sunset: 0,
  };
}

export function createDefaultProfile(): PlayerProfile {
  return {
    nickname: 'Player 1',
    selectedMode: 'classic',
    activeTheme: 'tactile_light',
    unlockedThemes: ['tactile_light', 'cyber_neon'],
    adsWatchedForEspresso: 0,
    themeAdProgress: createDefaultAdProgress(),
    highScores: {
      classic: 0,
      zen: 0,
      blitz: 0,
    },
    settings: {
      soundEnabled: true,
      hapticsEnabled: true,
    },
    savedGames: {},
  };
}

function isValidMode(value: unknown): value is GameMode {
  return value === 'classic' || value === 'zen' || value === 'blitz';
}

function isValidTheme(value: unknown): value is ThemeId {
  return ALL_THEMES.includes(value as ThemeId);
}

function sanitizeSavedGame(raw: unknown): GameState | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const g = raw as Partial<GameState>;
  if (!isValidMode(g.mode) || !Array.isArray(g.tiles) || typeof g.gridSize !== 'number') {
    return undefined;
  }
  const timeLeft =
    g.mode === 'blitz'
      ? typeof g.timeLeft === 'number' && Number.isFinite(g.timeLeft)
        ? Math.max(0, Math.floor(g.timeLeft))
        : 60
      : null;

  const isTimedOutBlitz = g.mode === 'blitz' && timeLeft !== null && timeLeft <= 0;

  const sanitizedHistory = Array.isArray(g.history)
    ? g.history
        .filter((snap) => snap && typeof snap === 'object' && Array.isArray(snap.tiles))
        .map((snap) => ({
          tiles: snap.tiles.map((t) => ({
            id: Number(t.id) || 1,
            value: Number(t.value) || 0,
            row: Number(t.row) || 0,
            col: Number(t.col) || 0,
            isWildcard: Boolean(t.isWildcard),
          })),
          score: Number(snap.score) || 0,
          feverStreak: Number(snap.feverStreak) || 0,
          moveCount: Number(snap.moveCount) || 0,
          timeLeft:
            g.mode === 'blitz'
              ? typeof snap.timeLeft === 'number' && Number.isFinite(snap.timeLeft)
                ? Math.max(0, Math.floor(snap.timeLeft))
                : null
              : null,
          won2048: Boolean(snap.won2048),
        }))
    : [];

  return {
    mode: g.mode,
    gridSize: g.gridSize,
    tiles: g.tiles.map((t) => ({
      id: Number(t.id) || 1,
      value: Number(t.value) || 0,
      row: Number(t.row) || 0,
      col: Number(t.col) || 0,
      isWildcard: Boolean(t.isWildcard),
    })),
    score: Number(g.score) || 0,
    feverStreak: Number(g.feverStreak) || 0,
    moveCount: Number(g.moveCount) || 0,
    timeLeft,
    powerUps: {
      undo: typeof g.powerUps?.undo === 'number' ? Math.max(0, g.powerUps.undo) : 1,
      hammer: typeof g.powerUps?.hammer === 'number' ? Math.max(0, g.powerUps.hammer) : 1,
      swap: typeof g.powerUps?.swap === 'number' ? Math.max(0, g.powerUps.swap) : 1,
    },
    history: sanitizedHistory,
    isGameOver: Boolean(g.isGameOver) || isTimedOutBlitz,
    gameOverReason: isTimedOutBlitz
      ? 'time_up'
      : g.gameOverReason === 'time_up' || g.gameOverReason === 'no_moves'
        ? g.gameOverReason
        : undefined,
    won2048: Boolean(g.won2048),
    hasRevived: Boolean(g.hasRevived),
    nextTileId: Number(g.nextTileId) || 100,
  };
}

export function loadProfile(): PlayerProfile {
  const defaults = createDefaultProfile();
  if (typeof window === 'undefined') return defaults;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const legacyRaw = !raw ? window.localStorage.getItem('overdrive_2048_profile_v1') : null;
    const sourceRaw = raw ?? legacyRaw;
    const storedEspressoAds = Number(window.localStorage.getItem(ESPRESSO_ADS_KEY)) || 0;

    if (!sourceRaw) {
      const adsCount = Math.min(2, Math.max(0, storedEspressoAds));
      const adProg = createDefaultAdProgress();
      adProg.cozy_espresso = adsCount;
      return {
        ...defaults,
        adsWatchedForEspresso: adsCount,
        themeAdProgress: adProg,
        unlockedThemes:
          adsCount >= 2
            ? ['tactile_light', 'cyber_neon', 'cozy_espresso']
            : ['tactile_light', 'cyber_neon'],
      };
    }

    const parsed = JSON.parse(sourceRaw) as Partial<PlayerProfile>;
    const rawProg = (parsed.themeAdProgress ?? {}) as Partial<Record<ThemeId, number>>;

    const adsWatchedForEspresso = Math.min(
      2,
      Math.max(
        0,
        typeof parsed.adsWatchedForEspresso === 'number'
          ? parsed.adsWatchedForEspresso
          : typeof rawProg.cozy_espresso === 'number'
            ? rawProg.cozy_espresso
            : storedEspressoAds
      )
    );

    const themeAdProgress: Record<ThemeId, number> = {
      tactile_light: 0,
      cozy_espresso: adsWatchedForEspresso,
      cyber_neon: 0,
      midnight_gold: Math.min(2, Math.max(0, Number(rawProg.midnight_gold) || 0)),
      emerald_glass: Math.min(2, Math.max(0, Number(rawProg.emerald_glass) || 0)),
      sakura_sunset: Math.min(2, Math.max(0, Number(rawProg.sakura_sunset) || 0)),
    };

    const unlockedSet = new Set<ThemeId>(['tactile_light', 'cyber_neon']);
    if (Array.isArray(parsed.unlockedThemes)) {
      for (const id of parsed.unlockedThemes) {
        if (isValidTheme(id)) unlockedSet.add(id);
      }
    }
    if (themeAdProgress.cozy_espresso >= 2) unlockedSet.add('cozy_espresso');
    if (themeAdProgress.midnight_gold >= 2) unlockedSet.add('midnight_gold');
    if (themeAdProgress.emerald_glass >= 2) unlockedSet.add('emerald_glass');
    if (themeAdProgress.sakura_sunset >= 2) unlockedSet.add('sakura_sunset');
    const unlockedThemes = Array.from(unlockedSet);

    const activeTheme: ThemeId =
      isValidTheme(parsed.activeTheme) && unlockedThemes.includes(parsed.activeTheme)
        ? parsed.activeTheme
        : 'tactile_light';

    const savedGames: Partial<Record<GameMode, GameState>> = {};
    if (parsed.savedGames && typeof parsed.savedGames === 'object') {
      (['classic', 'zen', 'blitz'] as GameMode[]).forEach((mode) => {
        const clean = sanitizeSavedGame(parsed.savedGames?.[mode]);
        if (clean && !clean.isGameOver) {
          savedGames[mode] = clean;
        }
      });
    }

    return {
      nickname:
        typeof parsed.nickname === 'string' && parsed.nickname.trim().length > 0
          ? parsed.nickname.trim().slice(0, 16)
          : defaults.nickname,
      selectedMode: isValidMode(parsed.selectedMode) ? parsed.selectedMode : 'classic',
      activeTheme,
      unlockedThemes,
      adsWatchedForEspresso,
      themeAdProgress,
      highScores: {
        classic: Number(parsed.highScores?.classic) || 0,
        zen: Number(parsed.highScores?.zen) || 0,
        blitz: Number(parsed.highScores?.blitz) || 0,
      },
      settings: {
        soundEnabled:
          typeof parsed.settings?.soundEnabled === 'boolean'
            ? parsed.settings.soundEnabled
            : true,
        hapticsEnabled:
          typeof parsed.settings?.hapticsEnabled === 'boolean'
            ? parsed.settings.hapticsEnabled
            : true,
      },
      savedGames,
    };
  } catch {
    return defaults;
  }
}

export function saveProfile(profile: PlayerProfile): void {
  if (typeof window === 'undefined') return;
  try {
    const cleanedSavedGames: Partial<Record<GameMode, GameState>> = {};
    (['classic', 'zen', 'blitz'] as GameMode[]).forEach((mode) => {
      const game = profile.savedGames[mode];
      if (game && !game.isGameOver) {
        cleanedSavedGames[mode] = {
          ...game,
          tiles: game.tiles.map((t) => ({
            id: t.id,
            value: t.value,
            row: t.row,
            col: t.col,
            isWildcard: t.isWildcard,
          })),
        };
      }
    });

    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        ...profile,
        savedGames: cleanedSavedGames,
      })
    );
    window.localStorage.setItem(
      ESPRESSO_ADS_KEY,
      String(profile.adsWatchedForEspresso)
    );
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function clearProfileStorage(): PlayerProfile {
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
      window.localStorage.removeItem('overdrive_2048_profile_v1');
      window.localStorage.removeItem(ESPRESSO_ADS_KEY);
    } catch {
      // ignore
    }
  }
  return createDefaultProfile();
}
