import type {
  Direction,
  GameMode,
  GameSnapshot,
  GameState,
  MoveOutcome,
  Tile,
} from './types';

export const FEVER_THRESHOLD = 4; // 4 consecutive merge swipes trigger 100% FEVER!
export const BLITZ_START_SECONDS = 60; // 60-second Time Attack
export const BLITZ_BONUS_THRESHOLD = 64; // Merging 64 or higher grants bonus time
export const BLITZ_BONUS_SECONDS = 3; // +3 seconds per 64+ merge
export const BLITZ_REVIVE_SECONDS = 15; // Watch Ad for +15 Seconds revive
const MAX_UNDO_HISTORY = 20;

export function getGridSizeForMode(mode: GameMode): number {
  return mode === 'zen' ? 5 : 4;
}

function cloneTilesForSnapshot(tiles: Tile[]): Tile[] {
  return tiles.map((t) => ({
    id: t.id,
    value: t.value,
    row: t.row,
    col: t.col,
    isWildcard: t.isWildcard,
  }));
}

function getEmptyCells(tiles: Tile[], gridSize: number): Array<{ row: number; col: number }> {
  const occupied = new Set<string>();
  for (const t of tiles) {
    occupied.add(`${t.row},${t.col}`);
  }
  const empty: Array<{ row: number; col: number }> = [];
  for (let r = 0; r < gridSize; r++) {
    for (let c = 0; c < gridSize; c++) {
      if (!occupied.has(`${r},${c}`)) {
        empty.push({ row: r, col: c });
      }
    }
  }
  return empty;
}

function spawnTile(
  tiles: Tile[],
  gridSize: number,
  nextTileId: number,
  forceWildcard = false
): { tile: Tile | null; nextId: number } {
  const empty = getEmptyCells(tiles, gridSize);
  if (empty.length === 0) {
    return { tile: null, nextId: nextTileId };
  }
  const cell = empty[Math.floor(Math.random() * empty.length)];
  const tile: Tile = forceWildcard
    ? {
        id: nextTileId,
        value: 0,
        row: cell.row,
        col: cell.col,
        isWildcard: true,
        isNew: true,
      }
    : {
        id: nextTileId,
        value: Math.random() < 0.9 ? 2 : 4,
        row: cell.row,
        col: cell.col,
        isWildcard: false,
        isNew: true,
      };
  return { tile, nextId: nextTileId + 1 };
}

export function createNewGame(mode: GameMode): GameState {
  const gridSize = getGridSizeForMode(mode);
  let nextId = 1;
  const tiles: Tile[] = [];

  for (let i = 0; i < 2; i++) {
    const spawned = spawnTile(tiles, gridSize, nextId, false);
    if (spawned.tile) {
      tiles.push(spawned.tile);
      nextId = spawned.nextId;
    }
  }

  return {
    mode,
    gridSize,
    tiles,
    score: 0,
    feverStreak: 0,
    moveCount: 0,
    timeLeft: mode === 'blitz' ? BLITZ_START_SECONDS : null,
    powerUps: { undo: 1, hammer: 1, swap: 1 },
    history: [],
    isGameOver: false,
    gameOverReason: undefined,
    won2048: false,
    hasRevived: false,
    nextTileId: nextId,
  };
}

function canTilesMerge(a: Tile, b: Tile): boolean {
  if (a.isWildcard || b.isWildcard) return true;
  return a.value === b.value;
}

function computeMergedValue(a: Tile, b: Tile): number {
  if (a.isWildcard && b.isWildcard) {
    return 16;
  }
  if (a.isWildcard) {
    return b.value * 2;
  }
  if (b.isWildcard) {
    return a.value * 2;
  }
  return a.value * 2;
}

export function hasValidMoves(tiles: Tile[], gridSize: number): boolean {
  if (tiles.length < gridSize * gridSize) {
    return true;
  }

  const grid: Array<Array<Tile | null>> = Array.from({ length: gridSize }, () =>
    Array<Tile | null>(gridSize).fill(null)
  );
  for (const t of tiles) {
    grid[t.row][t.col] = t;
  }

  for (let r = 0; r < gridSize; r++) {
    for (let c = 0; c < gridSize; c++) {
      const tile = grid[r][c];
      if (!tile) continue;
      if (r + 1 < gridSize) {
        const down = grid[r + 1][c];
        if (down && canTilesMerge(tile, down)) return true;
      }
      if (c + 1 < gridSize) {
        const right = grid[r][c + 1];
        if (right && canTilesMerge(tile, right)) return true;
      }
    }
  }
  return false;
}

