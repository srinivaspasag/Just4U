/**
 * FeatureStory — Premium Family Fashion carousel with 6 editorial photography slides.
 *
 * All images are AI-generated (owned by the project — no licensing issues).
 * Uses expo-image with priority loading on the first two slides to prevent flash.
 * Left-to-right gradient scrim ensures white text is always legible.
 */

import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
  Platform,
} from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, spacing, borderRadius, typography } from '~/theme';

// ─── Editorial slide data ─────────────────────────────────────────────────────

interface Editorial {
  id: string;
  imageSource: ReturnType<typeof require>;
  eyebrow: string;
  headline: string;
  tagline: string;
  cta: string;
  accent: string;
  scrimOpacity: number;
}

const EDITORIALS: Editorial[] = [
  {
    id: 'bridal',
    imageSource: require('~/assets/hero_bridal_sutra.png'),
    eyebrow: 'Bridal Collection · 2025',
    headline: 'The Bridal Sutra',
    tagline: 'Banarasi Silk · Zari Weaves · Heritage Craftsmanship',
    cta: 'Shop Bridal',
    accent: '#D4AF37',
    scrimOpacity: 0.18,
  },
  {
    id: 'heritage-saree',
    imageSource: require('~/assets/hero_heritage_saree.png'),
    eyebrow: 'Heritage Collection · Handcrafted',
    headline: 'Heritage Weaves',
    tagline: 'Grey Banarasi Silk · Red Zari Border · Palace Elegance',
    cta: 'Shop Sarees',
    accent: '#D4AF37',
    scrimOpacity: 0.15,
  },
  {
    id: 'little-divas',
    imageSource: require('~/assets/hero_little_divas.png'),
    eyebrow: 'Girls Festive · Ages 4–12',
    headline: 'Little Divas',
    tagline: 'Lehenga Choli · Mirror Work · Festival Ready',
    cta: 'Shop Girls',
    accent: '#FFB300',
    scrimOpacity: 0.12,
  },
  {
    id: 'groomsmen',
    imageSource: require('~/assets/hero_groomsmen_edit.png'),
    eyebrow: 'Royal Menswear',
    headline: 'The Groomsmen Edit',
    tagline: 'Sherwanis · Pathani Suits · Heritage Courtyard',
    cta: 'Shop Men',
    accent: '#D4AF37',
    scrimOpacity: 0.18,
  },
  {
    id: 'street-kings',
    imageSource: require('~/assets/hero_street_kings.png'),
    eyebrow: 'Young Men · Streetwear',
    headline: 'Street Kings',
    tagline: 'Leather Jackets · Graphic Tees · Slim Jeans · Sneakers',
    cta: 'Shop Streetwear',
    accent: '#FFFFFF',
    scrimOpacity: 0.10,
  },
  {
    id: 'sugar-spice',
    imageSource: require('~/assets/hero_sugar_spice.png'),
    eyebrow: 'Girls Western · Trending',
    headline: 'Sugar & Spice',
    tagline: 'Ruffled Dresses · Floral Fusion · Contemporary Kidswear',
    cta: 'Shop Trends',
    accent: '#1A1A1B',
    scrimOpacity: 0.08,
  },
  {
    id: 'tiny-traditions',
    imageSource: require('~/assets/hero_tiny_traditions.png'),
    eyebrow: 'Toddler Ethnic · 0–3 Yrs',
    headline: 'Tiny Traditions',
    tagline: 'Soft Cotton Ethnic Sets · Block Print · Handcrafted',
    cta: 'Shop Toddler',
    accent: '#FFB300',
    scrimOpacity: 0.15,
  },
  {
    id: 'urban-ethnic',
    imageSource: require('~/assets/hero_urban_ethnic.png'),
    eyebrow: 'Women Indo-Western',
    headline: 'Urban Ethnic',
    tagline: 'Palazzo Suits · Co-ord Sets · Modern Silhouettes',
    cta: 'Shop Now',
    accent: '#FFFFFF',
    scrimOpacity: 0.15,
  },
];

const CROSSFADE_DURATION   = 800;
const AUTO_ROTATE_INTERVAL = 5000;

// ─── Component ───────────────────────────────────────────────────────────────

