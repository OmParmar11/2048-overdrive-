import { ArrowLeftRight, Flame, Hammer, Move, Timer, Undo2, X } from 'lucide-react';
import type { ThemeDefinition } from '../game/themes';
import { soundService } from '../services/soundService';

interface HowToPlayModalProps {
  theme: ThemeDefinition;
  onClose: () => void;
}

export function HowToPlayModal({ theme, onClose }: HowToPlayModalProps) {
  const rules = [
    {
      icon: Move,
      color: theme.accentHex,
      title: 'Swipe & Merge',
      body: 'Swipe in any direction to slide tiles across the board. Matching numbers collide and double—aim for 2048 and beyond.',
    },
    {
      icon: Flame,
      color: '#D45B38',
      title: 'Fever Mode & ★ Wildcard',
      body: 'Merge on 4 consecutive swipes to fill the Fever Bar to 100%. The next tile spawns as a Wildcard (★) that merges with ANY tile to double its value.',
    },
    {
      icon: Timer,
      color: '#2F855A',
      title: 'Blitz Mode (60s Time Attack)',
      body: 'Race against a 60-second clock! Every merge of 64 or higher adds +3 bonus seconds. Run out of time? Watch a quick ad for +15 seconds.',
    },
    {
      icon: Hammer,
      color: '#9B382A',
      title: 'Tactical Power-Ups',
      body: 'Start every run with 1 free Undo, Hammer (shatter any tile), and Swap (trade any two tiles). Out of charges? Watch a quick ad for +2 uses.',
    },
  ];

  return (
    <div
      className="absolute inset-0 z-40 flex items-center justify-center bg-black/55 px-4 backdrop-blur-sm"
      style={{
        paddingTop: 'calc(env(safe-area-inset-top, 0px) + 12px)',
        paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 12px)',
      }}
      role="dialog"
      aria-modal="true"
      aria-label="How to Play"
      onClick={onClose}
    >
      <div
        className="flex max-h-full w-full max-w-[400px] flex-col overflow-hidden rounded-3xl border shadow-2xl"
        style={{
          backgroundColor: theme.modalBg,
          borderColor: theme.modalBorder,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="flex items-center justify-between border-b px-5 py-4"
          style={{ borderColor: theme.modalBorder }}
        >
          <h2
            className="font-display text-lg font-extrabold"
            style={{ color: theme.textPrimary }}
          >
            How to Play
          </h2>
          <button
            type="button"
            onClick={() => {
              soundService.playButton();
              onClose();
            }}
            className="flex h-10 w-10 items-center justify-center rounded-xl border transition-transform active:scale-95"
            style={{
              backgroundColor: theme.modalSubBg,
              borderColor: theme.modalBorder,
              color: theme.textPrimary,
            }}
            aria-label="Close how to play"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-2.5 overflow-y-auto p-4">
          {rules.map((r) => {
            const Icon = r.icon;
            return (
              <div
                key={r.title}
                className="flex items-start gap-3 rounded-2xl border p-3"
                style={{
                  backgroundColor: theme.modalSubBg,
                  borderColor: theme.modalBorder,
                }}
              >
                <div
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
                  style={{
                    backgroundColor: theme.canvasBg,
                    color: r.color,
                  }}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <h3
                    className="font-display text-sm font-extrabold"
                    style={{ color: theme.textPrimary }}
                  >
                    {r.title}
                  </h3>
                  <p
                    className="mt-0.5 text-xs leading-relaxed"
                    style={{ color: theme.textSecondary }}
                  >
                    {r.body}
                  </p>
                </div>
              </div>
            );
          })}

          <div
            className="flex items-center justify-around rounded-2xl border px-3 py-2.5 text-[11px] font-bold"
            style={{
              backgroundColor: theme.modalSubBg,
              borderColor: theme.modalBorder,
              color: theme.textPrimary,
            }}
          >
            <span className="flex items-center gap-1.5">
              <Undo2 className="h-3.5 w-3.5" style={{ color: theme.accentHex }} /> Undo
            </span>
            <span className="flex items-center gap-1.5">
              <Hammer className="h-3.5 w-3.5" style={{ color: '#C43828' }} /> Shatter
            </span>
            <span className="flex items-center gap-1.5">
              <ArrowLeftRight className="h-3.5 w-3.5" style={{ color: theme.accentHex }} />{' '}
              Swap 2
            </span>
          </div>
        </div>

        <div className="border-t p-4" style={{ borderColor: theme.modalBorder }}>
          <button
            type="button"
            onClick={() => {
              soundService.playButton();
              onClose();
            }}
            className="font-display min-h-[46px] w-full rounded-2xl text-sm font-extrabold transition-all active:translate-y-[2px]"
            style={{
              backgroundColor: theme.primaryBtnBg,
              color: theme.primaryBtnText,
              boxShadow: `0 4px 0 ${theme.primaryBtnBevel}`,
            }}
          >
            Got It
          </button>
        </div>
      </div>
    </div>
  );
}