/** Slides a single 1D line of length `gridSize` toward index 0 */
function processLine(
  cells: Array<Tile | null>,
  nextTileIdRef: { current: number }
): {
  result: Array<Tile | null>;
  moved: boolean;
  merges: Array<{ index: number; value: number; wasWildcard: boolean }>;
} {
  const len = cells.length;
  const result: Array<Tile | null> = Array<Tile | null>(len).fill(null);
  const merges: Array<{ index: number; value: number; wasWildcard: boolean }> = [];
  let moved = false;

  const nonEmpty: Array<{ tile: Tile; origIdx: number }> = [];
  for (let i = 0; i < len; i++) {
    if (cells[i]) {
      nonEmpty.push({ tile: cells[i]!, origIdx: i });
    }
  }

  let writeIdx = 0;
  let i = 0;
  while (i < nonEmpty.length) {
    const curr = nonEmpty[i];
    const next = i + 1 < nonEmpty.length ? nonEmpty[i + 1] : null;

    if (next && canTilesMerge(curr.tile, next.tile)) {
      const mergedValue = computeMergedValue(curr.tile, next.tile);
      const wasWildcard = Boolean(curr.tile.isWildcard || next.tile.isWildcard);
      const mergedTile: Tile = {
        id: nextTileIdRef.current++,
        value: mergedValue,
        row: 0,
        col: 0,
        isWildcard: false,
        isNew: false,
        justMerged: true,
        mergedFrom: [
          { ...curr.tile, isNew: false, justMerged: false, mergedFrom: undefined },
          { ...next.tile, isNew: false, justMerged: false, mergedFrom: undefined },
        ],
      };
      result[writeIdx] = mergedTile;
      merges.push({ index: writeIdx, value: mergedValue, wasWildcard });
      moved = true;
      writeIdx++;
      i += 2;
    } else {
      if (curr.origIdx !== writeIdx) {
        moved = true;
      }
      result[writeIdx] = {
        ...curr.tile,
        isNew: false,
        justMerged: false,
        mergedFrom: undefined,
      };
      writeIdx++;
      i += 1;
    }
  }

  return { result, moved, merges };
}

