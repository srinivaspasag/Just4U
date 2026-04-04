import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ProductImage } from '~/components/ui/ProductImage';
import { colors, typography, spacing, borderRadius } from '~/theme';

interface RecentProduct {
  id: string;
  name: string;
  image_url: string;
  price: number;
  originalPrice?: number;
  discount?: number;
  rating?: number;
  reviews?: number;
}

interface Props {
  products: RecentProduct[];
  onProductPress: (productId: string) => void;
  onClear: () => void;
}

export default function RecentlyViewed({ products, onProductPress, onClear }: Props) {
  if (products.length === 0) return null;

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>Recently Viewed</Text>
        <TouchableOpacity onPress={onClear}>
          <Text style={styles.clearText}>Clear</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {products.map(product => (
          <TouchableOpacity
            key={product.id}
            style={styles.card}
            onPress={() => onProductPress(product.id)}
            activeOpacity={0.8}
          >
            <ProductImage
              uri={product.image_url}
              width={120}
              height={150}
              borderRadius={borderRadius.sm}
            />
            <View style={styles.cardInfo}>
              <Text style={styles.cardName} numberOfLines={1}>{product.name}</Text>
              <View style={styles.priceRow}>
                <Text style={styles.cardPrice}>₹{Math.round(product.price)}</Text>
                {product.discount && product.discount > 0 && (
                  <Text style={styles.cardDiscount}>{Math.round(product.discount)}% off</Text>
                )}
              </View>
              {product.rating && product.rating > 0 && (
                <View style={styles.ratingRow}>
                  <Ionicons name="star" size={10} color={colors.star} />
                  <Text style={styles.ratingText}>{product.rating.toFixed(1)}</Text>
                </View>
              )}
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.background,
    paddingVertical: spacing.xl,
    borderTopWidth: 1,
    borderTopColor: colors.borderLight,
    marginTop: spacing.sm,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.lg,
  },
  title: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    color: colors.textPrimary,
  },
  clearText: {
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.semibold,
    color: colors.primary,
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
  },
  card: {
    width: 120,
    marginRight: spacing.md,
    ...(Platform.OS === 'web' ? { cursor: 'pointer' } as any : {}),
  },
  cardInfo: {
    marginTop: spacing.sm,
    gap: spacing.xxs,
  },
  cardName: {
    fontSize: typography.fontSize.sm,
    color: colors.textSecondary,
    fontWeight: typography.fontWeight.regular,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  cardPrice: {
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.bold,
    color: colors.textPrimary,
  },
  cardDiscount: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.semibold,
    color: colors.discount,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  ratingText: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.medium,
    color: colors.textTertiary,
  },
});
