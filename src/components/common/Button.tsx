/**
 * common/Button — Luxury Boutique Design System
 *
 * Thin wrapper around ui/Button that adds:
 *  • gradient prop — renders a soft two-stop Linear Gradient over the primary fill
 *  • accentGlow    — Champagne Gold glow for "Premium" / "Limited" actions
 *
 * All other props are forwarded verbatim to ui/Button.
 */

import React from 'react';
import { ViewStyle, TextStyle, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Button as BaseButton } from '~/components/ui/Button';
import { colors, borderRadius, PoshShadow } from '~/theme';

// ── Default gradient stops ────────────────────────────────────────────────────

const PRIMARY_GRADIENT: [string, string] = ['#4A1060', colors.primary];  // plum shimmer
const ACCENT_GRADIENT:  [string, string] = ['#E8C84A', colors.accent];   // gold shimmer

// ── Types ─────────────────────────────────────────────────────────────────────

type ButtonVariant = 'primary' | 'accent' | 'secondary' | 'outline' | 'ghost' | 'text';
type ButtonSize    = 'small' | 'medium' | 'large';
type ButtonShape   = 'pill' | 'rounded';

interface CommonButtonProps {
  title:           string;
  onPress:         () => void;
  variant?:        ButtonVariant;
  size?:           ButtonSize;
  shape?:          ButtonShape;
  disabled?:       boolean;
  loading?:        boolean;
  icon?:           string;
  iconPosition?:   'left' | 'right';
  style?:          ViewStyle;
  textStyle?:      TextStyle;
  /** Render a soft gradient overlay instead of a flat fill */
  gradient?:       boolean;
  gradientColors?: [string, string];
}

// ── Size → ui/Button size mapping ────────────────────────────────────────────

const sizeMap: Record<ButtonSize, 'sm' | 'md' | 'lg'> = {
  small:  'sm',
  medium: 'md',
  large:  'lg',
};

// ── Component ─────────────────────────────────────────────────────────────────

const CommonButton: React.FC<CommonButtonProps> = ({
  title,
  onPress,
  variant       = 'primary',
  size          = 'medium',
  shape,
  disabled      = false,
  loading       = false,
  icon,
  iconPosition  = 'left',
  style,
  textStyle,
  gradient      = false,
  gradientColors,
}) => {
  const mappedSize = sizeMap[size];
  const mappedShape = shape ?? (variant === 'primary' || variant === 'accent' ? 'pill' : 'rounded');

  // Resolve gradient colours
  const stops: [string, string] =
    gradientColors ??
    (variant === 'accent' ? ACCENT_GRADIENT : PRIMARY_GRADIENT);

  if (gradient && (variant === 'primary' || variant === 'accent')) {
    const gradRadius = mappedShape === 'pill' ? borderRadius.pill : borderRadius.card;
    const shadow     = variant === 'accent' ? PoshShadow.accentGlow : PoshShadow.md;

    return (
      <View style={[styles.gradientWrapper, shadow as any, style]}>
        <LinearGradient
          colors={stops}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[styles.gradient, { borderRadius: gradRadius }]}
        >
          <BaseButton
            title={title}
            onPress={onPress}
            variant={variant}
            size={mappedSize}
            shape={mappedShape}
            disabled={disabled}
            loading={loading}
            icon={icon as any}
            iconPosition={iconPosition}
            textStyle={textStyle}
            style={styles.gradientButton}
          />
        </LinearGradient>
      </View>
    );
  }

  return (
    <BaseButton
      title={title}
      onPress={onPress}
      variant={variant}
      size={mappedSize}
      shape={mappedShape}
      disabled={disabled}
      loading={loading}
      icon={icon as any}
      iconPosition={iconPosition}
      style={style}
      textStyle={textStyle}
    />
  );
};

const styles = StyleSheet.create({
  gradientWrapper: {
    // Shadow applied at wrapper level so gradient clip doesn't hide it
  },
  gradient: {
    overflow: 'hidden',
  },
  gradientButton: {
    // Remove the button's own background so the gradient shows through
    backgroundColor: 'transparent',
  },
});

export default CommonButton;
