/**
 * FlashSaleSection
 *
 * A horizontal scroll strip placed immediately below the hero banner.
 * Features:
 *   • Live countdown timer in accent gold ("Ends in 04h : 20m : 15s")
 *   • Horizontal product card scroll using real products passed from Dashboard
 *   • "View All" CTA at the end of the strip
 *
 * Products are the first up-to-12 from `trendingProducts`.
 * If no products are loaded yet, skeleton placeholders fill the row.
 */

import React, { useEffect, useState, useCallback } from 'react';
import {
  Animated,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Image } from 'expo-image';
import { Feather } from '@expo/vector-icons';
import { colors, typography, spacing, borderRadius, PoshShadow } from '~/theme';
import type { Product } from '~/types/product';
import { getUserPrice } from '~/components/product/ProductCard';

// ─── Demo variety products ────────────────────────────────────────────────────
// These pad the Flash Sale strip to guarantee visible variety on first load.
// They are ONLY shown when the real API returns fewer than 6 products.
// Replace with real DB entries as the product catalogue grows.
const DEMO_FLASH_PRODUCTS = [
  {
    id: '_demo_western_1',
    name: 'Floral Western Top',
    image_url: 'https://picsum.photos/seed/western-top-1/130/173',
    variants: [{ price: 449, discount_percentage: 55, quantity: 50, sku: 'WT001', size: null, color: null, image_urls: [] }],
    stock_quantity: 50,
  },
  {
    id: '_demo_western_2',
    name: 'Striped Crop Top',
    image_url: 'https://picsum.photos/seed/western-top-2/130/173',
    variants: [{ price: 399, discount_percentage: 45, quantity: 50, sku: 'WT002', size: null, color: null, image_urls: [] }],
    stock_quantity: 50,
  },
  {
    id: '_demo_chudi_1',
    name: 'Cotton Choodidhar Set',
    image_url: 'https://picsum.photos/seed/churidar-set-1/130/173',
    variants: [{ price: 699, discount_percentage: 40, quantity: 50, sku: 'CS001', size: null, color: null, image_urls: [] }],
    stock_quantity: 50,
  },
  {
    id: '_demo_chudi_2',
    name: 'Silk Churidar Set',
    image_url: 'https://picsum.photos/seed/churidar-set-2/130/173',
    variants: [{ price: 899, discount_percentage: 35, quantity: 50, sku: 'CS002', size: null, color: null, image_urls: [] }],
    stock_quantity: 50,
  },
  {
    id: '_demo_kurti_1',
    name: 'Anarkali Kurti',
    image_url: 'https://picsum.photos/seed/kurti-anarkali/130/173',
    variants: [{ price: 549, discount_percentage: 50, quantity: 50, sku: 'KT001', size: null, color: null, image_urls: [] }],
    stock_quantity: 50,
  },
  {
    id: '_demo_kurti_2',
    name: 'Block Print Kurti',
    image_url: 'https://picsum.photos/seed/kurti-block/130/173',
    variants: [{ price: 499, discount_percentage: 48, quantity: 50, sku: 'KT002', size: null, color: null, image_urls: [] }],
    stock_quantity: 50,
  },
] as unknown as Product[];

// Sale ends at midnight IST — recalculate target each day
function getSaleEndTime(): Date {
  const now = new Date();
  // Set to end at 23:59:59 today in IST (UTC+5:30)
  const istOffset = 5.5 * 60 * 60 * 1000;
  const istNow = new Date(now.getTime() + istOffset);
  const endIST = new Date(
    Date.UTC(istNow.getUTCFullYear(), istNow.getUTCMonth(), istNow.getUTCDate(), 18, 29, 59)
  ); // 23:59:59 IST = 18:29:59 UTC
  // If already past, set to same time tomorrow
  if (now > endIST) endIST.setDate(endIST.getDate() + 1);
  return endIST;
}

function pad(n: number) {
  return String(n).padStart(2, '0');
}

function useCountdown() {
  const target = React.useRef(getSaleEndTime()).current;
  const [remaining, setRemaining] = useState(() => Math.max(0, target.getTime() - Date.now()));

  useEffect(() => {
    const id = setInterval(() => {
      const r = Math.max(0, target.getTime() - Date.now());
      setRemaining(r);
      if (r === 0) clearInterval(id);
    }, 1000);
    return () => clearInterval(id);
  }, [target]);

  const totalSec = Math.floor(remaining / 1000);
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return { h: pad(h), m: pad(m), s: pad(s) };
}

