import React, { useRef, useState, useEffect } from 'react';
import { View, ScrollView, TouchableOpacity, StyleSheet, useWindowDimensions, Platform } from 'react-native';
import { Image } from 'expo-image';
import { colors, spacing, borderRadius, responsive, breakpoints, isWeb } from '~/theme';

interface Banner {
  id: string;
  image_url: string;
  link_type?: 'category' | 'product' | 'url';
  link_value?: string;
}

interface Props {
  banners: Banner[];
  onBannerPress?: (banner: Banner) => void;
}

const AUTO_SCROLL_INTERVAL = 4000;

export default function BannerCarousel({ banners, onBannerPress }: Props) {
  if (!banners || banners.length === 0) return null;

  const { width: screenWidth } = useWindowDimensions();
  const scrollRef = useRef<ScrollView>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const pad = responsive.sectionPadding(screenWidth);
  const contentWidth = Math.min(screenWidth, 1240);
  const bannerWidth = contentWidth - pad * 2;
  const bannerHeight = screenWidth >= breakpoints.lg ? 280 : screenWidth >= breakpoints.md ? 220 : 160;

  const displayBanners = banners.length > 0 ? banners : DEFAULT_BANNERS;

  useEffect(() => {
    if (displayBanners.length <= 1) return;
    timerRef.current = setInterval(() => {
      setActiveIndex(prev => {
        const next = (prev + 1) % displayBanners.length;
        scrollRef.current?.scrollTo({ x: next * (bannerWidth + spacing.md), animated: true });
        return next;
      });
    }, AUTO_SCROLL_INTERVAL);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [displayBanners.length, bannerWidth]);

  const handleScroll = (e: any) => {
    const x = e.nativeEvent.contentOffset.x;
    const idx = Math.round(x / (bannerWidth + spacing.md));
    if (idx !== activeIndex && idx >= 0 && idx < displayBanners.length) {
      setActiveIndex(idx);
    }
  };

  const handleBannerPress = (banner: Banner) => {
    if (timerRef.current) clearInterval(timerRef.current);
    onBannerPress?.(banner);
  };

  return (
    <View style={styles.container}>
      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled={false}
        snapToInterval={bannerWidth + spacing.md}
        decelerationRate="fast"
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: pad }}
        onMomentumScrollEnd={handleScroll}
        scrollEventThrottle={16}
      >
        {displayBanners.map((banner, i) => (
          <TouchableOpacity
            key={banner.id}
            activeOpacity={0.9}
            onPress={() => handleBannerPress(banner)}
            style={[styles.bannerItem, {
              width: bannerWidth,
              height: bannerHeight,
              marginRight: i < displayBanners.length - 1 ? spacing.md : 0,
            }]}
          >
            <Image
              source={{ uri: banner.image_url }}
              style={[styles.bannerImage, { width: bannerWidth, height: bannerHeight }]}
              contentFit="cover"
              transition={300}
              cachePolicy="memory-disk"
            />
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Dot indicators */}
      {displayBanners.length > 1 && (
        <View style={styles.dots}>
          {displayBanners.map((_, i) => (
            <View key={i} style={[styles.dot, i === activeIndex && styles.dotActive]} />
          ))}
        </View>
      )}
    </View>
  );
}

const DEFAULT_BANNERS: Banner[] = [
  { id: 'b1', image_url: 'https://images.unsplash.com/photo-1607083206869-4c7672e72a8a?w=1200&h=400&fit=crop', link_type: 'category', link_value: 'trending' },
  { id: 'b2', image_url: 'https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=1200&h=400&fit=crop', link_type: 'category', link_value: 'best_seller' },
  { id: 'b3', image_url: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=1200&h=400&fit=crop', link_type: 'url' },
];

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.background,
    paddingVertical: spacing.lg,
  },
  bannerItem: {
    borderRadius: borderRadius.lg,
    overflow: 'hidden',
    backgroundColor: colors.surface,
  },
  bannerImage: {
    borderRadius: borderRadius.lg,
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: spacing.md,
    gap: spacing.sm,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.borderLight,
  },
  dotActive: {
    backgroundColor: colors.primary,
    width: 20,
    borderRadius: 4,
  },
});
