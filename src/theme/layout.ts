/**
 * layout.ts — 8-point grid helpers & screen-level spacing constants.
 *
 * Rules
 * ─────
 * • All padding / margin / gap values must be multiples of 8 (or the half-step 4).
 * • Screens must have a minimum horizontal padding of 20 px (spacing.xl).
 * • Vertical section separation starts at 24 px (spacing.xxl).
 * • Card internal padding is 16 px (spacing.lg).
 */

import { Dimensions, Platform } from 'react-native';
import { spacing, borderRadius } from './tokens';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// ── Screen padding ────────────────────────────────────────────────────────────

/** Minimum horizontal padding every screen must apply to its root container. */
export const SCREEN_PADDING_H = spacing.xl;          // 20

/** Comfortable horizontal padding on wider / desktop screens. */
export const SCREEN_PADDING_H_WIDE = spacing.xxxl;   // 32

/** Top / bottom inset for full-screen views (below status bar, above tab bar). */
export const SCREEN_PADDING_V = spacing.xxl;         // 24

// ── Content max-width (desktop / tablet) ─────────────────────────────────────

export const MAX_CONTENT_WIDTH = 1280;

// ── Card grid ─────────────────────────────────────────────────────────────────

/** Horizontal gap between product grid columns. */
export const GRID_COLUMN_GAP = spacing.md;  // 12

/** Vertical gap between product grid rows. */
export const GRID_ROW_GAP = spacing.lg;     // 16

// ── Component sizing ──────────────────────────────────────────────────────────

export const HEADER_HEIGHT       = Platform.OS === 'web' ? 64 : 56;
export const TAB_BAR_HEIGHT      = Platform.OS === 'ios' ? 82 : 64;
export const BOTTOM_SHEET_HANDLE = 4;

// ── Spacing scale convenience (re-export for single import) ──────────────────

export { spacing, borderRadius };

// ── Helper: apply screen-level horizontal padding ────────────────────────────

/**
 * Returns a style object with the standard screen horizontal padding.
 * Use on root <View> or <ScrollView contentContainerStyle>.
 *
 *   <View style={screenPadding()}>…</View>
 *   <View style={screenPadding('wide')}>…</View>  ← 32 px on desktop
 */
export const screenPadding = (variant: 'default' | 'wide' = 'default') => ({
  paddingHorizontal: variant === 'wide' ? SCREEN_PADDING_H_WIDE : SCREEN_PADDING_H,
});

/**
 * Returns a style object with standard card padding.
 * Cards always use 16 px internal padding.
 */
export const cardPadding = () => ({
  padding: spacing.lg,
});

/**
 * Returns a style object for a section separator (vertical gap between sections).
 */
export const sectionGap = (size: 'sm' | 'md' | 'lg' = 'md') => ({
  marginTop:
    size === 'sm' ? spacing.lg   // 16
    : size === 'md' ? spacing.xxl  // 24
    : spacing.xxxl,              // 32
});