// Mini card used inside the horizontal scroll strip
function FlashCard({
  product,
  userSize,
  onPress,
  onAddToCart,
}: {
  product: Product;
  userSize?: string;
  onPress: (product: Product) => void;
  onAddToCart?: (product: Product) => void;
}) {
  const price    = getUserPrice(product, userSize);
  const variant  = product.variants?.[0];
  const discount = variant?.discount_percentage ?? (product as any).discount ?? 0;
  const imageUri = (product as any).image_url ||
    (product as any).images?.[0] ||
    product.variants?.[0]?.image_urls?.[0];

  return (
    <TouchableOpacity style={styles.flashCard} onPress={() => onPress(product)} activeOpacity={0.9}>
      {/* Image */}
      <View style={styles.flashImageWrap}>
        <Image
          source={imageUri ? { uri: imageUri } : undefined}
          style={styles.flashImage}
          contentFit="cover"
          cachePolicy="memory-disk"
          transition={200}
          placeholder={{ blurhash: 'L6PZfSi_.AyE_3t7t7R**0o#DgR4' }}
        />
        {discount > 0 && (
          <View style={styles.flashBadge}>
            <Text style={styles.flashBadgeText}>{Math.round(discount)}% OFF</Text>
          </View>
        )}

        {/* Add to Cart '+' button — absolute bottom-right */}
        {onAddToCart && (
          <TouchableOpacity
            style={styles.addBtn}
            onPress={e => { e.stopPropagation?.(); onAddToCart(product); }}
            hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
            activeOpacity={0.8}
          >
            <Text style={styles.addBtnText}>+</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Info */}
      <View style={styles.flashInfo}>
        {/* Price — hero: large & bold */}
        <Text style={styles.flashPrice}>₹{Math.round(price)}</Text>
        {/* Name — muted, smaller */}
        <Text style={styles.flashName} numberOfLines={1}>{product.name}</Text>
        {/* Free Delivery tag */}
        <Text style={styles.freeDelivery}>FREE Delivery</Text>
      </View>
    </TouchableOpacity>
  );
}

// Skeleton placeholder while loading
function FlashCardSkeleton({ anim }: { anim: Animated.Value }) {
  const opacity = anim.interpolate({ inputRange: [0, 1], outputRange: [0.4, 0.9] });
  return (
    <Animated.View style={[styles.flashCard, { opacity }]}>
      <View style={[styles.flashImageWrap, { backgroundColor: colors.skeleton }]} />
      <View style={styles.flashInfo}>
        <View style={{ width: 48, height: 14, borderRadius: 4, backgroundColor: colors.skeleton, marginBottom: 6 }} />
        <View style={{ width: 80, height: 11, borderRadius: 4, backgroundColor: colors.skeleton }} />
      </View>
    </Animated.View>
  );
}

interface Props {
  products: Product[];
  userSize?: string;
  isLoading: boolean;
  shimmerAnimation: Animated.Value;
  onProductPress: (product: Product) => void;
  onViewAll: () => void;
  onAddToCart?: (product: Product) => void;
}

export default function FlashSaleSection({
  products,
  userSize,
  isLoading,
  shimmerAnimation,
  onProductPress,
  onViewAll,
  onAddToCart,
}: Props) {
  const countdown = useCountdown();

  // Merge real products with demo variety items so the strip always shows ≥6 cards.
  // Demo items are appended only when real products fall short — real data takes priority.
  const MIN_ITEMS = 6;
  const real = products.slice(0, 12);
  const demoFill = real.length < MIN_ITEMS
    ? DEMO_FLASH_PRODUCTS.slice(0, MIN_ITEMS - real.length)
    : [];
  const items = [...real, ...demoFill];

  return (
    <View style={styles.root}>
      {/* ── Header row ── */}
      <View style={styles.headerRow}>
        <View style={styles.headerLeft}>
          {/* Flash icon + title */}
          <Feather name="zap" size={16} color={colors.accent} />
          <Text style={styles.title}>Flash Sale</Text>
        </View>

        {/* Countdown */}
        <View style={styles.countdownRow}>
          <Text style={styles.endsIn}>Ends in</Text>
          {([countdown.h, countdown.m, countdown.s] as string[]).map((unit, i) => (
            <React.Fragment key={i}>
              <View style={styles.timeBlock}>
                <Text style={styles.timeDigit}>{unit}</Text>
              </View>
              {i < 2 && <Text style={styles.timeSep}>:</Text>}
            </React.Fragment>
          ))}
        </View>

        {/* View all */}
        <TouchableOpacity
          onPress={onViewAll}
          activeOpacity={0.7}
          style={Platform.OS === 'web' ? ({ cursor: 'pointer' } as any) : undefined}
        >
          <Text style={styles.viewAll}>View All ›</Text>
        </TouchableOpacity>
      </View>

      {/* ── Horizontal scroll strip ── */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.strip}
      >
        {isLoading
          ? Array.from({ length: 6 }).map((_, i) => (
              <FlashCardSkeleton key={i} anim={shimmerAnimation} />
            ))
          : items.map(product => (
              <FlashCard
                key={product.id}
                product={product}
                userSize={userSize}
                onPress={onProductPress}
                onAddToCart={onAddToCart}
              />
            ))}
      </ScrollView>
    </View>
  );
}

const CARD_W = 130;

const styles = StyleSheet.create({
  root: {
    backgroundColor: colors.background,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: colors.borderLight,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xl,
  },

  // ── Header ──────────────────────────────────────────────────────────────────
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    flex: 1,
  },
  title: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.textPrimary,
    fontFamily: typography.fontFamily.default,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },

  // Countdown timer
  countdownRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    marginRight: spacing.md,
  },
  endsIn: {
    fontSize: 10,
    color: colors.textTertiary,
    fontFamily: typography.fontFamily.default,
    marginRight: 4,
  },
  timeBlock: {
    backgroundColor: colors.primary,
    borderRadius: 4,
    paddingHorizontal: 5,
    paddingVertical: 2,
    minWidth: 26,
    alignItems: 'center',
  },
  timeDigit: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.accent,
    fontFamily: typography.fontFamily.default,
    letterSpacing: 0.5,
  },
  timeSep: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.accent,
    fontFamily: typography.fontFamily.default,
  },

  viewAll: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.primary,
    fontFamily: typography.fontFamily.default,
    letterSpacing: 0.3,
  },

  // ── Product strip ────────────────────────────────────────────────────────────
  strip: {
    paddingHorizontal: spacing.xl,
    gap: spacing.md,
  },

  // Flash product card
  flashCard: {
    width: CARD_W,
    backgroundColor: colors.surfaceElevated,
    borderRadius: borderRadius.card,
    borderWidth: 1,
    borderColor: colors.borderLight,
    overflow: 'hidden',
    ...PoshShadow.sm,
  },
  flashImageWrap: {
    width: CARD_W,
    height: CARD_W * (4 / 3),
    backgroundColor: colors.skeleton,
    position: 'relative',
  },
  flashImage: {
    width: '100%',
    height: '100%',
  },
  flashBadge: {
    position: 'absolute',
    top: 6,
    left: 6,
    backgroundColor: colors.primary,
    borderRadius: 4,
    paddingHorizontal: 5,
    paddingVertical: 2,
  },
  flashBadgeText: {
    fontSize: 9,
    fontWeight: '700',
    color: colors.accent,
    fontFamily: typography.fontFamily.default,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  // Add-to-Cart '+' button
  addBtn: {
    position: 'absolute',
    bottom: 6,
    right: 6,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...(Platform.OS === 'web' ? { cursor: 'pointer' } as any : {}),
  },
  addBtnText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
    lineHeight: 24,
    marginTop: -1,
  },

  flashInfo: {
    padding: spacing.sm,
    gap: 2,
  },
  // Price is the hero — larger and bolder
  flashPrice: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.textPrimary,
    fontFamily: typography.fontFamily.default,
  },
  flashName: {
    fontSize: 11,
    color: colors.textSecondary,
    fontFamily: typography.fontFamily.default,
    lineHeight: 15,
  },
  freeDelivery: {
    fontSize: 10,
    fontWeight: '600',
    color: '#2E7D32',   // material green — signals "free"
    fontFamily: typography.fontFamily.default,
    letterSpacing: 0.2,
  },
});