export function applyMove(state: GameState, direction: Direction): MoveOutcome {
  if (state.isGameOver) {
    return {
      moved: false,
      nextState: state,
      scoreGained: 0,
      merges: [],
      feverTriggered: false,
      highestMergeValue: 0,
      bonusSeconds: 0,
      bonusMergeCells: [],
      reached2048Now: false,
    };
  }

  const { gridSize } = state;
  const grid: Array<Array<Tile | null>> = Array.from({ length: gridSize }, () =>
    Array<Tile | null>(gridSize).fill(null)
  );
  for (const tile of state.tiles) {
    grid[tile.row][tile.col] = tile;
  }

  const nextIdRef = { current: state.nextTileId };
  const newTiles: Tile[] = [];
  const allMerges: Array<{ row: number; col: number; value: number; wasWildcard: boolean }> = [];
  let anyMoved = false;

  for (let lineIdx = 0; lineIdx < gridSize; lineIdx++) {
    const lineCells: Array<Tile | null> = [];
    for (let step = 0; step < gridSize; step++) {
      let r = 0;
      let c = 0;
      if (direction === 'left') {
        r = lineIdx;
        c = step;
      } else if (direction === 'right') {
        r = lineIdx;
        c = gridSize - 1 - step;
      } else if (direction === 'up') {
        r = step;
        c = lineIdx;
      } else {
        r = gridSize - 1 - step;
        c = lineIdx;
      }
      lineCells.push(grid[r][c]);
    }

    const { result, moved, merges } = processLine(lineCells, nextIdRef);
    if (moved) anyMoved = true;

    for (let step = 0; step < gridSize; step++) {
      const tile = result[step];
      if (!tile) continue;
      let r = 0;
      let c = 0;
      if (direction === 'left') {
        r = lineIdx;
        c = step;
      } else if (direction === 'right') {
        r = lineIdx;
        c = gridSize - 1 - step;
      } else if (direction === 'up') {
        r = step;
        c = lineIdx;
      } else {
        r = gridSize - 1 - step;
        c = lineIdx;
      }
      tile.row = r;
      tile.col = c;
      newTiles.push(tile);
    }

    for (const m of merges) {
      let r = 0;
      let c = 0;
      if (direction === 'left') {
        r = lineIdx;
        c = m.index;
      } else if (direction === 'right') {
        r = lineIdx;
        c = gridSize - 1 - m.index;
      } else if (direction === 'up') {
        r = m.index;
        c = lineIdx;
      } else {
        r = gridSize - 1 - m.index;
        c = lineIdx;
      }
      allMerges.push({ row: r, col: c, value: m.value, wasWildcard: m.wasWildcard });
    }
  }

  if (!anyMoved) {
    return {
      moved: false,
      nextState: state,
      scoreGained: 0,
      merges: [],
      feverTriggered: false,
      highestMergeValue: 0,
      bonusSeconds: 0,
      bonusMergeCells: [],
      reached2048Now: false,
    };
  }

  // Save snapshot for Undo before mutating
  const snapshot: GameSnapshot = {
    tiles: cloneTilesForSnapshot(state.tiles),
    score: state.score,
    feverStreak: state.feverStreak,
    moveCount: state.moveCount,
    timeLeft: state.timeLeft,
    won2048: state.won2048,
  };
  const nextHistory = [...state.history.slice(-(MAX_UNDO_HISTORY - 1)), snapshot];

  // Score calculation (with combo bonus for multi-merge swipes)
  const baseScoreGained = allMerges.reduce((sum, m) => sum + m.value, 0);
  const comboMultiplier = allMerges.length >= 3 ? 1.5 : allMerges.length === 2 ? 1.25 : 1;
  const scoreGained = Math.round(baseScoreGained * comboMultiplier);
  const highestMergeValue = allMerges.reduce((max, m) => Math.max(max, m.value), 0);

  // Blitz Mode: merging tiles of 64 or higher adds +3 bonus seconds each
  let bonusSeconds = 0;
  const bonusMergeCells: Array<{ row: number; col: number }> = [];
  if (state.mode === 'blitz' && state.timeLeft !== null) {
    for (const m of allMerges) {
      if (m.value >= BLITZ_BONUS_THRESHOLD) {
        bonusSeconds += BLITZ_BONUS_SECONDS;
        bonusMergeCells.push({ row: m.row, col: m.col });
      }
    }
  }

  // Fever Bar progression
  let nextFeverStreak = allMerges.length > 0 ? state.feverStreak + 1 : 0;
  let feverTriggered = false;
  if (nextFeverStreak >= FEVER_THRESHOLD) {
    feverTriggered = true;
    nextFeverStreak = 0;
  }

  // Spawn next tile (Rainbow Wildcard if FEVER just triggered!)
  const spawned = spawnTile(newTiles, gridSize, nextIdRef.current, feverTriggered);
  if (spawned.tile) {
    newTiles.push(spawned.tile);
    nextIdRef.current = spawned.nextId;
  }

  const nextMoveCount = state.moveCount + 1;
  const nextTimeLeft =
    state.timeLeft !== null ? state.timeLeft + bonusSeconds : null;

  const reached2048Now = !state.won2048 && newTiles.some((t) => t.value >= 2048);
  const noMoves = !hasValidMoves(newTiles, gridSize);

  const nextState: GameState = {
    ...state,
    tiles: newTiles,
    score: state.score + scoreGained,
    feverStreak: nextFeverStreak,
    moveCount: nextMoveCount,
    timeLeft: nextTimeLeft,
    history: nextHistory,
    isGameOver: noMoves,
    gameOverReason: noMoves ? 'no_moves' : undefined,
    won2048: state.won2048 || reached2048Now,
    nextTileId: nextIdRef.current,
  };

  return {
    moved: true,
    nextState,
    scoreGained,
    merges: allMerges,
    feverTriggered,
    highestMergeValue,
    bonusSeconds,
    bonusMergeCells,
    reached2048Now,
  };
}

export function applyUndo(state: GameState): GameState | null {
  if (state.powerUps.undo <= 0 || state.history.length === 0) return null;
  const prev = state.history[state.history.length - 1];
  // In Blitz Mode, never rewind elapsed clock time AND strip any +3s bonus earned on the undone move
  const restoredTimeLeft =
    state.timeLeft !== null && typeof prev.timeLeft === 'number'
      ? Math.min(state.timeLeft, prev.timeLeft)
      : state.timeLeft;
  return {
    ...state,
    tiles: cloneTilesForSnapshot(prev.tiles),
    score: prev.score,
    feverStreak: prev.feverStreak,
    moveCount: prev.moveCount,
    timeLeft: restoredTimeLeft,
    won2048: prev.won2048,
    history: state.history.slice(0, -1),
    powerUps: { ...state.powerUps, undo: state.powerUps.undo - 1 },
    isGameOver: false,
    gameOverReason: undefined,
  };
}

export function applyHammer(
  state: GameState,
  tileId: number
): { nextState: GameState; removed: Tile } | null {
  if (state.powerUps.hammer <= 0) return null;
  const target = state.tiles.find((t) => t.id === tileId);
  if (!target) return null;

  let remaining: Tile[] = state.tiles
    .filter((t) => t.id !== tileId)
    .map((t) => ({ ...t, isNew: false, justMerged: false, mergedFrom: undefined }));

  let nextTileId = state.nextTileId;
  if (remaining.length === 0) {
    const spawned = spawnTile(remaining, state.gridSize, nextTileId, false);
    if (spawned.tile) {
      remaining = [spawned.tile];
      nextTileId = spawned.nextId;
    }
  }

  const noMoves = !hasValidMoves(remaining, state.gridSize);

  return {
    removed: target,
    nextState: {
      ...state,
      tiles: remaining,
      nextTileId,
      // Clear pre-hammer history so Undo cannot restore the destroyed tile while keeping Hammer spent
      history: [],
      powerUps: { ...state.powerUps, hammer: state.powerUps.hammer - 1 },
      isGameOver: noMoves,
      gameOverReason: noMoves ? 'no_moves' : undefined,
    },
  };
}

