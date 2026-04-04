/**
 * AnnouncementBar
 *
 * Slim 32 px Deep-Plum bar that sits above the main header.
 *   Left  — auto-scrolling marquee ticker ("MEGA SALE · 70% OFF…")
 *   Right — "Become a Seller" tap target
 *
 * The ticker uses a looped Animated.Value translateX so it works on both
 * web and native with no external library.
 */

import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { colors, typography, spacing } from '~/theme';

const MESSAGES = [
  "🇮🇳  India's Lowest Prices — Guaranteed",
  '🚚  FREE Delivery on all orders above ₹499',
  '⚡  MEGA SALE: Up to 70% OFF on Bridal Wear',
  '✅  100% Authentic Products — Easy 7-Day Returns',
  '💎  NEW: Pure Banarasi Silk Collection — Shop Now',
  '🏷️  Use code JUST4U20 for Extra 20% OFF',
];

const TICKER_TEXT = MESSAGES.join('     ·     ') + '     ·     ';
const TICKER_SPEED = 60; // px per second
const CHAR_WIDTH   = 8.2; // approx width per character at 11px Inter

interface Props {
  onBecomeSeller: () => void;
  onHelpCenter?: () => void;
}

export default function AnnouncementBar({ onBecomeSeller, onHelpCenter }: Props) {
  const translateX = useRef(new Animated.Value(0)).current;
  const animRef    = useRef<Animated.CompositeAnimation | null>(null);

  // Total pixel width of one copy of the ticker text
  const totalWidth = Math.ceil(TICKER_TEXT.length * CHAR_WIDTH);

  useEffect(() => {
    const duration = (totalWidth / TICKER_SPEED) * 1000;

    const runLoop = () => {
      translateX.setValue(0);
      animRef.current = Animated.timing(translateX, {
        toValue: -totalWidth,
        duration,
        useNativeDriver: true,
      });
      animRef.current.start(({ finished }) => {
        if (finished) runLoop();
      });
    };
    runLoop();

    return () => animRef.current?.stop();
  }, [totalWidth]);

  return (
    <View style={styles.bar}>
      {/* ── Scrolling ticker ── */}
      <View style={styles.tickerContainer}>
        {/* Two copies side-by-side creates seamless loop */}
        <Animated.View
          style={[styles.ticker, { transform: [{ translateX }] }]}
        >
          <Text style={styles.tickerText} numberOfLines={1}>
            {TICKER_TEXT + TICKER_TEXT}
          </Text>
        </Animated.View>
      </View>

      {/* ── Right: utility links ── */}
      <View style={styles.rightLinks}>
        <TouchableOpacity
          onPress={onBecomeSeller}
          activeOpacity={0.7}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          style={Platform.OS === 'web' ? ({ cursor: 'pointer' } as any) : undefined}
        >
          <Text style={styles.utilLink}>Become a Seller</Text>
        </TouchableOpacity>

        <Text style={styles.utilSep}>|</Text>

        <TouchableOpacity
          onPress={onHelpCenter}
          activeOpacity={0.7}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          style={Platform.OS === 'web' ? ({ cursor: 'pointer' } as any) : undefined}
        >
          <Text style={styles.utilLink}>Help Center</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    height: 32,
    backgroundColor: colors.primary,   // Deep Plum
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
    overflow: 'hidden',
  },

  // Ticker takes all remaining space, clips text at edges
  tickerContainer: {
    flex: 1,
    overflow: 'hidden',
    marginRight: spacing.lg,
  },
  ticker: {
    flexDirection: 'row',
  },
  tickerText: {
    fontSize: 11,
    fontWeight: typography.fontWeight.semibold,
    color: '#FFFFFF',
    fontFamily: typography.fontFamily.default,
    letterSpacing: 0.3,
    ...(Platform.OS === 'web' ? ({ whiteSpace: 'nowrap' } as any) : {}),
  },

  rightLinks: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flexShrink: 0,
  },
  utilLink: {
    fontSize: 11,
    fontWeight: typography.fontWeight.semibold,
    color: colors.accent,           // Champagne Gold
    fontFamily: typography.fontFamily.default,
    letterSpacing: 0.4,
    ...(Platform.OS === 'web' ? ({ whiteSpace: 'nowrap' } as any) : {}),
  },
  utilSep: {
    fontSize: 10,
    color: 'rgba(255,255,255,0.25)',
    fontFamily: typography.fontFamily.default,
  },
});
