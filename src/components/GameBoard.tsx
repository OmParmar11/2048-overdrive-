import { useEffect, useRef, type CSSProperties } from 'react';
import { Sparkles } from 'lucide-react';
import type { Direction, FloatingText, Particle, PowerUpType, Tile } from '../game/types';
import { getTileStyle, type ThemeDefinition } from '../game/themes';

interface GameBoardProps {
  gridSize: number;
  tiles: Tile[];
  theme: ThemeDefinition;
  activePowerUp: PowerUpType | null;
  swapFirstTileId: number | null;
  isShaking: boolean;
  feverFlash: boolean;
  floatingTexts: FloatingText[];
  particles: Particle[];
  onSwipe: (dir: Direction) => void;
  onTileTap: (tile: Tile) => void;
}

const SWIPE_THRESHOLD = 22;

/**
 * Returns a tile-width-relative font size (`cqw` against the tile container)
 * so 1–6 digit values (including 1024, 2048, 16384) scale smoothly across
 * 4×4 & 5×5 boards and every mobile viewport without ever overflowing.
 */
function getTileFontSize(value: number): string {
  if (value >= 100000) return '18cqw';
  if (value >= 10000) return '21.5cqw';
  if (value >= 1000) return '27cqw';
  if (value >= 100) return '35cqw';
  return '44cqw';
}

