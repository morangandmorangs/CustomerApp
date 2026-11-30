/**
 * Local Mart design tokens — source of truth is DESIGN.md §1.
 * Components must read colors, type, spacing and radii from here; never hard-code hex values.
 */

import type { TextStyle } from 'react-native';

export const lightPalette = {
  /** Forest green: buttons, links, icons and the bar beside section titles. */
  brand: '#1B5E35',
  brandTint: '#E6F0E1',
  /** A step darker than `brandTint`: the icon circle on a `brandTint` bar. */
  brandTintStrong: '#D3E8CE',
  /** Grass green: the Plan smarter borders and the leaf-green buttons. */
  leaf: '#4A8526',
  accent: '#F4B23E',
  accentInk: '#2A1A04',
  bg: '#FAF9F6',
  surface: '#FFFFFF',
  /** The "Shop by Category" image boxes and their edge, when no banner lends them its colour. */
  tile: '#F5F2EA',
  tileBorder: '#EAE7DF',
  text: '#1B1D1A',
  textMuted: '#4D514B',
  textNav: '#3E423C',
  onBrand: '#FFFFFF',
  onBrandMuted: '#E4EEE8',
  onBrandOverlay: 'rgba(255,255,255,0.12)',
  onBrandOverlayBorder: 'rgba(255,255,255,0.35)',
  border: '#DEDCD5',
  divider: '#D9D7D0',
  badge: '#D9412B',
  /** Good news in text, such as "In stock"; lighter than `brand` in the dark theme so it reads on `surface`. */
  positive: '#1B5E35',
  inkDark: '#141613',
} as const;

export type PaletteColor = keyof typeof lightPalette;
export type Palette = Record<PaletteColor, string>;

/**
 * The dark theme. The header gradient, banners and service cards keep their own colours
 * (white text on deep colour works in both), so only the page, cards, text and edges change.
 * `brand` is lighter than in the light theme because it is also the colour of icons and
 * links on `surface`; white on it is still above 4.5:1.
 */
export const darkPalette: Palette = {
  brand: '#3A7A3E',
  brandTint: '#1F3322',
  brandTintStrong: '#2A452D',
  leaf: '#4A8526',
  accent: '#F4B23E',
  accentInk: '#2A1A04',
  bg: '#101210',
  surface: '#1A1D19',
  tile: '#20241F',
  tileBorder: '#2C312A',
  text: '#EDEFEA',
  textMuted: '#A9AFA6',
  textNav: '#C3C8C0',
  onBrand: '#FFFFFF',
  onBrandMuted: '#E4EEE8',
  onBrandOverlay: 'rgba(255,255,255,0.12)',
  onBrandOverlayBorder: 'rgba(255,255,255,0.35)',
  border: '#2E322C',
  divider: '#2A2E28',
  badge: '#E5533C',
  positive: '#7CC17F',
  inkDark: '#0A0B09',
};

/** The light palette, for code outside React (static tint tables below). Components read `useTheme().palette`. */
export const palette = lightPalette;

/**
 * A service card's colours. `gradient` runs from the top-left corner to the
 * bottom-right, `background` is the solid colour under it, and `title` (also
 * the icon) and `subtitle` are at least 4.5:1 everywhere along the gradient.
 * `border` is null for cards that stand out from the screen without one.
 */
export type ServiceTint = {
  background: string;
  gradient: string;
  border: string | null;
  title: string;
  subtitle: string;
};

const serviceGradient = (from: string, to: string) => `linear-gradient(135deg, ${from} 0%, ${to} 100%)`;

export const serviceTints = {
  produce: {
    background: '#A11A2D',
    gradient: serviceGradient('#C9283E', '#7A0C1C'),
    border: null,
    title: '#FFFFFF',
    subtitle: '#FFE3E6',
  },
  shops: {
    background: '#FFFFFF',
    gradient: serviceGradient('#FFFFFF', '#ECEAE2'),
    // The gradient's darker end is close to the screen's `bg`, so the card needs an edge.
    border: '#DEDCD5',
    title: '#1B1D1A',
    subtitle: '#4D514B',
  },
  medicines: {
    background: '#163A6E',
    gradient: serviceGradient('#2A5CA0', '#0B2447'),
    border: null,
    title: '#FFFFFF',
    subtitle: '#D3E2F6',
  },
  services: {
    background: '#1B1D1A',
    gradient: serviceGradient('#3A3E37', '#121411'),
    border: null,
    title: '#FFFFFF',
    subtitle: '#D2D6CE',
  },
} as const satisfies Record<string, ServiceTint>;

/** The "Local Shops" card in the dark theme: the white card would glare on a dark page. */
export const shopsTintDark: ServiceTint = {
  background: '#232722',
  gradient: serviceGradient('#2C312A', '#1C1F1B'),
  border: '#363B34',
  title: '#EDEFEA',
  subtitle: '#B4BAB1',
};

