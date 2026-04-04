import React, { useMemo } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography, spacing, borderRadius, shadows } from '~/theme';
import type { RecentProduct } from '~/hooks/useRecentlyViewed';

interface YouMightLikeProps {
  recentProducts: RecentProduct[];
  onProductPress: (productId: string) => void;
}

export default function YouMightLike({ recentProducts, onProductPress }: YouMightLikeProps) {
  // Show at most 8 recently viewed products as "you might like"
  const suggestions = useMemo(
    () => recentProducts.slice(0, 8),
    [recentProducts]
  );

  if (suggestions.length < 2) return null;

  return (
    <View style={styles.wrapper}>
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Ionicons name="sparkles" size={16} color={colors.primary} />
          <Text style={styles.title}>Based on your browsing</Text>
        </View>
        <Text style={styles.sub}>{suggestions.length} items</Text>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.row}
      >
        {suggestions.map((product) => (
          <TouchableOpacity
            key={product.id}
            style={styles.card}
            onPress={() => onProductPress(product.id)}
            activeOpacity={0.8}
          >
            <View style={styles.imageWrapper}>
              {product.image_url ? (
                <Image
                  source={{ uri: product.image_url }}
                  style={styles.image}
                  contentFit="cover"
                  transition={200}
                />
              ) : (
                <View style={[styles.image, styles.imageFallback]}>
                  <Ionicons name="image-outline" size={28} color={colors.textDisabled} />
                </View>
              )}
              {product.discount != null && product.discount > 0 && (
                <View style={styles.discountBadge}>
                  <Text style={styles.discountText}>{product.discount}% off</Text>
                </View>
              )}
            </View>

            <View style={styles.info}>
              <Text style={styles.name} numberOfLines={2}>{product.name}</Text>
              <View style={styles.priceRow}>
                <Text style={styles.price}>₹{product.price.toLocaleString('en-IN')}</Text>
                {product.originalPrice && product.originalPrice > product.price && (
                  <Text style={styles.originalPrice}>₹{product.originalPrice.toLocaleString('en-IN')}</Text>
                )}
              </View>
              {product.rating != null && product.rating > 0 && (
                <View style={styles.ratingRow}>
                  <Ionicons name="star" size={10} color={colors.warning} />
                  <Text style={styles.rating}>{product.rating.toFixed(1)}</Text>
                </View>
              )}
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
}

const CARD_W = 130;

const styles = StyleSheet.create({
  wrapper: {
    marginTop: spacing.xl,
    marginBottom: spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.md,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  title: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.textPrimary,
  },
  sub: {
    fontSize: typography.fontSize.sm,
    color: colors.textTertiary,
  },
  row: {
    paddingHorizontal: spacing.lg,
    gap: spacing.md,
  },
  card: {
    width: CARD_W,
    backgroundColor: colors.background,
    borderRadius: borderRadius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.borderLight,
    ...shadows.small,
  },
  imageWrapper: {
    position: 'relative',
  },
  image: {
    width: CARD_W,
    height: CARD_W * 1.2,
  },
  imageFallback: {
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  discountBadge: {
    position: 'absolute',
    top: 6,
    left: 6,
    backgroundColor: colors.error,
    borderRadius: borderRadius.sm,
    paddingHorizontal: 5,
    paddingVertical: 2,
  },
  discountText: {
    fontSize: 9,
    fontWeight: typography.fontWeight.bold,
    color: '#fff',
  },
  info: {
    padding: spacing.sm,
    gap: spacing.xxs,
  },
  name: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.medium,
    color: colors.textPrimary,
    lineHeight: 16,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    flexWrap: 'wrap',
  },
  price: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.bold,
    color: colors.textPrimary,
  },
  originalPrice: {
    fontSize: typography.fontSize.xs,
    color: colors.textTertiary,
    textDecorationLine: 'line-through',
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  rating: {
    fontSize: 10,
    fontWeight: typography.fontWeight.semibold,
    color: colors.textSecondary,
  },
});
