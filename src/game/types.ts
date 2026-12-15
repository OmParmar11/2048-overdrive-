export type GameMode = 'classic' | 'zen' | 'blitz';

export type ThemeId =
  | 'tactile_light'
  | 'cozy_espresso'
  | 'cyber_neon'
  | 'midnight_gold'
  | 'emerald_glass'
  | 'sakura_sunset';

export type Direction = 'up' | 'down' | 'left' | 'right';

export type PowerUpType = 'undo' | 'hammer' | 'swap';

export type Screen = 'home' | 'play';

export type GameOverReason = 'no_moves' | 'time_up';

export interface Tile {
  id: number;
  value: number; // 0 when isWildcard is true
  row: number;
  col: number;
  isWildcard?: boolean;
  isNew?: boolean;
  justMerged?: boolean;
  mergedFrom?: Tile[];
}

export interface PowerUpCounts {
  undo: number;
  hammer: number;
  swap: number;
}

export interface GameSnapshot {
  tiles: Tile[];
  score: number;
  feverStreak: number;
  moveCount: number;
  timeLeft: number | null;
  won2048: boolean;
}

export interface GameState {
  mode: GameMode;
  gridSize: number;
  tiles: Tile[];
  score: number;
  feverStreak: number; // 0 to FEVER_THRESHOLD (4)
  moveCount: number;
  timeLeft: number | null; // Seconds remaining in Blitz Mode, null in Classic/Zen
  powerUps: PowerUpCounts;
  history: GameSnapshot[];
  isGameOver: boolean;
  gameOverReason?: GameOverReason;
  won2048: boolean;
  hasRevived: boolean;
  nextTileId: number;
}

export interface FloatingText {
  id: string;
  text: string;
  subtext?: string;
  row: number;
  col: number;
  tone: 'score' | 'combo' | 'fever' | 'time' | 'wildcard';
}

export interface Particle {
  id: string;
  row: number;
  col: number;
  tx: number;
  ty: number;
  color: string;
  size: number;
}

export interface SettingsState {
  soundEnabled: boolean;
  hapticsEnabled: boolean;
}

export interface PlayerProfile {
  nickname: string;
  selectedMode: GameMode;
  activeTheme: ThemeId;
  unlockedThemes: ThemeId[];
  adsWatchedForEspresso: number; // 0 to 2
  themeAdProgress: Record<ThemeId, number>;
  highScores: Record<GameMode, number>;
  settings: SettingsState;
  savedGames: Partial<Record<GameMode, GameState>>;
}

export interface MoveOutcome {
  moved: boolean;
  nextState: GameState;
  scoreGained: number;
  merges: Array<{
    row: number;
    col: number;
    value: number;
    wasWildcard: boolean;
  }>;
  feverTriggered: boolean;
  highestMergeValue: number;
  bonusSeconds: number;
  bonusMergeCells: Array<{ row: number; col: number }>;
  reached2048Now: boolean;
}
