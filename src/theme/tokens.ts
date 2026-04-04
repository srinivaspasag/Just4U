import { Platform } from 'react-native';

// ─────────────────────────────────────────────────────────────────────────────
// JUST4U — Luxury Boutique Design System  v2
// ─────────────────────────────────────────────────────────────────────────────
//
// Palette rules
//   Primary    #2D033B  Deep Royal Plum
//   Accent     #D4AF37  Champagne Gold  (Premium / Limited tags)
//   Background #FCFAF8  Soft Cream / Off-white   ← never pure #FFF
//   Text       #1A1A1B  Charcoal        ← never pure #000
//
// Shadow rule  — use PoshShadow, not raw numbers
// Spacing rule — strict 8-point grid (base 8, all multiples of 8)
// Radius rule  — card: 12, pill: 25 (primary buttons), full: 9999 (avatars)
// ─────────────────────────────────────────────────────────────────────────────

// ─── 1. COLORS ───────────────────────────────────────────────────────────────

export const colors = {
  // ── Brand: Deep Royal Plum ───────────────────────────────────────────────
  primary:        '#2D033B',
  primaryDark:    '#1A0025',
  primaryLight:   '#6B1D87',
  primarySurface: '#F5EFFE',
  primaryMuted:   '#E1CEF0',

  // ── Accent: Champagne Gold (Premium / Limited badges) ────────────────────
  accent:         '#D4AF37',
  accentDark:     '#A88520',
  accentLight:    '#EDD77A',
  accentSurface:  '#FDF8E8',

  // ── Backgrounds (no pure white) ──────────────────────────────────────────
  background:      '#FCFAF8',   // Soft Cream — page / screen base
  surface:         '#F5F2EE',   // Warm light-grey for cards / sections
  surfaceElevated: '#FEFDFB',   // Near-white elevated surfaces
  surfaceWarm:     '#FFF8F0',

  // ── Text (no pure black) ─────────────────────────────────────────────────
  textPrimary:   '#1A1A1B',    // Charcoal — primary readable text
  textSecondary: '#4A4453',    // Muted plum-grey
  textTertiary:  '#9C89B0',    // Hints / timestamps
  textDisabled:  '#D4C8E0',
  textOnPrimary: '#FCFAF8',    // Cream-white text on plum
  textOnAccent:  '#1A1A1B',    // Charcoal on gold surfaces
  textLink:      '#2D033B',

  // ── Borders ───────────────────────────────────────────────────────────────
  border:        '#E8E2EF',
  borderLight:   '#F2EEF7',
  borderFocus:   '#2D033B',

  // ── Status ────────────────────────────────────────────────────────────────
  success:        '#0A7558',
  successSurface: '#E6F7F2',
  warning:        '#C07B00',
  warningSurface: '#FFF4DE',
  error:          '#C0344A',
  errorSurface:   '#FFF0F2',
  info:           '#3A5BB8',
  infoSurface:    '#EEF1FB',

  // ── Overlay ───────────────────────────────────────────────────────────────
  overlay:      'rgba(29, 3, 54, 0.48)',
  overlayLight: 'rgba(29, 3, 54, 0.24)',

  // ── Misc ──────────────────────────────────────────────────────────────────
  star:              '#D4AF37',
  starBg:            '#0A7558',
  discount:          '#0A7558',
  discountBg:        '#E6F7F2',
  freeDelivery:      '#C07B00',
  skeleton:          '#EDE8F4',
  skeletonHighlight: '#F5F2F9',
} as const;

// ─── 2. TYPOGRAPHY ───────────────────────────────────────────────────────────

