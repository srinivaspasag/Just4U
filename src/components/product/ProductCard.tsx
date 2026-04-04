/**
 * ProductCard — Boutique Flash Card
 *
 * Phase 4 design:
 *  • Completely flat — no shadow. 1px #EEE border appears only on web hover.
 *  • 3:4 portrait image (tall editorial ratio).
 *  • Price is the hero text; product name is smaller and muted.
 *  • Discount badge: Deep Plum pill, Gold text.
 *  • Wishlist: glassmorphism circle.
 *  • Quick Add: '+' button on hover (web) / always-visible corner pip (mobile).
 *  • Fade-in animation on mount.
 */

import React, { useEffect, useRef, useState } from 'react';
import { Animated, View, Text, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ProductImage } from '~/components/ui/ProductImage';
import { colors, typography, spacing, borderRadius, TypographyScale } from '~/theme';
import { getFirstSafeProductImage } from '~/utils/imageUtils';
import type { Product } from '~/types/product';

// ─── Price helpers (exported so Dashboard can reuse) ─────────────────────────

export const getUserPrice = (product: Product, userSize?: string) => {
  if (!product.variants || product.variants.length === 0) return 0;
  if (userSize) {
    const match = product.variants.find(v => v.size?.name === userSize);
    if (match) return match.price;
  }
  return [...product.variants].sort((a, b) => a.price - b.price)[0]?.price || 0;
};

export const getDiscountPercentage = (product: Product) => {
  if (!product.variants || product.variants.length === 0) return 0;
  return Math.max(...product.variants.map(v => v.discount_percentage || 0));
};

export const getOriginalPrice = (product: Product, userSize?: string) => {
  const price = getUserPrice(product, userSize);
  const pct   = getDiscountPercentage(product);
  return pct > 0 ? price / (1 - pct / 100) : price;
};

// ─── Component ────────────────────────────────────────────────────────────────

interface ProductCardProps {
  product: Product;
  ratingData?: { rating: number; reviews: number };
  userSize?: string;
  onPress: (product: Product) => void;
  shimmerAnimation: any;
  cardWidth?: number;
  isWishlisted?: boolean;
  onToggleWishlist?: (product: Product) => void;
  /** Called when user taps Quick Add */
  onQuickAdd?: (product: Product) => void;
  /** Sequential index used to stagger fade-in per row */
  index?: number;
}

// Mobile cards are ≤180px wide — use a compact text scale below that threshold
const COMPACT_THRESHOLD = 180;

