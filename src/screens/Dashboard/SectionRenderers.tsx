import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, Animated, StyleSheet, useWindowDimensions } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import ProductCard from '~/components/product/ProductCard';
import { colors, typography, spacing, borderRadius, isWeb, responsive, breakpoints, TypographyScale } from '~/theme';
import type { Product, Category } from '~/types/product';
import type { FeatureSection } from './hooks/useDashboardData';

interface SectionProps {
  categories: Category[];
  trendingProducts: Product[];
  bestSellerProducts: Product[];
  categoryProducts: { [categoryId: string]: Product[] };
  productRatings: { [productId: string]: { rating: number; reviews: number } };
  userSize?: string;
  isInitialLoading: boolean;
  shimmerAnimation: Animated.Value;
  onProductPress: (product: Product) => void;
  onNavigateProducts: (params: any) => void;
  isInWishlist?: (productId: string) => boolean;
  onToggleWishlist?: (product: Product) => void;
}

function SectionHeader({ title, onSeeMore }: { title: string; onSeeMore: () => void }) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <TouchableOpacity style={styles.seeAllBtn} onPress={onSeeMore} activeOpacity={0.7}>
        <Text style={styles.seeAllText}>View All</Text>
        <Ionicons name="chevron-forward" size={14} color={colors.primary} />
      </TouchableOpacity>
    </View>
  );
}

const GRID_GAP = 12;

function ProductGrid({ products, productRatings, userSize, shimmerAnimation, onProductPress, isInWishlist, onToggleWishlist }: {
  products: Product[];
  productRatings: SectionProps['productRatings'];
  userSize?: string;
  shimmerAnimation: Animated.Value;
  onProductPress: (product: Product) => void;
  isInWishlist?: (productId: string) => boolean;
  onToggleWishlist?: (product: Product) => void;
}) {
  const { width: screenWidth } = useWindowDimensions();
  const contentWidth = Math.min(screenWidth, 1240);
  // Use same padding as the `section` container (spacing.xl = 20 mobile, 24 desktop)
  const padding = responsive.sectionPadding(screenWidth);
  const availableWidth = contentWidth - padding * 2;
  const cols = responsive.productGridColumns(screenWidth);
  // Total gap space = (cols - 1) gaps between cards
  const cardWidth = Math.floor((availableWidth - GRID_GAP * (cols - 1)) / cols);

  return (
    // row-gap / column-gap via `gap` on the flex container — no per-item margin needed
    <View style={[styles.productGrid, { gap: GRID_GAP }]}>
      {products.map((product, idx) => (
        <ProductCard
          key={product.id}
          product={product}
          ratingData={productRatings[product.id]}
          userSize={userSize}
          onPress={onProductPress}
          shimmerAnimation={shimmerAnimation}
          cardWidth={cardWidth}
          isWishlisted={isInWishlist?.(product.id)}
          onToggleWishlist={onToggleWishlist}
          index={idx}
        />
      ))}
    </View>
  );
}

