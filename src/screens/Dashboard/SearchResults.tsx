import React from 'react';
import { View, Text, Animated, StyleSheet, useWindowDimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import ProductCard from '~/components/product/ProductCard';
import { colors, typography, spacing, responsive } from '~/theme';
import type { Product } from '~/types/product';

interface Props {
  searchText: string;
  results: Product[];
  productRatings: { [productId: string]: { rating: number; reviews: number } };
  userSize?: string;
  shimmerAnimation: Animated.Value;
  onProductPress: (product: Product) => void;
}

export default function SearchResults({ searchText, results, productRatings, userSize, shimmerAnimation, onProductPress }: Props) {
  const { width: screenWidth } = useWindowDimensions();
  const cols = responsive.productGridColumns(screenWidth);
  const pad = responsive.sectionPadding(screenWidth);
  const gap = 12;
  const availableWidth = Math.min(screenWidth, 1240) - (pad * 2);
  const cardWidth = Math.floor((availableWidth - (gap * (cols - 1))) / cols);

  return (
    <View style={[styles.container, { paddingHorizontal: pad }]}>
      <Text style={styles.resultCount}>
        {results.length} {results.length === 1 ? 'result' : 'results'} for "{searchText}"
      </Text>

      {results.length === 0 ? (
        <View style={styles.empty}>
          <Ionicons name="search-outline" size={48} color={colors.textDisabled} />
          <Text style={styles.emptyTitle}>No products found</Text>
          <Text style={styles.emptyText}>Try a different keyword or product code</Text>
        </View>
      ) : (
        <View style={styles.grid}>
          {results.map(product => (
            <View key={product.id} style={{ marginRight: gap, marginBottom: gap }}>
              <ProductCard product={product} ratingData={productRatings[product.id]}
                userSize={userSize} onPress={onProductPress} shimmerAnimation={shimmerAnimation} cardWidth={cardWidth} />
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingTop: spacing.lg,
    backgroundColor: colors.background,
  },
  resultCount: {
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.medium,
    color: colors.textSecondary,
    marginBottom: spacing.lg,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  empty: {
    alignItems: 'center',
    paddingVertical: 80,
  },
  emptyTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.semibold,
    color: colors.textPrimary,
    marginTop: spacing.lg,
  },
  emptyText: {
    fontSize: typography.fontSize.md,
    color: colors.textTertiary,
    marginTop: spacing.sm,
  },
});