/** The "Rx" tag: the light blue the Medicines card used before it went dark. */
export const rxTint = { background: '#D8E7F5', text: '#0F2E4C' } as const;

export type ServiceTintKey = keyof typeof serviceTints;

export type TileTint = { background: string; icon: string };

export const tileTints = {
  vegetables: { background: '#E6F0E1', icon: '#3F6B35' },
  livestock: { background: '#F5E3DC', icon: '#8A3B22' },
  snacks: { background: '#FBEBC9', icon: '#8A5A0B' },
} as const satisfies Record<string, TileTint>;

export type TileTintKey = keyof typeof tileTints;

/**
 * "Plan smarter" cards: white, with a `leaf` border. Each one also carries a
 * text tag, so colour is never the only signal.
 */
export const planTints = {
  border: palette.leaf,
  ai: {
    /** The box behind the sparkles, and the sparkles and arrow. */
    mark: palette.brandTint,
    icon: palette.leaf,
    /** The "AI" tag. */
    tag: '#BFE8CF',
    tagInk: '#0F3B2C',
  },
  plan: {
    ink: '#4D5C10',
    /** The same olive as text and icon on the dark theme's card. */
    inkOnDark: '#CFE08A',
    /** The "PLAN" tag, tinted so it shows on the white card. */
    tagBackground: '#EEF4D6',
  },
} as const;

/**
 * The sign-in dot grid, top to bottom: bright grass green to deep leaf green with how solid each
 * stop is (clear at the bottom, so the grid melts into the page), and the soft glow behind it.
 */
export const dotGradientStops = [
  { color: '#8FD35F', opacity: 0.9 },
  { color: '#4A8526', opacity: 0.45 },
  { color: '#2E6A1A', opacity: 0 },
] as const;
export const dotGlow = { color: '#4A8526', topOpacity: 0.5 } as const;

/**
 * The header's backdrop (DESIGN.md §2.1): forest green on the left deepening a
 * little to the right. It runs straight across so the header's stacked pieces
 * (status bar, title block, sticky search, chips) meet without a seam whatever
 * their heights. White text is at least 6:1 and `onBrandMuted` chip labels 5:1
 * along all of it.
 */
export const headerGradient = 'linear-gradient(90deg, #376D22 0%, #2F6420 45%, #24561D 100%)';

/**
 * Three nested see-through white circles spreading from the screen's top-right
 * corner (DESIGN.md §2.1), drawn above `headerGradient` by `HeaderRings`. The header is a stack
 * of pieces with their own backgrounds (status bar strip, title block, sticky
 * search row, chips), so each piece draws the same circles with the centre
 * moved up by its own `top`, its distance below the top of the screen when the
 * page isn't scrolled. `outer` is the biggest circle's radius
 * (`sizes.headerRing`, or less if the header is shorter).
 */
export const headerRingLayers = [
  { scale: 0.45, alpha: 0.12 },
  { scale: 0.72, alpha: 0.1 },
  { scale: 1, alpha: 0.08 },
] as const;

/**
 * A banner with a picture (DESIGN.md §2.2). The text sits straight on the
 * picture, nothing between, so its colours come from the picture's colour
 * (`BannerDto.color`, which the admin app reads from the picture's left side):
 * on a light colour the text is dark with the green tag and button (`onLight`);
 * on a dark one it is white with the amber tag and a white button (`onDark`);
 * `pictureBannerLook` picks. `scrim` stands in for a picture nobody has read a
 * colour from yet, and shows while the picture loads. The same in both themes,
 * like the designed banners.
 */
export const bannerPhoto = {
  scrim: '#F4EEE4',
  onLight: {
    ink: '#1B1D1A',
    inkMuted: '#4D514B',
    tag: '#1B5E35',
    tagInk: '#FFFFFF',
    button: '#1B5E35',
    buttonInk: '#FFFFFF',
  },
  onDark: {
    ink: '#FFFFFF',
    inkMuted: '#FFFFFF',
    tag: '#F4B23E',
    tagInk: '#2A1A04',
    button: '#FFFFFF',
    buttonInk: '#1B1D1A',
  },
} as const;


/**
 * Colours for a banner drawn in code (no picture). Keys match localMart-BE's
 * BANNER_THEMES; an unknown key falls back to `forest`. `ink` on `background`
 * and `buttonInk` on `button` are at least 4.5:1.
 */
export type BannerTheme = {
  background: string;
  ink: string;
  /** The big disc behind the main icon, and that icon. */
  disc: string;
  discIcon: string;
  /** The small round badges, and their icons. */
  bubble: string;
  bubbleIcon: string;
  /** The faint ring in the corner. */
  ring: string;
  button: string;
  buttonInk: string;
  tag: string;
  tagInk: string;
};