export function CategoriesSection({ categories, isInitialLoading, onNavigateProducts }: SectionProps) {
  const { width: screenWidth } = useWindowDimensions();
  const catSize = responsive.categoryCardSize(screenWidth);

  if (categories.length === 0 && !isInitialLoading) return null;

  return (
    <View style={styles.categoriesContainer}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.categoryScroll}
      >
        {categories.map((category) => (
          <TouchableOpacity
            key={category.id}
            style={[styles.categoryItem, { width: catSize }]}
            onPress={() => onNavigateProducts({ category })}
            activeOpacity={0.7}
          >
            <View style={[styles.categoryImageWrapper, { width: catSize, height: catSize }]}>
              <Image
                source={{ uri: category.image_url || 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=300&h=200&fit=crop' }}
                style={[styles.categoryImage, { width: catSize, height: catSize, borderRadius: catSize / 2 }]}
                contentFit="cover"
                transition={200}
                cachePolicy="memory-disk"
              />
            </View>
            <Text style={styles.categoryName} numberOfLines={2}>{category.name}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
}

function ProductSection({ title, products, productRatings, userSize, shimmerAnimation, onProductPress, onSeeMore, isInWishlist, onToggleWishlist }: {
  title: string;
  products: Product[];
  productRatings: SectionProps['productRatings'];
  userSize?: string;
  shimmerAnimation: Animated.Value;
  onProductPress: (product: Product) => void;
  onSeeMore: () => void;
  isInWishlist?: (productId: string) => boolean;
  onToggleWishlist?: (product: Product) => void;
}) {
  if (products.length === 0) return null;

  return (
    <View style={styles.section}>
      <SectionHeader title={title} onSeeMore={onSeeMore} />
      <ProductGrid
        products={products}
        productRatings={productRatings}
        userSize={userSize}
        shimmerAnimation={shimmerAnimation}
        onProductPress={onProductPress}
        isInWishlist={isInWishlist}
        onToggleWishlist={onToggleWishlist}
      />
    </View>
  );
}

export function TrendingSection(props: SectionProps) {
  return (
    <ProductSection
      title="Trending Now"
      products={props.trendingProducts}
      productRatings={props.productRatings}
      userSize={props.userSize}
      shimmerAnimation={props.shimmerAnimation}
      onProductPress={props.onProductPress}
      isInWishlist={props.isInWishlist}
      onToggleWishlist={props.onToggleWishlist}
      onSeeMore={() => props.onNavigateProducts({
        category: { id: 'trending', name: 'Trending Products', description: 'Trending products', is_active: true, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
        featuredType: 'trending',
      })}
    />
  );
}

export function BestSellersSection(props: SectionProps) {
  return (
    <ProductSection
      title="Best Sellers"
      products={props.bestSellerProducts}
      productRatings={props.productRatings}
      userSize={props.userSize}
      shimmerAnimation={props.shimmerAnimation}
      onProductPress={props.onProductPress}
      isInWishlist={props.isInWishlist}
      onToggleWishlist={props.onToggleWishlist}
      onSeeMore={() => props.onNavigateProducts({
        category: { id: 'best_sellers', name: 'Best Sellers', description: 'Best selling products', is_active: true, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
        featuredType: 'best_seller',
      })}
    />
  );
}

export function CategorySection({
  category, products, productRatings, userSize, shimmerAnimation, onProductPress, onNavigateProducts,
  isInWishlist, onToggleWishlist,
}: {
  category: Category;
  products: Product[];
  productRatings: { [productId: string]: { rating: number; reviews: number } };
  userSize?: string;
  shimmerAnimation: Animated.Value;
  onProductPress: (product: Product) => void;
  onNavigateProducts: (params: any) => void;
  isInWishlist?: (productId: string) => boolean;
  onToggleWishlist?: (product: Product) => void;
}) {
  return (
    <ProductSection
      title={category.name}
      products={products}
      productRatings={productRatings}
      userSize={userSize}
      shimmerAnimation={shimmerAnimation}
      onProductPress={onProductPress}
      isInWishlist={isInWishlist}
      onToggleWishlist={onToggleWishlist}
      onSeeMore={() => onNavigateProducts({ category })}
    />
  );
}

export function AllProductsGrid({ products, productRatings, userSize, shimmerAnimation, onProductPress, isInWishlist, onToggleWishlist }: {
  products: Product[];
  productRatings: SectionProps['productRatings'];
  userSize?: string;
  shimmerAnimation: Animated.Value;
  onProductPress: (product: Product) => void;
  isInWishlist?: (productId: string) => boolean;
  onToggleWishlist?: (product: Product) => void;
}) {
  if (products.length === 0) return null;

  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Products For You</Text>
      </View>
      <ProductGrid
        products={products}
        productRatings={productRatings}
        userSize={userSize}
        shimmerAnimation={shimmerAnimation}
        onProductPress={onProductPress}
        isInWishlist={isInWishlist}
        onToggleWishlist={onToggleWishlist}
      />
    </View>
  );
}

export function renderSectionByType(section: FeatureSection, props: SectionProps) {
  switch (section.section_type) {
    // Categories are rendered by StoriesRow in the Dashboard — skip here to avoid duplication
    case 'categories':
      return null;
    case 'trending':
      return <TrendingSection key={section.id} {...props} />;
    case 'best_seller':
      return <BestSellersSection key={section.id} {...props} />;
    default:
      return null;
  }
}

const styles = StyleSheet.create({
  // Categories
  categoriesContainer: {
    backgroundColor: colors.background,
    paddingVertical: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  categoryScroll: {
    paddingHorizontal: spacing.lg,
    gap: spacing.lg,
  },
  categoryItem: {
    alignItems: 'center',
    marginRight: spacing.lg,
  },
  categoryImageWrapper: {
    borderRadius: 9999,
    overflow: 'hidden',
    backgroundColor: colors.surface,
    borderWidth: 2,
    borderColor: colors.primaryMuted,
  },
  categoryImage: {},
  categoryName: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.medium,
    color: colors.textPrimary,
    textAlign: 'center',
    marginTop: spacing.sm,
    lineHeight: Math.round(typography.fontSize.xs * 1.4),
    fontFamily: typography.fontFamily.default,
  },

  // Sections
  section: {
    backgroundColor: colors.background,
    paddingTop: spacing.xxxl,      // 32 px — generous section breathing room
    paddingBottom: spacing.md,
    paddingHorizontal: spacing.xl, // minimum 20 px horizontal inset
    marginTop: 0,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  // Cormorant Garamond serif section headline
  sectionTitle: {
    ...TypographyScale.sectionHeadline,
    color: colors.textPrimary,
  },
  seeAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xxs,
  },
  seeAllText: {
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.semibold,
    color: colors.primary,
  },

  // Product grid
  productGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
});
