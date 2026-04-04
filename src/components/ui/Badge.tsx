import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { colors, typography, spacing, borderRadius } from '../../theme';

type BadgeVariant = 'primary' | 'success' | 'warning' | 'error' | 'info' | 'discount';

interface BadgeProps {
  label: string;
  variant?: BadgeVariant;
  size?: 'sm' | 'md';
  style?: ViewStyle;
}

const variantColors: Record<BadgeVariant, { bg: string; text: string }> = {
  primary: { bg: colors.primarySurface, text: colors.primary },
  success: { bg: colors.successSurface, text: colors.success },
  warning: { bg: colors.warningSurface, text: colors.warning },
  error: { bg: colors.errorSurface, text: colors.error },
  info: { bg: colors.infoSurface, text: colors.info },
  discount: { bg: colors.discount, text: colors.textOnPrimary },
};

export const Badge: React.FC<BadgeProps> = ({
  label,
  variant = 'primary',
  size = 'sm',
  style,
}) => {
  const vc = variantColors[variant];
  const isMd = size === 'md';

  return (
    <View
      style={[
        styles.base,
        { backgroundColor: vc.bg },
        isMd && styles.md,
        style,
      ]}
    >
      <Text
        style={[
          styles.text,
          { color: vc.text },
          isMd && styles.mdText,
        ]}
        numberOfLines={1}
      >
        {label}
      </Text>
    </View>
  );
};

interface CountBadgeProps {
  count: number;
  style?: ViewStyle;
}

export const CountBadge: React.FC<CountBadgeProps> = ({ count, style }) => {
  if (count <= 0) return null;
  const display = count > 99 ? '99+' : String(count);

  return (
    <View style={[styles.countBadge, style]}>
      <Text style={styles.countText}>{display}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  base: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xxs,
    borderRadius: borderRadius.sm,
    alignSelf: 'flex-start',
  },
  md: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  text: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.semibold,
  },
  mdText: {
    fontSize: typography.fontSize.sm,
  },
  countBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: colors.primary,
    minWidth: 18,
    height: 18,
    borderRadius: borderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xs,
  },
  countText: {
    fontSize: 10,
    fontWeight: typography.fontWeight.bold,
    color: colors.textOnPrimary,
  },
});
