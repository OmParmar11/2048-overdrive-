import type { ThemeId } from './types';

export interface TileStyleSpec {
  bg: string;
  text: string;
  border: string;
  bevelColor: string;
  cornerAccent?: string;
}

export interface ThemeDefinition {
  id: ThemeId;
  name: string;
  tagline: string;
  adsRequired: number;
  isDark: boolean;
  bgImage?: string;
  scrimColor?: string;
  // Core canvas & structural surfaces
  outerBackdrop: string;
  canvasBg: string;
  panelBg: string;
  panelSelectedBg: string;
  panelBorder: string;
  scoreCardBg: string;
  scoreCardBorder: string;
  // Typography
  textPrimary: string;
  textSecondary: string;
  // Accents
  accentHex: string;
  accentSecondaryHex: string;
  accentTextOnFill: string;
  // Board & slots
  boardBg: string;
  boardBorder: string;
  cellBg: string;
  cellShadow: string;
  // Fever bar
  feverTrackBg: string;
  feverFillColor: string;
  // Primary CTA
  primaryBtnBg: string;
  primaryBtnBevel: string;
  primaryBtnText: string;
  // Power-Up Dock buttons
  dockBtnBg: string;
  dockBtnBevel: string;
  dockBtnText: string;
  dockBadgeBg: string;
  dockBadgeText: string;
  // Modals & Banner
  modalBg: string;
  modalSubBg: string;
  modalBorder: string;
  bannerBg: string;
  bannerBorder: string;
  bannerText: string;
  // Swatches for Theme preview card
  previewSwatches: [string, string, string, string];
  // Tile styles
  tileStyles: Record<number, TileStyleSpec>;
  highTileStyle: TileStyleSpec;
}

