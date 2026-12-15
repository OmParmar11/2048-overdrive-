import type { ThemeDefinition } from '../game/themes';

interface OverdriveLogoProps {
  theme: ThemeDefinition;
}

export function OverdriveLogo({ theme }: OverdriveLogoProps) {
  return (
    <div
      className="relative flex flex-col items-center select-none"
      role="img"
      aria-label="2048: FEVER"
    >
      {/* Bold Matte Primary 2048 Title */}
      <span
        className="font-display text-[clamp(36px,11vw,46px)] leading-none font-black tracking-tight"
        style={{ color: theme.textPrimary }}
      >
        2048
      </span>

      {/* Warm Accent Underline */}
      <span
        className="mt-1.5 h-[3px] w-[148px] rounded-full"
        style={{ backgroundColor: theme.accentHex }}
        aria-hidden="true"
      />

      {/* Compact Uppercase FEVER Pill Badge */}
      <span
        className="font-arcade mt-2 inline-flex items-center justify-center rounded-full px-3.5 py-0.5 text-[13px] leading-none font-extrabold tracking-[0.26em] uppercase"
        style={{
          backgroundColor: theme.accentHex,
          color: theme.accentTextOnFill,
          boxShadow: `0 2px 0 ${theme.primaryBtnBevel}`,
        }}
      >
        FEVER
      </span>
    </div>
  );
}