export function applySwap(
  state: GameState,
  tileIdA: number,
  tileIdB: number
): GameState | null {
  if (state.powerUps.swap <= 0 || tileIdA === tileIdB) return null;
  const tileA = state.tiles.find((t) => t.id === tileIdA);
  const tileB = state.tiles.find((t) => t.id === tileIdB);
  if (!tileA || !tileB) return null;

  const swappedTiles = state.tiles.map((t) => {
    const base = { ...t, isNew: false, justMerged: false, mergedFrom: undefined };
    if (t.id === tileIdA) {
      return { ...base, row: tileB.row, col: tileB.col };
    }
    if (t.id === tileIdB) {
      return { ...base, row: tileA.row, col: tileA.col };
    }
    return base;
  });

  const noMoves = !hasValidMoves(swappedTiles, state.gridSize);

  return {
    ...state,
    tiles: swappedTiles,
    // Clear pre-swap history so Undo cannot desync board positions from spent Swap
    history: [],
    powerUps: { ...state.powerUps, swap: state.powerUps.swap - 1 },
    isGameOver: noMoves,
    gameOverReason: noMoves ? 'no_moves' : undefined,
  };
}

/**
 * Second-chance revive:
 * - In Blitz Mode when time runs out: adds +15 seconds to the clock (and clears 2s/4s if board was also jammed).
 * - When no moves remain: blasts all 2s & 4s (or the 2 lowest-value tiles if none exist).
 */
export function applyRevive(state: GameState): {
  nextState: GameState;
  blasted: Tile[];
  addedSeconds: number;
} {
  if (state.mode === 'blitz' && state.gameOverReason === 'time_up') {
    const boardStuck = !hasValidMoves(state.tiles, state.gridSize);
    if (!boardStuck) {
      return {
        blasted: [],
        addedSeconds: BLITZ_REVIVE_SECONDS,
        nextState: {
          ...state,
          timeLeft: (state.timeLeft ?? 0) + BLITZ_REVIVE_SECONDS,
          history: [],
          isGameOver: false,
          gameOverReason: undefined,
          hasRevived: true,
        },
      };
    }
  }

  const twosAndFours = state.tiles.filter(
    (t) => !t.isWildcard && (t.value === 2 || t.value === 4)
  );
  const toBlastIds = new Set(twosAndFours.map((t) => t.id));

  if (toBlastIds.size === 0) {
    const sorted = [...state.tiles]
      .filter((t) => !t.isWildcard)
      .sort((a, b) => a.value - b.value);
    for (const t of sorted.slice(0, 2)) {
      toBlastIds.add(t.id);
    }
  }

  const blasted = state.tiles.filter((t) => toBlastIds.has(t.id));
  let remaining: Tile[] = state.tiles
    .filter((t) => !toBlastIds.has(t.id))
    .map((t) => ({
      ...t,
      isNew: false,
      justMerged: false,
      mergedFrom: undefined,
    }));

  let nextTileId = state.nextTileId;
  if (remaining.length === 0) {
    const spawned = spawnTile(remaining, state.gridSize, nextTileId, false);
    if (spawned.tile) {
      remaining = [spawned.tile];
      nextTileId = spawned.nextId;
    }
  }

  let addedSeconds = 0;
  if (state.mode === 'blitz' && state.timeLeft !== null) {
    if (state.timeLeft <= 0) {
      addedSeconds = BLITZ_REVIVE_SECONDS;
    } else if (state.timeLeft < 10) {
      // Guarantee at least 10 seconds after a no-moves revive in Blitz so the player isn't timed out immediately
      addedSeconds = 10 - state.timeLeft;
    }
  }

  const noMoves = !hasValidMoves(remaining, state.gridSize);

  return {
    blasted,
    addedSeconds,
    nextState: {
      ...state,
      tiles: remaining,
      timeLeft:
        state.timeLeft !== null ? state.timeLeft + addedSeconds : null,
      history: [],
      nextTileId,
      isGameOver: noMoves,
      gameOverReason: noMoves ? 'no_moves' : undefined,
      hasRevived: true,
    },
  };
}

export function getHighestTileValue(tiles: Tile[]): number {
  return tiles.reduce((max, t) => Math.max(max, t.value), 0);
}
