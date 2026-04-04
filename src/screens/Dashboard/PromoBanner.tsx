/**
 * PromoBanner — 21:9 wide high-energy promotional banner.
 *
 * Meesho / Ajio style:
 *   • Left panel: Sale copy (eyebrow, headline, discount %, CTA button)
 *   • Right panel: QR code placeholder ("Only on App")
 *   • Background: Deep Plum → Electric Magenta gradient
 *   • Aspect ratio 21:9 — wide and compact, keeps Flash Sale above the fold
 */

import React from 'react';
import {
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography, spacing, borderRadius } from '~/theme';

interface Props {
  onShopNow: () => void;
}

const MAX_BANNER_HEIGHT = 240; // cap on very wide desktop screens

export default function PromoBanner({ onShopNow }: Props) {
  const { width } = useWindowDimensions();
  // Compute 21:9 ratio height, but cap at MAX for large desktop screens
  const bannerHeight = Math.min(Math.round(width * (9 / 21)), MAX_BANNER_HEIGHT);
  const isDesktop = width >= 900;

  return (
    <View style={[styles.root, { height: bannerHeight }]}>
      {/* ── Gradient background ── */}
      <LinearGradient
        colors={['#2D033B', '#6B0F6E', '#9B1060', '#D4187D']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      {/* ── Decorative circles ── */}
      <View style={styles.decCircle1} />
      <View style={styles.decCircle2} />

      {/* ── Content row ── */}
      <View style={styles.contentRow}>

        {/* Left: sale copy */}
        <View style={styles.copyBlock}>
          <View style={styles.eyebrowRow}>
            <Ionicons name="flash" size={12} color={colors.accent} />
            <Text style={styles.eyebrow}>SAVINGS SALE</Text>
          </View>

          <Text style={styles.headline} numberOfLines={1}>Up to</Text>
          <Text style={styles.discount}>70% OFF</Text>
          <Text style={styles.subCopy} numberOfLines={1}>
            Bridal · Sarees · Kurtis · Kids
          </Text>

          <TouchableOpacity
            style={styles.shopBtn}
            onPress={onShopNow}
            activeOpacity={0.85}
            {...(Platform.OS === 'web' ? ({ cursor: 'pointer' } as any) : {})}
          >
            <Text style={styles.shopBtnText}>Shop Now</Text>
            <Ionicons name="arrow-forward" size={13} color={colors.primary} />
          </TouchableOpacity>
        </View>

        {/* Right: QR code placeholder — desktop only */}
        {isDesktop && (
          <View style={styles.qrBlock}>
            <View style={styles.qrBox}>
              <Ionicons name="qr-code-outline" size={56} color={colors.primary} />
            </View>
            <Text style={styles.qrLabel}>Only on App</Text>
            <Text style={styles.qrSub}>Scan for Extra 20% OFF</Text>
          </View>
        )}
      </View>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  root: {
    overflow: 'hidden',
    position: 'relative',
    borderRadius: borderRadius.card,
    marginHorizontal: spacing.lg,
  },

  // Decorative accent circles
  decCircle1: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(255,255,255,0.04)',
    top: -60,
    right: 80,
  },
  decCircle2: {
    position: 'absolute',
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(255,255,255,0.04)',
    bottom: -40,
    left: '40%',
  },

  contentRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    gap: spacing.xxl,
  },

  // ── Left copy block ──────────────────────────────────────────────────────
  copyBlock: {
    flex: 1,
    gap: 2,
  },
  eyebrowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 2,
  },
  eyebrow: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.accent,   // Champagne Gold
    fontFamily: typography.fontFamily.default,
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  headline: {
    fontSize: 16,
    fontWeight: '400',
    color: 'rgba(255,255,255,0.85)',
    fontFamily: typography.fontFamily.default,
  },
  discount: {
    fontSize: 40,
    fontWeight: '900',
    color: '#FFFFFF',
    fontFamily: typography.fontFamily.default,
    letterSpacing: -1,
    lineHeight: 44,
    marginBottom: 2,
  },
  subCopy: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.7)',
    fontFamily: typography.fontFamily.default,
    marginBottom: spacing.sm,
  },
  shopBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 4,
    backgroundColor: colors.accent,   // Champagne Gold
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm + 2,
    borderRadius: borderRadius.full,
  },
  shopBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.primary,
    fontFamily: typography.fontFamily.default,
    letterSpacing: 0.5,
  },

  // ── Right QR block ──────────────────────────────────────────────────────
  qrBlock: {
    alignItems: 'center',
    gap: spacing.xs,
    flexShrink: 0,
  },
  qrBox: {
    width: 88,
    height: 88,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    // Dashed border to signal "placeholder"
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  qrLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
    fontFamily: typography.fontFamily.default,
    letterSpacing: 0.3,
  },
  qrSub: {
    fontSize: 10,
    color: 'rgba(255,255,255,0.65)',
    fontFamily: typography.fontFamily.default,
    textAlign: 'center',
  },
});