export const typography = {
  fontSize: {
    xs:      10,
    sm:      12,
    base:    13,
    md:      14,
    lg:      16,
    xl:      18,
    xxl:     20,
    xxxl:    24,
    display: 28,
    hero:    32,
    mega:    40,
  },
  fontWeight: {
    regular:   '400' as const,
    medium:    '500' as const,
    semibold:  '600' as const,
    bold:      '700' as const,
    extrabold: '800' as const,
    black:     '900' as const,
  },
  lineHeight: {
    tight:   1.2,
    normal:  1.4,
    relaxed: 1.6,
    loose:   1.8,
  },
  fontFamily: {
    /**
     * Luxury brand wordmark — Tenor Sans on web, system sans fallback on native.
     * Used exclusively for the JUST4U logo and wordmark treatments.
     */
    brand: Platform.select({
      ios:     'Georgia',
      android: 'serif',
      web:     "'Tenor Sans', 'Helvetica Neue', Arial, sans-serif",
    }) ?? 'Georgia',

    /**
     * Editorial serif — Cormorant Garamond on web, Georgia on native.
     * Used for section headers, hero titles, and pull-quotes.
     */
    serif: Platform.select({
      ios:     'Georgia',
      android: 'serif',
      web:     "'Cormorant Garamond', Georgia, 'Times New Roman', serif",
    }) ?? 'Georgia',

    /**
     * UI sans-serif — Inter everywhere.
     * Used for product names, prices, labels, body copy.
     */
    default: Platform.select({
      ios:     'Inter',
      android: 'Inter',
      web:     "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    }) ?? 'Inter',
  },
} as const;

/**
 * TypographyScale — pre-composed text style objects.
 *
 * Heading styles carry letterSpacing ≥ 0.5 for the refined boutique feel.
 * Body styles are clean Inter with zero extra tracking.
 *
 * Usage:  <Text style={[TypographyScale.h1, { color: colors.textPrimary }]}>…</Text>
 */
export const TypographyScale = {
  // ── Brand wordmark — JUST4U logo ─────────────────────────────────────────
  /**
   * Tenor Sans, uppercase, wide letter-spacing. Exclusively for the logo.
   * On native falls back to a bold system sans.
   */
  brandTitle: {
    fontSize:      20,
    fontWeight:    '700' as const,
    letterSpacing: 4,
    textTransform: 'uppercase' as const,
    fontFamily:    typography.fontFamily.brand,
    color:         colors.textPrimary,
  },

  // ── Editorial serif — Cormorant Garamond ─────────────────────────────────
  /**
   * Large serif for hero banners ("THE ETHNIC EDIT"), section pull-quotes.
   */
  heroEditorial: {
    fontSize:      40,
    fontWeight:    '700' as const,
    letterSpacing: 2,
    lineHeight:    48,
    textTransform: 'uppercase' as const,
    fontFamily:    typography.fontFamily.serif,
    color:         colors.textOnPrimary,
  },
  /**
   * Section headline in serif — "New Arrivals", "Trending Now".
   */
  sectionHeadline: {
    fontSize:      22,
    fontWeight:    '600' as const,
    letterSpacing: 0.5,
    lineHeight:    30,
    fontFamily:    typography.fontFamily.serif,
    color:         colors.textPrimary,
  },

  // ── Display — hero banners, splash, app name ─────────────────────────────
  hero: {
    fontSize:      40,
    fontWeight:    '900' as const,
    letterSpacing: 0.5,
    lineHeight:    48,
    fontFamily:    typography.fontFamily.serif,
    color:         colors.textPrimary,
  },

  // ── Product title — the "Display" style requested ────────────────────────
  display: {
    fontSize:      28,
    fontWeight:    '800' as const,
    letterSpacing: 0.5,
    lineHeight:    40,   // 1.4x
    fontFamily:    typography.fontFamily.default,
    color:         colors.textPrimary,
  },

  // ── Section / page headings (serif for editorial feel) ───────────────────
  h1: {
    fontSize:      28,
    fontWeight:    '700' as const,
    letterSpacing: 0.5,
    lineHeight:    40,   // 1.4x
    fontFamily:    typography.fontFamily.serif,
    color:         colors.textPrimary,
  },
  h2: {
    fontSize:      22,
    fontWeight:    '600' as const,
    letterSpacing: 0.5,
    lineHeight:    32,   // 1.4x
    fontFamily:    typography.fontFamily.serif,
    color:         colors.textPrimary,
  },
  h3: {
    fontSize:      18,
    fontWeight:    '600' as const,
    letterSpacing: 0.5,
    lineHeight:    26,   // 1.4x
    fontFamily:    typography.fontFamily.serif,
    color:         colors.textPrimary,
  },
  h4: {
    fontSize:      16,
    fontWeight:    '600' as const,
    letterSpacing: 0.3,
    lineHeight:    22,
    fontFamily:    typography.fontFamily.default,
    color:         colors.textPrimary,
  },

  // ── Body ─────────────────────────────────────────────────────────────────
  bodyLg: {
    fontSize:   16,
    fontWeight: '400' as const,
    lineHeight: 23,   // 1.4x
    fontFamily: typography.fontFamily.default,
    color:      colors.textPrimary,
  },
  body: {
    fontSize:   14,
    fontWeight: '400' as const,
    lineHeight: 20,   // 1.4x
    fontFamily: typography.fontFamily.default,
    color:      colors.textPrimary,
  },
  bodySm: {
    fontSize:   13,
    fontWeight: '400' as const,
    lineHeight: 18,   // 1.4x
    fontFamily: typography.fontFamily.default,
    color:      colors.textSecondary,
  },

  // ── Labels / UI chrome ────────────────────────────────────────────────────
  labelLg: {
    fontSize:      14,
    fontWeight:    '600' as const,
    letterSpacing: 0.6,
    textTransform: 'uppercase' as const,
    fontFamily:    typography.fontFamily.default,
    color:         colors.textSecondary,
  },
  label: {
    fontSize:      12,
    fontWeight:    '600' as const,
    letterSpacing: 0.8,
    textTransform: 'uppercase' as const,
    fontFamily:    typography.fontFamily.default,
    color:         colors.textSecondary,
  },
  labelSm: {
    fontSize:      10,
    fontWeight:    '700' as const,
    letterSpacing: 1.0,
    textTransform: 'uppercase' as const,
    fontFamily:    typography.fontFamily.default,
    color:         colors.textTertiary,
  },

  // ── Caption ───────────────────────────────────────────────────────────────
  caption: {
    fontSize:   12,
    fontWeight: '400' as const,
    lineHeight: 16,
    fontFamily: typography.fontFamily.default,
    color:      colors.textTertiary,
  },
  captionStrong: {
    fontSize:   12,
    fontWeight: '600' as const,
    lineHeight: 16,
    fontFamily: typography.fontFamily.default,
    color:      colors.textSecondary,
  },

  // ── Price / numeric ───────────────────────────────────────────────────────
  priceHero: {
    fontSize:      30,
    fontWeight:    '800' as const,
    letterSpacing: -0.5,
    fontFamily:    typography.fontFamily.default,
    color:         colors.textPrimary,
  },
  price: {
    fontSize:      22,
    fontWeight:    '700' as const,
    letterSpacing: -0.3,
    fontFamily:    typography.fontFamily.default,
    color:         colors.textPrimary,
  },
  priceStrikethrough: {
    fontSize:               14,
    fontWeight:             '400' as const,
    textDecorationLine:     'line-through' as const,
    fontFamily:             typography.fontFamily.default,
    color:                  colors.textTertiary,
  },
} as const;

// ─── 3. SPACING  (strict 8-point grid) ───────────────────────────────────────
//
//  Use only these values in padding / margin / gap.
//  px = (n × 8)  →  2 (¼), 4 (½), 8, 16, 24, 32, 40, 48, 64

export const spacing = {
  xxs:    2,   // ¼ grid  — micro separators only
  xs:     4,   // ½ grid  — tight gaps
  sm:     8,   // 1 grid  — icon padding, small gaps
  md:    12,   // 1.5 ×   — internal card padding
  lg:    16,   // 2 grid  — section gaps, icon margins
  xl:    20,   // 2.5 ×   — screen horizontal padding (minimum)
  xxl:   24,   // 3 grid  — section vertical gaps
  xxxl:  32,   // 4 grid  — large section separators
  xxxxl: 40,   // 5 grid  — hero spacing
  xxxxxl: 48,  // 6 grid  — full-page top padding
  section: 64, // 8 grid  — between major page sections
} as const;

// ─── 4. BORDER RADIUS ────────────────────────────────────────────────────────

export const borderRadius = {
  xs:   2,
  sm:   4,
  md:   8,
  /** Standard card / modal radius */
  card: 12,
  lg:   12,   // alias — keeps old `borderRadius.lg` refs working
  xl:   16,
  xxl:  20,
  /** Pill-shape — primary action buttons */
  pill: 25,
  full: 9999,
} as const;

// ─── 5. SHADOWS ──────────────────────────────────────────────────────────────

/** Legacy scale — kept for backward compat */
export const shadows = {
  none: {
    shadowColor:   'transparent',
    shadowOffset:  { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius:  0,
    elevation:     0,
  },
  light: {
    shadowColor:   '#000',
    shadowOffset:  { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius:  8,
    elevation:     2,
  },
  medium: {
    shadowColor:   '#000',
    shadowOffset:  { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius:  16,
    elevation:     4,
  },
  heavy: {
    shadowColor:   '#000',
    shadowOffset:  { width: 0, height: 8 },
    shadowOpacity: 0.10,
    shadowRadius:  24,
    elevation:     8,
  },
} as const;

/**
 * PoshShadow — the signature luxury shadow set.
 *
 * Spec:  shadowColor: '#000', height: 10, opacity: 0.04, radius: 20, elevation: 5
 *
 * Three levels derived from that base:
 *   sm  = 50 % of base  — chips, dividers
 *   md  = base          — cards, modals          ← canonical "PoshShadow"
 *   lg  = 2× base       — hero panels, CTAs
 *
 * Also includes `accentGlow` for Champagne Gold CTAs.
 *
 * Usage:
 *   <View style={[styles.card, PoshShadow.md]}>…</View>
 *   // web:  style={{ boxShadow: PoshShadow.md.cssBoxShadow }}
 */
export const PoshShadow = {
  sm: {
    shadowColor:   '#000',
    shadowOffset:  { width: 0, height: 5 },
    shadowOpacity: 0.04,
    shadowRadius:  10,
    elevation:     3,
    cssBoxShadow:  '0 5px 10px rgba(0,0,0,0.04)',
  },
  md: {
    shadowColor:   '#000',
    shadowOffset:  { width: 0, height: 10 },
    shadowOpacity: 0.04,
    shadowRadius:  20,
    elevation:     5,
    cssBoxShadow:  '0 10px 20px rgba(0,0,0,0.04)',
  },
  lg: {
    shadowColor:   '#000',
    shadowOffset:  { width: 0, height: 20 },
    shadowOpacity: 0.06,
    shadowRadius:  40,
    elevation:     10,
    cssBoxShadow:  '0 20px 40px rgba(0,0,0,0.06)',
  },
  accentGlow: {
    shadowColor:   '#D4AF37',
    shadowOffset:  { width: 0, height: 6 },
    shadowOpacity: 0.28,
    shadowRadius:  16,
    elevation:     6,
    cssBoxShadow:  '0 6px 16px rgba(212,175,55,0.28)',
  },
} as const;

// ─── 6. MASTER TOKEN OBJECT ──────────────────────────────────────────────────

export const tokens = {
  colors,
  typography,
  TypographyScale,
  spacing,
  borderRadius,
  shadows,
  PoshShadow,
} as const;

// ─── 7. TYPE EXPORTS ─────────────────────────────────────────────────────────

export type Tokens          = typeof tokens;
export type Colors          = typeof colors;
export type Typography      = typeof typography;
export type Spacing         = typeof spacing;
export type BorderRadius    = typeof borderRadius;
export type Shadows         = typeof shadows;
export type PoshShadowMap   = typeof PoshShadow;
export type TypographyScaleMap = typeof TypographyScale;