export const bannerThemes = {
  forest: {
    background: '#1E4D3A',
    ink: '#FFFFFF',
    disc: '#2E6B50',
    discIcon: '#F4B23E',
    bubble: '#E6F0E1',
    bubbleIcon: '#1E4D3A',
    ring: 'rgba(255,255,255,0.12)',
    button: '#FFFFFF',
    buttonInk: '#1B1D1A',
    tag: '#F4B23E',
    tagInk: '#2A1A04',
  },
  mango: {
    background: '#F4B23E',
    ink: '#2A1A04',
    disc: '#F8C76A',
    discIcon: '#7A4A06',
    bubble: '#FFF6E3',
    bubbleIcon: '#8A5A0B',
    ring: 'rgba(42,26,4,0.12)',
    button: '#2A1A04',
    buttonInk: '#FFFFFF',
    tag: '#1E4D3A',
    tagInk: '#FFFFFF',
  },
  berry: {
    background: '#7A2142',
    ink: '#FFFFFF',
    disc: '#93355A',
    discIcon: '#FFD1DE',
    bubble: '#FBE3EA',
    bubbleIcon: '#7A2142',
    ring: 'rgba(255,255,255,0.12)',
    button: '#FFFFFF',
    buttonInk: '#1B1D1A',
    tag: '#F4B23E',
    tagInk: '#2A1A04',
  },
  sky: {
    background: '#D8E7F5',
    ink: '#0F2E4C',
    disc: '#BCD5EE',
    discIcon: '#0F2E4C',
    bubble: '#FFFFFF',
    bubbleIcon: '#24476A',
    ring: 'rgba(15,46,76,0.10)',
    button: '#0F2E4C',
    buttonInk: '#FFFFFF',
    tag: '#0F2E4C',
    tagInk: '#FFFFFF',
  },
  clay: {
    background: '#8A3B22',
    ink: '#FFFFFF',
    disc: '#A34C30',
    discIcon: '#FBEBC9',
    bubble: '#F5E3DC',
    bubbleIcon: '#8A3B22',
    ring: 'rgba(255,255,255,0.12)',
    button: '#FFFFFF',
    buttonInk: '#1B1D1A',
    tag: '#F4B23E',
    tagInk: '#2A1A04',
  },
  night: {
    background: '#141613',
    ink: '#FFFFFF',
    disc: '#262A23',
    discIcon: '#F4B23E',
    bubble: '#E6F0E1',
    bubbleIcon: '#1E4D3A',
    ring: 'rgba(244,178,62,0.18)',
    button: '#FFFFFF',
    buttonInk: '#1B1D1A',
    tag: '#F4B23E',
    tagInk: '#2A1A04',
  },
  saffron: {
    background: '#F0892B',
    ink: '#2A1204',
    disc: '#F5A65A',
    discIcon: '#7A2E05',
    bubble: '#FFF1E2',
    bubbleIcon: '#A3420C',
    ring: 'rgba(42,18,4,0.12)',
    button: '#2A1204',
    buttonInk: '#FFFFFF',
    tag: '#1E4D3A',
    tagInk: '#FFFFFF',
  },
  crimson: {
    background: '#9B1C24',
    ink: '#FFFFFF',
    disc: '#B4303A',
    discIcon: '#F4B23E',
    bubble: '#FDE4E1',
    bubbleIcon: '#9B1C24',
    ring: 'rgba(255,255,255,0.12)',
    button: '#FFFFFF',
    buttonInk: '#1B1D1A',
    tag: '#F4B23E',
    tagInk: '#2A1A04',
  },
  peacock: {
    background: '#0E5560',
    ink: '#FFFFFF',
    disc: '#1C6E7A',
    discIcon: '#F4B23E',
    bubble: '#DDF1EF',
    bubbleIcon: '#0E5560',
    ring: 'rgba(255,255,255,0.12)',
    button: '#FFFFFF',
    buttonInk: '#1B1D1A',
    tag: '#F4B23E',
    tagInk: '#2A1A04',
  },
  rose: {
    background: '#F6C9D4',
    ink: '#5A0F2B',
    disc: '#F1AFC0',
    discIcon: '#8C1D45',
    bubble: '#FFFFFF',
    bubbleIcon: '#8C1D45',
    ring: 'rgba(90,15,43,0.10)',
    button: '#5A0F2B',
    buttonInk: '#FFFFFF',
    tag: '#5A0F2B',
    tagInk: '#FFFFFF',
  },
  royal: {
    background: '#3B1F6B',
    ink: '#FFFFFF',
    disc: '#52328A',
    discIcon: '#F4B23E',
    bubble: '#ECE3F8',
    bubbleIcon: '#3B1F6B',
    ring: 'rgba(255,255,255,0.12)',
    button: '#FFFFFF',
    buttonInk: '#1B1D1A',
    tag: '#F4B23E',
    tagInk: '#2A1A04',
  },
} as const satisfies Record<string, BannerTheme>;