interface Props {
  onExplorePress?: (editorial: Editorial) => void;
}

export default function FeatureStory({ onExplorePress }: Props) {
  const { width: screenWidth } = useWindowDimensions();
  const isDesktop = screenWidth >= 900;

  const heroHeight = isDesktop ? 550 : 350;

  const [activeIndex, setActiveIndex] = useState(0);
  const [nextIndex,   setNextIndex]   = useState(1);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Staggered entrance animations
  const eyebrowAnim  = useRef(new Animated.Value(0)).current;
  const headlineAnim = useRef(new Animated.Value(0)).current;
  const taglineAnim  = useRef(new Animated.Value(0)).current;
  const ctaAnim      = useRef(new Animated.Value(0)).current;
  const eyebrowY     = useRef(new Animated.Value(20)).current;
  const headlineY    = useRef(new Animated.Value(24)).current;
  const taglineY     = useRef(new Animated.Value(18)).current;
  const ctaY         = useRef(new Animated.Value(16)).current;

  useEffect(() => {
    const makeAnim = (opacity: Animated.Value, y: Animated.Value, delay: number) =>
      Animated.parallel([
        Animated.timing(opacity, { toValue: 1, duration: 500, delay, useNativeDriver: true }),
        Animated.timing(y,       { toValue: 0, duration: 500, delay, useNativeDriver: true }),
      ]);
    Animated.sequence([
      makeAnim(eyebrowAnim,  eyebrowY,  200),
      makeAnim(headlineAnim, headlineY, 0),
      makeAnim(taglineAnim,  taglineY,  0),
      makeAnim(ctaAnim,      ctaY,      0),
    ]).start();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const crossfadeTo = (idx: number) => {
    setNextIndex(idx);
    fadeAnim.setValue(0);
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: CROSSFADE_DURATION,
      useNativeDriver: true,
    }).start(() => setActiveIndex(idx));
  };

  useEffect(() => {
    timerRef.current = setInterval(() => {
      crossfadeTo((activeIndex + 1) % EDITORIALS.length);
    }, AUTO_ROTATE_INTERVAL);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeIndex]);

  const active = EDITORIALS[activeIndex];
  const next   = EDITORIALS[nextIndex];

  return (
    <View style={[styles.root, { height: heroHeight }]}>

      {/* ── Base image (current slide) ── */}
      <Image
        source={active.imageSource}
        style={StyleSheet.absoluteFill}
        contentFit="cover"
        contentPosition="top"
        transition={0}
        cachePolicy="memory"
        priority={activeIndex < 2 ? 'high' : 'normal'}
      />

      {/* ── Cross-fade image (next slide) ── */}
      <Animated.View style={[StyleSheet.absoluteFill, { opacity: fadeAnim }]}>
        <Image
          source={next.imageSource}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          contentPosition="top"
          cachePolicy="memory"
          priority={nextIndex < 2 ? 'high' : 'normal'}
        />
      </Animated.View>

      {/* ── Subtle left scrim — just enough for white text legibility ── */}
      <LinearGradient
        colors={[
          `rgba(0,0,0,${active.scrimOpacity})`,
          'rgba(0,0,0,0)',
        ]}
        start={{ x: 0, y: 0.5 }}
        end={{ x: 0.5, y: 0.5 }}
        style={StyleSheet.absoluteFill}
      />

      {/* ── Thin bottom strip — only darkens the very bottom for CTA ── */}
      <LinearGradient
        colors={['transparent', 'rgba(0,0,0,0.15)', 'rgba(0,0,0,0.42)']}
        locations={[0.65, 0.85, 1]}
        style={StyleSheet.absoluteFill}
      />

      {/* ── Editorial copy — left-aligned ── */}
      <View style={[styles.copy, isDesktop && styles.copyDesktop]}>

        {/* Eyebrow */}
        <Animated.View
          style={[styles.eyebrowRow, { opacity: eyebrowAnim, transform: [{ translateY: eyebrowY }] }]}
        >
          <View style={[styles.eyebrowAccent, { backgroundColor: active.accent }]} />
          <Text style={[styles.eyebrow, { color: active.accent }]}>
            {active.eyebrow}
          </Text>
        </Animated.View>

        {/* Headline */}
        <Animated.Text
          style={[
            styles.headline,
            isDesktop && styles.headlineDesktop,
            { opacity: headlineAnim, transform: [{ translateY: headlineY }] },
          ]}
        >
          {active.headline.toUpperCase()}
        </Animated.Text>

        {/* Tagline */}
        <Animated.Text
          style={[
            styles.tagline,
            { opacity: taglineAnim, transform: [{ translateY: taglineY }] },
          ]}
        >
          {active.tagline}
        </Animated.Text>

        {/* CTA button */}
        <Animated.View style={{ opacity: ctaAnim, transform: [{ translateY: ctaY }] }}>
          <TouchableOpacity
            style={[styles.ctaButton, { borderColor: active.accent }]}
            activeOpacity={0.8}
            onPress={() => onExplorePress?.(active)}
          >
            <Text style={[styles.ctaText, { color: active.accent }]}>
              {active.cta}{'  →'}
            </Text>
          </TouchableOpacity>
        </Animated.View>
      </View>

      {/* ── Slide indicator dots ── */}
      <View style={styles.dots}>
        {EDITORIALS.map((ed, i) => (
          <TouchableOpacity
            key={ed.id}
            onPress={() => {
              if (timerRef.current) clearInterval(timerRef.current);
              crossfadeTo(i);
            }}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <View
              style={[
                styles.dot,
                i === activeIndex && { width: 22, backgroundColor: active.accent },
              ]}
            />
          </TouchableOpacity>
        ))}
      </View>

      {/* ── Desktop slide counter ── */}
      {isDesktop && (
        <View style={styles.counter}>
          <Text style={styles.counterText}>
            {String(activeIndex + 1).padStart(2, '0')}
            {'  /  '}
            {String(EDITORIALS.length).padStart(2, '0')}
          </Text>
        </View>
      )}
    </View>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  root: {
    width: '100%',
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: '#0D0008',
  },

  copy: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xxxl + spacing.md,
    paddingTop: spacing.lg,
  },
  copyDesktop: {
    maxWidth: 560,
    paddingHorizontal: spacing.xxxl + spacing.xl,
    paddingBottom: spacing.xxxl + spacing.xxl,
  },

  eyebrowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  eyebrowAccent: {
    width: 24,
    height: 2,
    borderRadius: 1,
  },
  eyebrow: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 4,
    textTransform: 'uppercase',
    fontFamily: typography.fontFamily.default,
  },

  headline: {
    fontSize: 32,
    fontWeight: '800',
    letterSpacing: 4,
    lineHeight: 40,
    fontFamily: typography.fontFamily.serif,
    color: '#FFFFFF',
    marginBottom: spacing.sm,
    textTransform: 'uppercase',
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 6,
  },
  headlineDesktop: {
    fontSize: 46,
    lineHeight: 56,
    letterSpacing: 5,
  },

  tagline: {
    fontSize: 13,
    fontWeight: '400',
    letterSpacing: 0.5,
    color: 'rgba(255,255,255,0.85)',
    fontFamily: typography.fontFamily.default,
    marginBottom: spacing.xl,
    lineHeight: 20,
    textShadowColor: 'rgba(0,0,0,0.45)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },

  ctaButton: {
    alignSelf: 'flex-start',
    paddingVertical: spacing.sm + 3,
    paddingHorizontal: spacing.xxl,
    borderWidth: 1.5,
    borderRadius: borderRadius.pill,
    backgroundColor: 'rgba(255,255,255,0.10)',
    ...(Platform.OS === 'web'
      ? ({ cursor: 'pointer', transition: 'background-color 0.2s ease, transform 0.2s ease' } as any)
      : {}),
  },
  ctaText: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1.5,
    fontFamily: typography.fontFamily.default,
  },

  dots: {
    position: 'absolute',
    bottom: spacing.lg,
    right: spacing.xl,
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.35)',
  },

  counter: {
    position: 'absolute',
    bottom: spacing.lg + 24,
    right: spacing.xl,
  },
  counterText: {
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 2,
    color: 'rgba(255,255,255,0.50)',
    fontFamily: typography.fontFamily.default,
  },
});
