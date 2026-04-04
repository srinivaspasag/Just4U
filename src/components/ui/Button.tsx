/**
 * Button — Luxury Boutique Design System
 *
 * Variants
 * ─────────
 *  primary    Deep Plum fill, cream text — the main CTA
 *  accent     Champagne Gold — for "Premium" / "Limited" actions
 *  secondary  Soft cream surface + plum border — secondary CTA
 *  outline    Transparent + plum 1.5 px border
 *  ghost      Plum surface tint, no border
 *  text       No background, plum text only
 *
 * Shape
 * ─────
 *  pill      borderRadius 25 — default for primary / accent
 *  rounded   borderRadius 12 — default for secondary / outline
 *
 * Sizes:  sm | md | lg
 */

import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  ViewStyle,
  TextStyle,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  colors,
  typography,
  spacing,
  borderRadius,
  PoshShadow,
} from '~/theme';

// ── Types ─────────────────────────────────────────────────────────────────────

type ButtonVariant = 'primary' | 'accent' | 'secondary' | 'outline' | 'ghost' | 'text';
type ButtonSize    = 'sm' | 'md' | 'lg';
type ButtonShape   = 'pill' | 'rounded';

interface ButtonProps {
  title:          string;
  onPress:        () => void;
  variant?:       ButtonVariant;
  size?:          ButtonSize;
  shape?:         ButtonShape;
  disabled?:      boolean;
  loading?:       boolean;
  icon?:          keyof typeof Ionicons.glyphMap;
  iconPosition?:  'left' | 'right';
  fullWidth?:     boolean;
  style?:         ViewStyle;
  textStyle?:     TextStyle;
}

// ── Variant definitions ───────────────────────────────────────────────────────

const variantConfig: Record<
  ButtonVariant,
  { container: ViewStyle; text: TextStyle; shadow?: ViewStyle }
> = {
  primary: {
    container: { backgroundColor: colors.primary },
    text:      { color: colors.textOnPrimary },
    shadow:    PoshShadow.md,
  },
  accent: {
    container: { backgroundColor: colors.accent },
    text:      { color: colors.textOnAccent },
    shadow:    PoshShadow.accentGlow,
  },
  secondary: {
    container: {
      backgroundColor: colors.surface,
      borderWidth:     1,
      borderColor:     colors.primaryMuted,
    },
    text:  { color: colors.primary },
    shadow: PoshShadow.sm,
  },
  outline: {
    container: {
      backgroundColor: 'transparent',
      borderWidth:     1.5,
      borderColor:     colors.primary,
    },
    text: { color: colors.primary },
  },
  ghost: {
    container: { backgroundColor: colors.primarySurface },
    text:      { color: colors.primary },
  },
  text: {
    container: { backgroundColor: 'transparent' },
    text:      { color: colors.primary },
  },
};

// ── Size definitions ──────────────────────────────────────────────────────────

const sizeConfig: Record<
  ButtonSize,
  { container: ViewStyle; text: TextStyle; iconSize: number }
> = {
  sm: {
    container: {
      paddingVertical:   spacing.sm,      // 8
      paddingHorizontal: spacing.lg,      // 16
      minHeight:         36,
    },
    text:     { fontSize: typography.fontSize.sm, letterSpacing: 0.3 },
    iconSize: 14,
  },
  md: {
    container: {
      paddingVertical:   spacing.md,      // 12
      paddingHorizontal: spacing.xl,      // 20
      minHeight:         48,
    },
    text:     { fontSize: typography.fontSize.md, letterSpacing: 0.4 },
    iconSize: 18,
  },
  lg: {
    container: {
      paddingVertical:   spacing.lg,      // 16
      paddingHorizontal: spacing.xxl,     // 24
      minHeight:         56,
    },
    text:     { fontSize: typography.fontSize.lg, letterSpacing: 0.5 },
    iconSize: 20,
  },
};

// ── Shape definitions ─────────────────────────────────────────────────────────

const shapeRadius: Record<ButtonShape, number> = {
  pill:    borderRadius.pill,    // 25
  rounded: borderRadius.card,   // 12
};

// ── Component ─────────────────────────────────────────────────────────────────

export const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  variant      = 'primary',
  size         = 'md',
  shape,
  disabled     = false,
  loading      = false,
  icon,
  iconPosition = 'left',
  fullWidth    = false,
  style,
  textStyle,
}) => {
  const vConfig   = variantConfig[variant];
  const sConfig   = sizeConfig[size];
  const isDisabled = disabled || loading;

  // Default shape: pill for primary/accent, rounded for the rest
  const resolvedShape: ButtonShape =
    shape ?? (variant === 'primary' || variant === 'accent' ? 'pill' : 'rounded');

  const iconColor = (vConfig.text.color ?? colors.primary) as string;

  const containerStyle: ViewStyle[] = [
    styles.base,
    { borderRadius: shapeRadius[resolvedShape] },
    vConfig.container,
    ...(vConfig.shadow && !isDisabled ? [vConfig.shadow as ViewStyle] : []),
    sConfig.container,
    fullWidth ? styles.fullWidth : {},
    isDisabled ? styles.disabled : {},
    style ?? {},
  ];

  const labelStyle: TextStyle[] = [
    styles.label,
    vConfig.text,
    sConfig.text,
    isDisabled ? styles.disabledText : {},
    textStyle ?? {},
  ];

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={isDisabled}
      activeOpacity={0.82}
      style={containerStyle}
    >
      {loading ? (
        <ActivityIndicator size="small" color={iconColor} />
      ) : (
        <View style={styles.inner}>
          {icon && iconPosition === 'left' && (
            <Ionicons
              name={icon}
              size={sConfig.iconSize}
              color={iconColor}
              style={styles.iconLeft}
            />
          )}
          <Text style={labelStyle}>{title}</Text>
          {icon && iconPosition === 'right' && (
            <Ionicons
              name={icon}
              size={sConfig.iconSize}
              color={iconColor}
              style={styles.iconRight}
            />
          )}
        </View>
      )}
    </TouchableOpacity>
  );
};

// ── Styles ────────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  base: {
    alignItems:      'center',
    justifyContent:  'center',
    overflow:        'hidden',
  },
  inner: {
    flexDirection:  'row',
    alignItems:     'center',
    justifyContent: 'center',
  },
  fullWidth: {
    width: '100%',
  },
  disabled: {
    opacity: 0.45,
  },
  label: {
    fontWeight:  typography.fontWeight.semibold,
    textAlign:   'center',
  },
  disabledText: {
    color: colors.textDisabled,
  },
  iconLeft: {
    marginRight: spacing.xs,   // 4
  },
  iconRight: {
    marginLeft: spacing.xs,    // 4
  },
});

export default Button;