/** Shadow for floating bars. RN 0.76+ supports the CSS `boxShadow` string on native and web. */
export const shadows = {
  floating: '0 4px 18px rgba(20,30,20,0.12)',
} as const;

/** Montserrat, one family per weight (custom fonts can't rely on fontWeight on Android). */
export const fontFamilies = {
  regular: 'Montserrat_400Regular',
  medium: 'Montserrat_500Medium',
  semibold: 'Montserrat_600SemiBold',
  bold: 'Montserrat_700Bold',
  extrabold: 'Montserrat_800ExtraBold',
} as const;

const eyebrowTracking = 12 * 0.08;
const wordmarkTracking = 18 * 0.04;

export const typography = {
  hero: { fontFamily: fontFamilies.extrabold, fontSize: 26, lineHeight: 30 },
  h2: { fontFamily: fontFamilies.extrabold, fontSize: 20, lineHeight: 26 },
  bannerTitle: { fontFamily: fontFamilies.extrabold, fontSize: 22, lineHeight: 25 },
  cardTitle: { fontFamily: fontFamilies.extrabold, fontSize: 17, lineHeight: 20 },
  body: { fontFamily: fontFamilies.medium, fontSize: 15, lineHeight: 20 },
  search: { fontFamily: fontFamilies.medium, fontSize: 16 },
  caption: { fontFamily: fontFamilies.medium, fontSize: 13, lineHeight: 17 },
  deliveryTitle: { fontFamily: fontFamilies.extrabold, fontSize: 15, lineHeight: 19 },
  deliverySubtitle: { fontFamily: fontFamilies.regular, fontSize: 13, lineHeight: 17 },
  link: { fontFamily: fontFamilies.bold, fontSize: 14, lineHeight: 18 },
  button: { fontFamily: fontFamilies.bold, fontSize: 15, lineHeight: 19 },
  label: { fontFamily: fontFamilies.semibold, fontSize: 12, lineHeight: 15 },
  /** The "Shop by Category" names. */
  tileLabel: { fontFamily: fontFamilies.medium, fontSize: 12, lineHeight: 15 },
  labelSelected: { fontFamily: fontFamilies.bold, fontSize: 12, lineHeight: 15 },
  labelActive: { fontFamily: fontFamilies.extrabold, fontSize: 12, lineHeight: 15 },
  eyebrow: {
    fontFamily: fontFamilies.extrabold,
    fontSize: 12,
    lineHeight: 15,
    letterSpacing: eyebrowTracking,
    textTransform: 'uppercase',
  },
  /** The "LOCAL MART" name in the home header. */
  wordmark: {
    fontFamily: fontFamilies.extrabold,
    fontSize: 18,
    lineHeight: 22,
    letterSpacing: wordmarkTracking,
    textTransform: 'uppercase',
  },
  badge: { fontFamily: fontFamilies.extrabold, fontSize: 9, lineHeight: 11 },
  pill: { fontFamily: fontFamilies.extrabold, fontSize: 11, lineHeight: 14 },
} as const satisfies Record<string, TextStyle>;

export type TypographyVariant = keyof typeof typography;

export const space = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 22,
  section: 26,
  /** Screen side padding */
  gutter: 16,
  /** Gap between header rows */
  headerGap: 14,
  /** Side margin of the floating bottom area */
  floatingMargin: 12,
  floatingGap: 10,
} as const;

export const radii = {
  search: 14,
  card: 18,
  tile: 16,
  /** Small buttons drawn on a banner. */
  bannerButton: 8,
  nav: 26,
  navItem: 20,
  full: 999,
} as const;

export const sizes = {
  touch: 44,
  headerButton: 48,
  /** The home header's profile circle; `hitSlop` brings its touch area up to `touch`. */
  profileButton: 40,
  searchHeight: 52,
  chipWidth: 76,
  chipIcon: 24,
  underlineWidth: 44,
  underlineHeight: 4,
  /**
   * The biggest header ring's radius. Past about 220 on a 390-wide phone the
   * middle ring reaches the address text, so check its contrast before growing it.
   */
  headerRing: 210,
  /** The bar beside a section title. */
  sectionBarWidth: 4,
  sectionBarHeight: 20,
  serviceIcon: 34,
  serviceCardMinHeight: 128,
  /** A card in the "Popular in Your Area" rail; the third one peeks in on a phone. */
  productCard: 144,
  /** A "Shop by Category" card, and the image box in it. */
  categoryCard: 82,
  categoryImage: 76,
  planMark: 20,
  planMarkBox: 40,
  navIcon: 24,
  deliveryIcon: 40,
  iconStroke: 1.8,
} as const;