const ProductCard = React.memo(({
  product, ratingData, userSize, onPress,
  cardWidth = 170, isWishlisted, onToggleWishlist, onQuickAdd, index = 0,
}: ProductCardProps) => {
  const discount     = getDiscountPercentage(product);
  const userPrice    = getUserPrice(product, userSize);
  const originalPrice = getOriginalPrice(product, userSize);
  // 3:4 portrait ratio
  const imageHeight  = Math.round(cardWidth * (4 / 3));
  const rating       = ratingData?.rating  || 0;
  const reviews      = ratingData?.reviews || 0;
  // compact = small mobile card — scale text down and hide non-essential meta
  const compact      = cardWidth < COMPACT_THRESHOLD;

  const totalStock  = product.variants?.reduce((s, v) => s + (v.quantity || 0), 0) ?? product.stock_quantity ?? 0;
  const isLowStock  = totalStock > 0 && totalStock <= 5;
  const isOOS       = totalStock === 0;

  // ── Fade-in on mount ──────────────────────────────────────────────────────
  const fadeAnim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 320,
      delay: Math.min(index * 40, 300),   // stagger up to 300 ms, then all at once
      useNativeDriver: true,
    }).start();
  }, []);

  // ── Hover state (web only) — controls 1px border + Quick Add visibility ──
  const [hovered, setHovered] = useState(false);
  const hoverProps = Platform.OS === 'web'
    ? ({
        onMouseEnter: () => setHovered(true),
        onMouseLeave: () => setHovered(false),
      } as any)
    : {};

  return (
    <Animated.View style={{ opacity: fadeAnim }}>
      <TouchableOpacity
        style={[
          styles.card,
          { width: cardWidth },
          isOOS && styles.cardOOS,
          // Web: show 1px #EEE border on hover; stays completely flat otherwise
          Platform.OS === 'web' && (hovered
            ? { borderWidth: 1, borderColor: '#EEEEEE', boxShadow: 'none' } as any
            : { borderWidth: 1, borderColor: 'transparent' } as any),
        ]}
        onPress={() => onPress(product)}
        activeOpacity={0.9}
        {...hoverProps}
      >
        {/* ── Image ── */}
        <View style={styles.imageWrapper}>
          <ProductImage
            uri={getFirstSafeProductImage(product)}
            width={cardWidth}
            height={imageHeight}
            borderRadius={0}
          />

          {/* Discount pill — top-left */}
          {discount > 0 && (
            <View style={styles.discountBadge}>
              <Text style={styles.discountBadgeText}>{Math.round(discount)}% OFF</Text>
            </View>
          )}

          {/* Wishlist — glassmorphism circle, top-right */}
          {onToggleWishlist && (
            <TouchableOpacity
              style={styles.wishlistBtn}
              onPress={e => { e.stopPropagation?.(); onToggleWishlist(product); }}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Ionicons
                name={isWishlisted ? 'heart' : 'heart-outline'}
                size={18}
                color={isWishlisted ? colors.error : colors.textOnPrimary}
              />
            </TouchableOpacity>
          )}

          {/* Quick Add — web: appears on hover; mobile: always visible '+' pip */}
          {onQuickAdd && !isOOS && (
            Platform.OS === 'web' ? (
              hovered ? (
                <TouchableOpacity
                  style={styles.quickAddWeb}
                  onPress={e => { e.stopPropagation?.(); onQuickAdd(product); }}
                  activeOpacity={0.85}
                >
                  <Text style={styles.quickAddWebText}>+ Quick Add</Text>
                </TouchableOpacity>
              ) : null
            ) : (
              // Mobile: small '+' pip in bottom-right corner
              <TouchableOpacity
                style={styles.quickAddMobile}
                onPress={e => { e.stopPropagation?.(); onQuickAdd(product); }}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Text style={styles.quickAddMobileText}>+</Text>
              </TouchableOpacity>
            )
          )}

          {/* Rating badge — bottom-left */}
          {rating > 0 && (
            <View style={styles.ratingBadge}>
              <Text style={styles.ratingText}>{rating.toFixed(1)}</Text>
              <Ionicons name="star" size={9} color={colors.textOnPrimary} />
              {reviews > 0 && (
                <Text style={styles.reviewCount}>
                  | {reviews >= 1000 ? `${(reviews / 1000).toFixed(1)}k` : reviews}
                </Text>
              )}
            </View>
          )}

          {/* OOS overlay */}
          {isOOS && (
            <View style={styles.oosOverlay}>
              <Text style={styles.oosText}>Out of Stock</Text>
            </View>
          )}
        </View>

        {/* ── Info block ── */}
        <View style={[styles.info, compact && styles.infoCompact]}>
          {/* Price — hero element */}
          <View style={styles.priceRow}>
            <Text style={[styles.price, compact && styles.priceCompact]}>
              ₹{Math.round(userPrice)}
            </Text>
            {discount > 0 && (
              <Text style={styles.originalPrice}>₹{Math.round(originalPrice)}</Text>
            )}
          </View>

          {/* Name — smaller, secondary */}
          <Text
            style={[styles.productName, compact && styles.productNameCompact]}
            numberOfLines={compact ? 1 : 2}
          >
            {product.name}
          </Text>

          {/* Urgency / delivery — hide "Free delivery" on compact mobile cards */}
          {isLowStock && (
            <View style={styles.metaRow}>
              <Text style={[styles.lowStock, compact && styles.lowStockCompact]}>
                Only {totalStock} left!
              </Text>
            </View>
          )}
          {!isLowStock && !compact && (
            <View style={styles.metaRow}>
              <Text style={styles.freeDelivery}>Free delivery</Text>
            </View>
          )}
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
});

export default ProductCard;

