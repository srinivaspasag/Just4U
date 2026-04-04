import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { colors, typography, spacing } from '../../theme';

interface PriceDisplayProps {
  price: number;
  originalPrice?: number;
  currency?: string;
  size?: 'sm' | 'md' | 'lg';
  showDiscount?: boolean;
  style?: ViewStyle;
}

export const PriceDisplay: React.FC<PriceDisplayProps> = ({
  price,
  originalPrice,
  currency = '\u20B9',
  size = 'md',
  showDiscount = true,
  style,
}) => {
  const discount = originalPrice && originalPrice > price
    ? Math.round(((originalPrice - price) / originalPrice) * 100)
    : 0;

  const fontSize = sizeMap[size];

  return (
    <View style={[styles.container, style]}>
      <Text style={[styles.price, { fontSize: fontSize.price }]}>
        {currency}{price.toLocaleString('en-IN')}
      </Text>
      {originalPrice && originalPrice > price && (
        <Text style={[styles.original, { fontSize: fontSize.original }]}>
          {currency}{originalPrice.toLocaleString('en-IN')}
        </Text>
      )}
      {showDiscount && discount > 0 && (
        <Text style={[styles.discount, { fontSize: fontSize.discount }]}>
          {discount}% off
        </Text>
      )}
    </View>
  );
};

const sizeMap = {
  sm: { price: typography.fontSize.sm, original: typography.fontSize.xs, discount: typography.fontSize.xs },
  md: { price: typography.fontSize.md, original: typography.fontSize.sm, discount: typography.fontSize.sm },
  lg: { price: typography.fontSize.xl, original: typography.fontSize.base, discount: typography.fontSize.base },
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'baseline',
    flexWrap: 'wrap',
  },
  price: {
    fontWeight: typography.fontWeight.bold,
    color: colors.textPrimary,
  },
  original: {
    color: colors.textTertiary,
    textDecorationLine: 'line-through',
    marginLeft: spacing.sm,
  },
  discount: {
    color: colors.discount,
    fontWeight: typography.fontWeight.semibold,
    marginLeft: spacing.sm,
  },
});