export function GameBoard({
  gridSize,
  tiles,
  theme,
  activePowerUp,
  swapFirstTileId,
  isShaking,
  feverFlash,
  floatingTexts,
  particles,
  onSwipe,
  onTileTap,
}: GameBoardProps) {
  const boardRef = useRef<HTMLDivElement>(null);
  const gestureStartRef = useRef<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });

  useEffect(() => {
    const el = boardRef.current;
    if (!el) return;
    const preventScroll = (e: TouchEvent) => {
      if (gestureStartRef.current.active) {
        e.preventDefault();
      }
    };
    el.addEventListener('touchmove', preventScroll, { passive: false });
    return () => el.removeEventListener('touchmove', preventScroll);
  }, []);

  const gapPx = gridSize === 5 ? 7 : 10;
  const padPx = gridSize === 5 ? 9 : 11;
  const bevelPx = gridSize === 5 ? 3 : 4;
  const radiusClass = gridSize === 5 ? 'rounded-xl' : 'rounded-2xl';

  const handleTouchStart = (e: React.TouchEvent) => {
    if (activePowerUp) return;
    if (e.touches.length !== 1) return;
    const t = e.touches[0];
    gestureStartRef.current = { x: t.clientX, y: t.clientY, active: true };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!gestureStartRef.current.active) return;
    gestureStartRef.current.active = false;
    const t = e.changedTouches[0];
    if (!t) return;
    const dx = t.clientX - gestureStartRef.current.x;
    const dy = t.clientY - gestureStartRef.current.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < SWIPE_THRESHOLD) return;
    if (Math.abs(dx) > Math.abs(dy)) {
      onSwipe(dx > 0 ? 'right' : 'left');
    } else {
      onSwipe(dy > 0 ? 'down' : 'up');
    }
  };

  const handleTouchCancel = () => {
    gestureStartRef.current.active = false;
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    if (e.pointerType === 'touch' || activePowerUp) return;
    gestureStartRef.current = { x: e.clientX, y: e.clientY, active: true };
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (e.pointerType === 'touch' || !gestureStartRef.current.active) return;
    gestureStartRef.current.active = false;
    const dx = e.clientX - gestureStartRef.current.x;
    const dy = e.clientY - gestureStartRef.current.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < SWIPE_THRESHOLD) return;
    if (Math.abs(dx) > Math.abs(dy)) {
      onSwipe(dx > 0 ? 'right' : 'left');
    } else {
      onSwipe(dy > 0 ? 'down' : 'up');
    }
  };

  const handlePointerCancel = () => {
    gestureStartRef.current.active = false;
  };

  const renderItems: Array<{ tile: Tile; isGhost: boolean; targetRow: number; targetCol: number }> =
    [];
  for (const tile of tiles) {
    if (tile.mergedFrom) {
      for (const src of tile.mergedFrom) {
        renderItems.push({
          tile: src,
          isGhost: true,
          targetRow: tile.row,
          targetCol: tile.col,
        });
      }
    }
    renderItems.push({
      tile,
      isGhost: false,
      targetRow: tile.row,
      targetCol: tile.col,
    });
  }

  const cellSizeCalc = `calc((100% - ${(gridSize - 1) * gapPx}px) / ${gridSize})`;

  return (
    <div
      ref={boardRef}
      className={`relative aspect-square touch-none select-none overflow-hidden rounded-[24px] border transition-all duration-200 ${
        isShaking ? 'animate-board-shake' : ''
      }`}
      style={{
        width: 'min(100cqw, 100cqh)',
        height: 'min(100cqw, 100cqh)',
        backgroundColor: theme.boardBg,
        borderColor: feverFlash
          ? theme.accentHex
          : activePowerUp
            ? theme.accentHex
            : theme.boardBorder,
        padding: `${padPx}px`,
        boxShadow: feverFlash
          ? `0 0 0 3px ${theme.accentHex}55, inset 0 2px 4px rgba(0,0,0,0.06)`
          : activePowerUp
            ? `0 0 0 2px ${theme.accentHex}66`
            : theme.isDark
              ? 'inset 0 2px 6px rgba(0,0,0,0.35), 0 8px 24px rgba(0,0,0,0.35)'
              : 'inset 0 2px 4px rgba(34,34,34,0.05), 0 6px 18px rgba(34,34,34,0.06)',
      }}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={handleTouchCancel}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerCancel}
      role="region"
      aria-label="2048 game board"
    >
      {/* Fever Flash Overlay */}
      {feverFlash && (
        <div
          className="animate-fever-burst pointer-events-none absolute inset-0 z-30 flex items-center justify-center"
          style={{ backgroundColor: `${theme.accentHex}24` }}
        >
          <div
            className="font-arcade rounded-2xl border-2 px-5 py-2 text-3xl font-extrabold italic tracking-widest shadow-lg"
            style={{
              backgroundColor: theme.textPrimary,
              borderColor: theme.accentHex,
              color: theme.isDark ? '#1A110B' : '#FFFFFF',
            }}
          >
            FEVER! ★ WILD
          </div>
        </div>
      )}

      {/* Inner Grid Stage */}
      <div className="relative h-full w-full">
        {/* Background Empty Slots */}
        <div
          className="grid h-full w-full"
          style={{
            gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))`,
            gridTemplateRows: `repeat(${gridSize}, minmax(0, 1fr))`,
            gap: `${gapPx}px`,
          }}
        >
          {Array.from({ length: gridSize * gridSize }).map((_, idx) => (
            <div
              key={idx}
              className={radiusClass}
              style={{
                backgroundColor: theme.cellBg,
                boxShadow: theme.cellShadow,
              }}
            />
          ))}
        </div>

        {/* Animated Tactile Tiles Layer */}
        <div className="pointer-events-none absolute inset-0">
          {renderItems.map(({ tile, isGhost, targetRow, targetCol }) => {
            const isWildcard = Boolean(tile.isWildcard);
            const isSwapSelected = swapFirstTileId === tile.id;
            const isInteractive = !isGhost && Boolean(activePowerUp);
            const styleSpec = getTileStyle(theme, tile.value);

            const posStyle: CSSProperties = {
              width: cellSizeCalc,
              height: cellSizeCalc,
              containerType: 'inline-size',
              transform: `translate3d(calc(${targetCol} * (100% + ${gapPx}px)), calc(${targetRow} * (100% + ${gapPx}px)), 0)`,
              transition: 'transform 130ms cubic-bezier(0.16, 1, 0.3, 1), opacity 130ms ease',
              zIndex: isGhost ? 10 : isSwapSelected ? 28 : tile.justMerged ? 22 : 18,
              opacity: isGhost ? 0 : 1,
              paddingBottom: `${bevelPx}px`,
            };

            const innerAnimClass = isGhost
              ? ''
              : tile.isNew
                ? 'animate-tile-spawn'
                : tile.justMerged
                  ? 'animate-tile-merge'
                  : '';

            return (
              <div
                key={tile.id}
                style={posStyle}
                className={`absolute top-0 left-0 ${
                  isInteractive ? 'pointer-events-auto cursor-pointer' : 'pointer-events-none'
                }`}
                onClick={
                  isInteractive
                    ? (e) => {
                        e.stopPropagation();
                        onTileTap(tile);
                      }
                    : undefined
                }
              >
                <div
                  className={`relative flex h-full w-full flex-col items-center justify-center overflow-hidden border ${radiusClass} ${innerAnimClass} ${
                    isWildcard ? 'animate-rainbow' : ''
                  } ${
                    activePowerUp === 'hammer' && !isGhost
                      ? 'ring-2 ring-[#C43828] ring-offset-1 ring-offset-transparent transition-transform hover:scale-95'
                      : ''
                  } ${
                    activePowerUp === 'swap' && !isGhost
                      ? isSwapSelected
                        ? 'scale-[1.05] ring-2 ring-[#E27A24]'
                        : 'ring-1 ring-black/25 transition-transform hover:scale-[1.03]'
                      : ''
                  }`}
                  style={
                    isWildcard
                      ? {
                          backgroundImage:
                            'linear-gradient(135deg, #D45B38, #E27A24, #F4C430, #4A9B74, #D45B38)',
                          borderColor: '#FFFFFF',
                          boxShadow: `0 ${bevelPx}px 0 #963E22, 0 ${bevelPx + 3}px 10px rgba(0,0,0,0.16), inset 0 1px 0 rgba(255,255,255,0.45)`,
                        }
                      : {
                          backgroundColor: styleSpec.bg,
                          borderColor: styleSpec.border,
                          borderWidth: tile.value >= 2048 ? '2px' : '1px',
                          boxShadow: `0 ${bevelPx}px 0 ${styleSpec.bevelColor}, 0 ${bevelPx + 2}px 7px rgba(0, 0, 0, ${
                            theme.isDark ? '0.28' : '0.09'
                          }), inset 0 1px 0 rgba(255, 255, 255, ${
                            tile.value === 64 || tile.value >= 4096 ? '0.14' : '0.32'
                          })`,
                        }
                  }
                >
                  {/* Subtle corner accent dot on 256 / 2048+ premium tiles */}
                  {!isWildcard && styleSpec.cornerAccent && (
                    <span
                      className="pointer-events-none absolute top-1.5 right-1.5 h-2 w-2 rounded-full"
                      style={{ backgroundColor: styleSpec.cornerAccent }}
                    />
                  )}

                  {isWildcard ? (
                    <div className="relative z-10 flex flex-col items-center justify-center text-white drop-shadow-sm">
                      <span
                        className="font-display leading-none font-black"
                        style={{ fontSize: '38cqw' }}
                      >
                        ★
                      </span>
                      <span
                        className="mt-0.5 font-extrabold tracking-widest uppercase"
                        style={{ fontSize: '14cqw' }}
                      >
                        WILD
                      </span>
                    </div>
                  ) : (
                    <span
                      className="font-display relative z-10 max-w-full px-1 text-center leading-none font-extrabold whitespace-nowrap tabular-nums tracking-tight"
                      style={{
                        color: styleSpec.text,
                        fontSize: getTileFontSize(tile.value),
                      }}
                    >
                      {tile.value}
                    </span>
                  )}

                  {/* Swap Selected Badge */}
                  {isSwapSelected && (
                    <div
                      className="pointer-events-none absolute top-1 right-1 z-30 flex h-5 w-5 items-center justify-center rounded-full shadow"
                      style={{
                        backgroundColor: theme.accentHex,
                        color: theme.accentTextOnFill,
                      }}
                    >
                      <Sparkles className="h-3 w-3" />
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Particle Burst Layer */}
        <div className="pointer-events-none absolute inset-0 z-30 overflow-visible">
          {particles.map((p) => {
            const leftPct = ((p.col + 0.5) / gridSize) * 100;
            const topPct = ((p.row + 0.5) / gridSize) * 100;
            return (
              <span
                key={p.id}
                className="animate-particle absolute rounded-full"
                style={
                  {
                    left: `${leftPct}%`,
                    top: `${topPct}%`,
                    width: `${p.size}px`,
                    height: `${p.size}px`,
                    backgroundColor: p.color,
                    '--tx': `${p.tx}px`,
                    '--ty': `${p.ty}px`,
                  } as CSSProperties
                }
              />
            );
          })}
        </div>

        {/* Floating Score & Combo Popups Layer */}
        <div className="pointer-events-none absolute inset-0 z-40 overflow-visible">
          {floatingTexts.map((ft) => {
            const leftPct = ((ft.col + 0.5) / gridSize) * 100;
            const topPct = ((ft.row + 0.45) / gridSize) * 100;

            const badgeBg =
              ft.tone === 'combo'
                ? '#E27A24'
                : ft.tone === 'time'
                  ? '#2F855A'
                  : ft.tone === 'wildcard'
                    ? '#D45B38'
                    : theme.isDark
                      ? '#F5ECE0'
                      : '#222222';

            const badgeText =
              ft.tone === 'score' && theme.isDark ? '#1A110B' : '#FFFFFF';

            return (
              <div
                key={ft.id}
                className="animate-float-score absolute flex flex-col items-center whitespace-nowrap"
                style={{ left: `${leftPct}%`, top: `${topPct}%` }}
              >
                <div
                  className="font-display rounded-full px-2.5 py-0.5 text-sm font-black tabular-nums shadow-md"
                  style={{ backgroundColor: badgeBg, color: badgeText }}
                >
                  {ft.text}
                </div>
                {ft.subtext && (
                  <div
                    className="font-arcade mt-0.5 text-xs font-extrabold tracking-wider uppercase"
                    style={{
                      color: theme.accentHex,
                      textShadow: theme.isDark
                        ? '0 1px 4px rgba(0,0,0,0.85)'
                        : '0 1px 0 rgba(255,255,255,0.9)',
                    }}
                  >
                    {ft.subtext}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