// ─── Styles ──────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  // Fully flat — no shadow, no border by default
  card: {
    backgroundColor: colors.background,
    borderRadius: borderRadius.card,
    overflow: 'hidden',
    ...(Platform.OS === 'web' ? { cursor: 'pointer' } as any : {}),
  },
  cardOOS: {
    opacity: 0.55,
  },

  imageWrapper: {
    position: 'relative',
  },

  // Glassmorphism wishlist
  wishlistBtn: {
    position: 'absolute',
    top: spacing.sm,
    right: spacing.sm,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(0,0,0,0.28)',
    justifyContent: 'center',
    alignItems: 'center',
    ...(Platform.OS === 'web' ? {
      cursor: 'pointer',
      backdropFilter: 'blur(4px)',
    } as any : {}),
  },

  // Quick Add — web hover bar at image bottom
  quickAddWeb: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(29,3,54,0.82)',
    paddingVertical: spacing.sm,
    alignItems: 'center',
    ...(Platform.OS === 'web' ? { cursor: 'pointer' } as any : {}),
  },
  quickAddWebText: {
    fontSize: 11,
    fontWeight: typography.fontWeight.semibold,
    letterSpacing: 1,
    color: colors.textOnPrimary,
    fontFamily: typography.fontFamily.default,
  },

  // Quick Add — mobile '+' pip
  quickAddMobile: {
    position: 'absolute',
    bottom: spacing.sm,
    right: spacing.sm,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quickAddMobileText: {
    fontSize: 18,
    fontWeight: typography.fontWeight.bold,
    color: colors.textOnPrimary,
    lineHeight: 22,
  },

  // Discount pill
  discountBadge: {
    position: 'absolute',
    top: spacing.sm,
    left: spacing.sm,
    backgroundColor: colors.primary,
    borderRadius: borderRadius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
  },
  discountBadgeText: {
    fontSize: 9,
    fontWeight: typography.fontWeight.bold,
    color: colors.accent,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },

  // Rating
  ratingBadge: {
    position: 'absolute',
    bottom: spacing.sm,
    left: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    backgroundColor: colors.starBg,
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: borderRadius.sm,
  },
  ratingText: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.bold,
    color: colors.textOnPrimary,
  },
  reviewCount: {
    fontSize: typography.fontSize.xs,
    color: 'rgba(255,255,255,0.85)',
    marginLeft: 2,
  },

  // OOS
  oosOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(252,250,248,0.72)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  oosText: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.bold,
    color: colors.textPrimary,
    backgroundColor: colors.surfaceElevated,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: borderRadius.sm,
  },

  // Info block
  info: {
    paddingHorizontal: spacing.sm,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
    gap: 3,
  },
  // Compact variant — tighter padding for small mobile cards
  infoCompact: {
    paddingHorizontal: 6,
    paddingTop: 6,
    paddingBottom: 8,
    gap: 2,
  },

  // Price — the hero element, shown FIRST and larger
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: spacing.xs,
    flexWrap: 'wrap',
  },
  price: {
    fontSize: typography.fontSize.lg,    // 16px — hero of the info block
    fontWeight: typography.fontWeight.bold,
    color: colors.textPrimary,
    fontFamily: typography.fontFamily.default,
  },
  // Compact: 13px price so it fits on one line in a narrow card
  priceCompact: {
    fontSize: 13,
  },
  originalPrice: {
    fontSize: typography.fontSize.xs,    // 10px — tiny, muted, line-through
    color: colors.textTertiary,
    textDecorationLine: 'line-through',
  },

  // Name — smaller than price, secondary
  productName: {
    fontSize: typography.fontSize.sm,    // 12px — subordinate to price
    fontWeight: typography.fontWeight.regular,
    color: colors.textSecondary,
    lineHeight: Math.round(typography.fontSize.sm * 1.4),
    fontFamily: typography.fontFamily.default,
  },
  // Compact: 10px name, single line
  productNameCompact: {
    fontSize: 10,
    lineHeight: 14,
  },

  freeDelivery: {
    fontSize: typography.fontSize.xs,
    color: colors.textTertiary,
  },
  lowStock: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.semibold,
    color: colors.warning,
  },
  lowStockCompact: {
    fontSize: 9,
  },
  metaRow: {
    marginTop: 1,
  },
});