export const THEMES: Record<ThemeId, ThemeDefinition> = {
  tactile_light: {
    id: 'tactile_light',
    name: 'Tactile Light',
    tagline: 'Warm matte off-white stone with physical keycap tiles',
    adsRequired: 0,
    isDark: false,
    outerBackdrop: '#DDDAD0',
    canvasBg: '#ECEAE3',
    panelBg: '#E2DFD6',
    panelSelectedBg: '#F2EFE9',
    panelBorder: '#CFCBC0',
    scoreCardBg: '#DDDAD1',
    scoreCardBorder: '#CBC6BB',
    textPrimary: '#222222',
    textSecondary: '#666B70',
    accentHex: '#E27A24',
    accentSecondaryHex: '#D45B38',
    accentTextOnFill: '#FFFFFF',
    boardBg: '#D6D2C6',
    boardBorder: '#C5C0B3',
    cellBg: '#E3DFD5',
    cellShadow: 'inset 0 2px 3px rgba(34, 34, 34, 0.07)',
    feverTrackBg: '#CFCBC0',
    feverFillColor: '#E27A24',
    primaryBtnBg: '#E27A24',
    primaryBtnBevel: '#B85D14',
    primaryBtnText: '#FFFFFF',
    dockBtnBg: '#222222',
    dockBtnBevel: '#0E0E0E',
    dockBtnText: '#FFFFFF',
    dockBadgeBg: '#ECEAE3',
    dockBadgeText: '#222222',
    modalBg: '#ECEAE3',
    modalSubBg: '#E2DFD6',
    modalBorder: '#CFCBC0',
    bannerBg: '#E2DFD6',
    bannerBorder: '#CFCBC0',
    bannerText: '#666B70',
    previewSwatches: ['#ECEAE3', '#EFEBE2', '#D45B38', '#222222'],
    tileStyles: {
      2: {
        bg: '#EFEBE2',
        text: '#222222',
        border: '#DDD6C9',
        bevelColor: '#C9C1B2',
      },
      4: {
        bg: '#78828A',
        text: '#FFFFFF',
        border: '#6C767E',
        bevelColor: '#586168',
      },
      8: {
        bg: '#D45B38',
        text: '#FFFFFF',
        border: '#C5502F',
        bevelColor: '#A33E21',
      },
      16: {
        bg: '#C86432',
        text: '#FFFFFF',
        border: '#B95829',
        bevelColor: '#97451D',
      },
      32: {
        bg: '#E07325',
        text: '#FFFFFF',
        border: '#D1671C',
        bevelColor: '#AD5112',
      },
      64: {
        bg: '#222222',
        text: '#FFFFFF',
        border: '#171717',
        bevelColor: '#0A0A0A',
      },
      128: {
        bg: '#E8A826',
        text: '#222222',
        border: '#DA9A1B',
        bevelColor: '#B87E0F',
      },
      256: {
        bg: '#F4C430',
        text: '#222222',
        border: '#E5B422',
        bevelColor: '#C49611',
        cornerAccent: '#D45B38',
      },
      512: {
        bg: '#9B382A',
        text: '#FFFFFF',
        border: '#8B3023',
        bevelColor: '#6F2318',
      },
      1024: {
        bg: '#C43828',
        text: '#FFFFFF',
        border: '#B22F20',
        bevelColor: '#902317',
      },
      2048: {
        bg: '#F7F2E7',
        text: '#B88312',
        border: '#D6A428',
        bevelColor: '#D3C8B2',
        cornerAccent: '#E8A826',
      },
    },
    highTileStyle: {
      bg: '#222222',
      text: '#F4C430',
      border: '#D6A428',
      bevelColor: '#0A0A0A',
      cornerAccent: '#F4C430',
    },
  },

  cozy_espresso: {
    id: 'cozy_espresso',
    name: 'Cozy Espresso & Cream',
    tagline: 'Roasted walnut, warm biscuit & honey gold accents',
    adsRequired: 2,
    isDark: true,
    outerBackdrop: '#100A06',
    canvasBg: '#1A110B',
    panelBg: '#251A13',
    panelSelectedBg: '#32231A',
    panelBorder: '#3C2B20',
    scoreCardBg: '#251A13',
    scoreCardBorder: '#3C2B20',
    textPrimary: '#F5ECE0',
    textSecondary: '#B19B89',
    accentHex: '#E2B235',
    accentSecondaryHex: '#C66B3D',
    accentTextOnFill: '#1A110B',
    boardBg: '#291D15',
    boardBorder: '#3F2D22',
    cellBg: '#1E140E',
    cellShadow: 'inset 0 2px 4px rgba(0, 0, 0, 0.38)',
    feverTrackBg: '#3A291E',
    feverFillColor: '#E2B235',
    primaryBtnBg: '#E2B235',
    primaryBtnBevel: '#B3851B',
    primaryBtnText: '#1A110B',
    dockBtnBg: '#31231A',
    dockBtnBevel: '#120B07',
    dockBtnText: '#F5ECE0',
    dockBadgeBg: '#E2B235',
    dockBadgeText: '#1A110B',
    modalBg: '#221710',
    modalSubBg: '#2C1F17',
    modalBorder: '#423024',
    bannerBg: '#140D08',
    bannerBorder: '#33241A',
    bannerText: '#9C8675',
    previewSwatches: ['#1A110B', '#E2D3C0', '#784832', '#E2B235'],
    tileStyles: {
      2: {
        bg: '#E2D3C0',
        text: '#24170F',
        border: '#D5C3AC',
        bevelColor: '#BFA98E',
      },
      4: {
        bg: '#C5AC91',
        text: '#24170F',
        border: '#B59B7F',
        bevelColor: '#9C8164',
      },
      8: {
        bg: '#784832',
        text: '#FAF2E8',
        border: '#693D29',
        bevelColor: '#4F2C1C',
      },
      16: {
        bg: '#964F30',
        text: '#FAF2E8',
        border: '#854427',
        bevelColor: '#69321A',
      },
      32: {
        bg: '#B8622E',
        text: '#FFFFFF',
        border: '#A45424',
        bevelColor: '#823F17',
      },
      64: {
        bg: '#4A2F22',
        text: '#F7E7CE',
        border: '#664331',
        bevelColor: '#2B1A12',
      },
      128: {
        bg: '#D19929',
        text: '#1D120B',
        border: '#BF891F',
        bevelColor: '#9C6D13',
      },
      256: {
        bg: '#E2B235',
        text: '#1D120B',
        border: '#D1A025',
        bevelColor: '#AC8115',
        cornerAccent: '#784832',
      },
      512: {
        bg: '#8C3527',
        text: '#FAF2E8',
        border: '#7A2C1F',
        bevelColor: '#5D1F15',
      },
      1024: {
        bg: '#B53E28',
        text: '#FFFFFF',
        border: '#A03420',
        bevelColor: '#7D2515',
      },
      2048: {
        bg: '#FAF3E8',
        text: '#B68214',
        border: '#E2B235',
        bevelColor: '#D6C6AE',
        cornerAccent: '#E2B235',
      },
    },
    highTileStyle: {
      bg: '#1A110B',
      text: '#E2B235',
      border: '#E2B235',
      bevelColor: '#0A0604',
      cornerAccent: '#E2B235',
    },
  },

  cyber_neon: {
    id: 'cyber_neon',
    name: 'Cyber Neon',
    tagline: 'Midnight dark-glass with cyan, magenta & gold glow',
    adsRequired: 0,
    isDark: true,
    bgImage: '/src/assets/images/theme_cyber_neon_bg_1797155139739.jpg',
    scrimColor: 'rgba(7, 11, 20, 0.56)',
    outerBackdrop: '#04060C',
    canvasBg: '#070B14',
    panelBg: 'rgba(15, 24, 44, 0.82)',
    panelSelectedBg: 'rgba(24, 40, 72, 0.92)',
    panelBorder: 'rgba(56, 189, 248, 0.28)',
    scoreCardBg: 'rgba(13, 22, 42, 0.84)',
    scoreCardBorder: 'rgba(56, 189, 248, 0.24)',
    textPrimary: '#F8FAFC',
    textSecondary: '#94A3B8',
    accentHex: '#22D3EE',
    accentSecondaryHex: '#E879F9',
    accentTextOnFill: '#070B14',
    boardBg: 'rgba(11, 18, 34, 0.84)',
    boardBorder: 'rgba(56, 189, 248, 0.3)',
    cellBg: 'rgba(255, 255, 255, 0.06)',
    cellShadow: 'inset 0 2px 4px rgba(0, 0, 0, 0.45)',
    feverTrackBg: 'rgba(255, 255, 255, 0.12)',
    feverFillColor: '#22D3EE',
    primaryBtnBg: '#22D3EE',
    primaryBtnBevel: '#0891B2',
    primaryBtnText: '#070B14',
    dockBtnBg: '#13203B',
    dockBtnBevel: '#060B18',
    dockBtnText: '#F8FAFC',
    dockBadgeBg: '#22D3EE',
    dockBadgeText: '#070B14',
    modalBg: '#0C1324',
    modalSubBg: '#141F38',
    modalBorder: 'rgba(56, 189, 248, 0.26)',
    bannerBg: 'rgba(5, 8, 16, 0.82)',
    bannerBorder: 'rgba(56, 189, 248, 0.18)',
    bannerText: '#94A3B8',
    previewSwatches: ['#0B1222', '#0891B2', '#D946EF', '#FACC15'],
    tileStyles: {
      2: { bg: '#162440', text: '#BAE6FD', border: '#27446E', bevelColor: '#0D172B' },
      4: { bg: '#153657', text: '#67E8F9', border: '#22628A', bevelColor: '#0C2138' },
      8: { bg: '#0891B2', text: '#FFFFFF', border: '#22D3EE', bevelColor: '#0E5B70' },
      16: { bg: '#F97316', text: '#FFFFFF', border: '#FB923C', bevelColor: '#B84A0A' },
      32: { bg: '#F43F5E', text: '#FFFFFF', border: '#FB7185', bevelColor: '#B41736' },
      64: { bg: '#D946EF', text: '#FFFFFF', border: '#E879F9', bevelColor: '#951BA8' },
      128: { bg: '#8B5CF6', text: '#FFFFFF', border: '#A78BFA', bevelColor: '#5B21B6' },
      256: { bg: '#3B82F6', text: '#FFFFFF', border: '#60A5FA', bevelColor: '#1D4ED8', cornerAccent: '#22D3EE' },
      512: { bg: '#06B6D4', text: '#FFFFFF', border: '#67E8F9', bevelColor: '#0E7490' },
      1024: { bg: '#F59E0B', text: '#0B1222', border: '#FDE047', bevelColor: '#B45309' },
      2048: { bg: '#FDE047', text: '#090D16', border: '#FFFFFF', bevelColor: '#CA8A04', cornerAccent: '#D946EF' },
    },
    highTileStyle: {
      bg: '#E879F9',
      text: '#090D16',
      border: '#FFFFFF',
      bevelColor: '#A21CAF',
      cornerAccent: '#22D3EE',
    },
  },

  midnight_gold: {
    id: 'midnight_gold',
    name: 'Midnight Gold',
    tagline: 'Obsidian carbon paired with champagne bullion & bronze',
    adsRequired: 2,
    isDark: true,
    bgImage: '/src/assets/images/theme_midnight_gold_bg_1797155142016.jpg',
    scrimColor: 'rgba(10, 9, 8, 0.5)',
    outerBackdrop: '#060504',
    canvasBg: '#0A0908',
    panelBg: 'rgba(24, 21, 17, 0.84)',
    panelSelectedBg: 'rgba(38, 32, 24, 0.94)',
    panelBorder: 'rgba(245, 196, 81, 0.28)',
    scoreCardBg: 'rgba(22, 19, 15, 0.86)',
    scoreCardBorder: 'rgba(245, 196, 81, 0.24)',
    textPrimary: '#FAF5E8',
    textSecondary: '#B5A891',
    accentHex: '#F5C451',
    accentSecondaryHex: '#D97706',
    accentTextOnFill: '#14110D',
    boardBg: 'rgba(18, 16, 14, 0.86)',
    boardBorder: 'rgba(245, 196, 81, 0.32)',
    cellBg: 'rgba(255, 244, 214, 0.06)',
    cellShadow: 'inset 0 2px 4px rgba(0, 0, 0, 0.45)',
    feverTrackBg: 'rgba(255, 244, 214, 0.12)',
    feverFillColor: '#F5C451',
    primaryBtnBg: '#F5C451',
    primaryBtnBevel: '#B48316',
    primaryBtnText: '#14110D',
    dockBtnBg: '#241F19',
    dockBtnBevel: '#0B0907',
    dockBtnText: '#FAF5E8',
    dockBadgeBg: '#F5C451',
    dockBadgeText: '#14110D',
    modalBg: '#14120F',
    modalSubBg: '#201C16',
    modalBorder: 'rgba(245, 196, 81, 0.26)',
    bannerBg: 'rgba(10, 9, 7, 0.86)',
    bannerBorder: 'rgba(245, 196, 81, 0.18)',
    bannerText: '#A89B84',
    previewSwatches: ['#141210', '#92400E', '#D97706', '#FDE047'],
    tileStyles: {
      2: { bg: '#26211B', text: '#F3E8D2', border: '#3E3529', bevelColor: '#14110E' },
      4: { bg: '#382E22', text: '#FDE68A', border: '#5A4933', bevelColor: '#211B13' },
      8: { bg: '#78350F', text: '#FEF3C7', border: '#9A4B1B', bevelColor: '#4E2007' },
      16: { bg: '#92400E', text: '#FFFFFF', border: '#B45309', bevelColor: '#632907' },
      32: { bg: '#B45309', text: '#FFFFFF', border: '#D97706', bevelColor: '#7C3605' },
      64: { bg: '#D97706', text: '#FFFFFF', border: '#F59E0B', bevelColor: '#965004' },
      128: { bg: '#EAB308', text: '#14110D', border: '#FDE047', bevelColor: '#A67C04' },
      256: { bg: '#F59E0B', text: '#14110D', border: '#FDE68A', bevelColor: '#B46905', cornerAccent: '#FFFFFF' },
      512: { bg: '#FACC15', text: '#14110D', border: '#FEF08A', bevelColor: '#B38D08' },
      1024: { bg: '#FEF08A', text: '#14110D', border: '#FFFFFF', bevelColor: '#C9B349' },
      2048: { bg: '#FFFBEB', text: '#A16207', border: '#F5C451', bevelColor: '#D6C69B', cornerAccent: '#D97706' },
    },
    highTileStyle: {
      bg: '#FDE047',
      text: '#14110D',
      border: '#FFFFFF',
      bevelColor: '#A16207',
      cornerAccent: '#FFFFFF',
    },
  },

  emerald_glass: {
    id: 'emerald_glass',
    name: 'Emerald Glass',
    tagline: 'Deep botanical jade obsidian with luminous mint crystal',
    adsRequired: 2,
    isDark: true,
    bgImage: '/src/assets/images/theme_emerald_glass_bg_1797155141609.jpg',
    scrimColor: 'rgba(4, 20, 17, 0.56)',
    outerBackdrop: '#020B09',
    canvasBg: '#041411',
    panelBg: 'rgba(9, 36, 30, 0.84)',
    panelSelectedBg: 'rgba(15, 56, 47, 0.94)',
    panelBorder: 'rgba(52, 211, 153, 0.28)',
    scoreCardBg: 'rgba(8, 32, 27, 0.86)',
    scoreCardBorder: 'rgba(52, 211, 153, 0.24)',
    textPrimary: '#ECFDF5',
    textSecondary: '#86B8A8',
    accentHex: '#34D399',
    accentSecondaryHex: '#2DD4BF',
    accentTextOnFill: '#022C22',
    boardBg: 'rgba(6, 28, 24, 0.86)',
    boardBorder: 'rgba(52, 211, 153, 0.3)',
    cellBg: 'rgba(209, 250, 229, 0.065)',
    cellShadow: 'inset 0 2px 4px rgba(0, 0, 0, 0.42)',
    feverTrackBg: 'rgba(209, 250, 229, 0.12)',
    feverFillColor: '#34D399',
    primaryBtnBg: '#34D399',
    primaryBtnBevel: '#059669',
    primaryBtnText: '#022C22',
    dockBtnBg: '#0D332B',
    dockBtnBevel: '#03120F',
    dockBtnText: '#ECFDF5',
    dockBadgeBg: '#34D399',
    dockBadgeText: '#022C22',
    modalBg: '#061B17',
    modalSubBg: '#0C2D26',
    modalBorder: 'rgba(52, 211, 153, 0.26)',
    bannerBg: 'rgba(3, 14, 12, 0.86)',
    bannerBorder: 'rgba(52, 211, 153, 0.18)',
    bannerText: '#86B8A8',
    previewSwatches: ['#061C18', '#059669', '#14B8A6', '#A7F3D0'],
    tileStyles: {
      2: { bg: '#0E332C', text: '#A7F3D0', border: '#1C574B', bevelColor: '#071D19' },
      4: { bg: '#11473C', text: '#6EE7B7', border: '#217362', bevelColor: '#082923' },
      8: { bg: '#059669', text: '#FFFFFF', border: '#34D399', bevelColor: '#046346' },
      16: { bg: '#0D9488', text: '#FFFFFF', border: '#2DD4BF', bevelColor: '#0A6159' },
      32: { bg: '#10B981', text: '#FFFFFF', border: '#6EE7B7', bevelColor: '#087A54' },
      64: { bg: '#0EA5A4', text: '#FFFFFF', border: '#5EEAD4', bevelColor: '#0B6C6B' },
      128: { bg: '#34D399', text: '#022C22', border: '#A7F3D0', bevelColor: '#139669' },
      256: { bg: '#2DD4BF', text: '#022C22', border: '#99F6E4', bevelColor: '#119686', cornerAccent: '#FDE047' },
      512: { bg: '#84CC16', text: '#052E16', border: '#D9F99D', bevelColor: '#56880E' },
      1024: { bg: '#A7F3D0', text: '#022C22', border: '#FFFFFF', bevelColor: '#67B892' },
      2048: { bg: '#ECFDF5', text: '#047857', border: '#34D399', bevelColor: '#A7D8C2', cornerAccent: '#FACC15' },
    },
    highTileStyle: {
      bg: '#6EE7B7',
      text: '#022C22',
      border: '#FFFFFF',
      bevelColor: '#10B981',
      cornerAccent: '#FDE047',
    },
  },

  sakura_sunset: {
    id: 'sakura_sunset',
    name: 'Sakura Sunset',
    tagline: 'Twilight plum sky bathed in blossom rose & warm coral',
    adsRequired: 2,
    isDark: true,
    bgImage: '/src/assets/images/theme_sakura_sunset_bg_1797155141731.jpg',
    scrimColor: 'rgba(21, 12, 29, 0.54)',
    outerBackdrop: '#0C0612',
    canvasBg: '#150C1D',
    panelBg: 'rgba(38, 21, 52, 0.84)',
    panelSelectedBg: 'rgba(58, 31, 76, 0.94)',
    panelBorder: 'rgba(251, 113, 133, 0.3)',
    scoreCardBg: 'rgba(35, 19, 48, 0.86)',
    scoreCardBorder: 'rgba(251, 113, 133, 0.24)',
    textPrimary: '#FFF1F2',
    textSecondary: '#CBA9C6',
    accentHex: '#FB7185',
    accentSecondaryHex: '#FDBA74',
    accentTextOnFill: '#1F0C1F',
    boardBg: 'rgba(29, 16, 40, 0.84)',
    boardBorder: 'rgba(251, 113, 133, 0.32)',
    cellBg: 'rgba(255, 228, 230, 0.065)',
    cellShadow: 'inset 0 2px 4px rgba(0, 0, 0, 0.42)',
    feverTrackBg: 'rgba(255, 228, 230, 0.12)',
    feverFillColor: '#FB7185',
    primaryBtnBg: '#FB7185',
    primaryBtnBevel: '#BE123C',
    primaryBtnText: '#1F0C1F',
    dockBtnBg: '#341A42',
    dockBtnBevel: '#12081A',
    dockBtnText: '#FFF1F2',
    dockBadgeBg: '#FB7185',
    dockBadgeText: '#1F0C1F',
    modalBg: '#1B0F26',
    modalSubBg: '#2A173B',
    modalBorder: 'rgba(251, 113, 133, 0.28)',
    bannerBg: 'rgba(15, 8, 22, 0.86)',
    bannerBorder: 'rgba(251, 113, 133, 0.2)',
    bannerText: '#CBA9C6',
    previewSwatches: ['#1D1028', '#DB2777', '#FB7185', '#FDBA74'],
    tileStyles: {
      2: { bg: '#38204A', text: '#FBCFE8', border: '#5A3475', bevelColor: '#20102B' },
      4: { bg: '#522559', text: '#F9A8D4', border: '#7B3985', bevelColor: '#311436' },
      8: { bg: '#DB2777', text: '#FFFFFF', border: '#F472B6', bevelColor: '#9D174D' },
      16: { bg: '#F43F5E', text: '#FFFFFF', border: '#FB7185', bevelColor: '#B51738' },
      32: { bg: '#FB7185', text: '#FFFFFF', border: '#FDA4AF', bevelColor: '#C23B53' },
      64: { bg: '#FB923C', text: '#FFFFFF', border: '#FDBA74', bevelColor: '#C25A14' },
      128: { bg: '#F59E0B', text: '#231018', border: '#FDE047', bevelColor: '#B46905' },
      256: { bg: '#C084FC', text: '#1F0C1F', border: '#E9D5FF', bevelColor: '#8B46D4', cornerAccent: '#FDE047' },
      512: { bg: '#F472B6', text: '#1F0C1F', border: '#FBCFE8', bevelColor: '#BD3C80' },
      1024: { bg: '#FDBA74', text: '#1F0C1F', border: '#FFFFFF', bevelColor: '#C9813C' },
      2048: { bg: '#FFF1F2', text: '#BE123C', border: '#FB7185', bevelColor: '#DFB6BF', cornerAccent: '#F59E0B' },
    },
    highTileStyle: {
      bg: '#F472B6',
      text: '#1F0C1F',
      border: '#FFFFFF',
      bevelColor: '#BE185D',
      cornerAccent: '#FDE047',
    },
  },
};

export const THEME_LIST: ThemeDefinition[] = [
  THEMES.tactile_light,
  THEMES.cozy_espresso,
  THEMES.cyber_neon,
  THEMES.midnight_gold,
  THEMES.emerald_glass,
  THEMES.sakura_sunset,
];

export function getTileStyle(theme: ThemeDefinition, value: number): TileStyleSpec {
  return theme.tileStyles[value] ?? theme.highTileStyle;
}
