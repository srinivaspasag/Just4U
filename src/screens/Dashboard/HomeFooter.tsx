/**
 * HomeFooter — "More About Just4U"
 *
 * A production-grade footer that sits at the very bottom of the Home feed.
 * Sections (top → bottom):
 *   1. Trust Row       — 3 thin-line icons + Serif labels
 *   2. SEO / Magazine  — "The Just4U Experience" editorial copy (Inter 12px)
 *   3. Sitemap         — 4 link columns (Shopping · Policies · About · Social)
 *   4. Tag Cloud       — Popular Searches keywords separated by "|"
 *   5. Legal strip     — copyright + policy links
 *
 * Background: #F9F9F9 (off-white) to visually separate from the white product grid.
 * All text uses muted charcoal (#6B6B6B) so it doesn't compete with product content.
 */

import React from 'react';
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { colors, typography, spacing, borderRadius } from '~/theme';

// ─── Types ───────────────────────────────────────────────────────────────────

interface FooterProps {
  onNavigate: (route: string) => void;
}

// ─── Data ────────────────────────────────────────────────────────────────────

const TRUST_ITEMS = [
  { icon: 'shield' as const,    label: '100% Authentic',    sub: 'Verified sellers only' },
  { icon: 'refresh-cw' as const, label: '7-Day Returns',    sub: 'Hassle-free policy' },
  { icon: 'lock' as const,      label: 'Secure Payments',  sub: 'PCI-DSS compliant' },
];

const SEO_PARAS = [
  `India's textile heritage is one of the world's great artistic traditions — a living thread that runs through Varanasi's Banarasi silk looms, Kanchipuram's Kanjeevaram temples and the hand-block printers of Jaipur. Just4U was founded to bring this living craft directly to your doorstep, without the markup of middlemen and without compromise on authenticity.`,
  `Every piece in our collection is sourced from artisans and weaver co-operatives who have practised their craft across generations. The zari work you see on our Banarasi sarees uses genuine metallic threads spun to ancient specifications. The handloom Chanderi you find on our kurtas carries the slow rhythm of foot-operated looms — each metre a full day's work.`,
  `Our commitment extends beyond commerce. A portion of every sale goes directly to the Artisan Welfare Fund, supporting healthcare and skill-development for weaver families across six Indian states. When you shop at Just4U, you are not just buying a garment — you are investing in a legacy.`,
];

const SITEMAP_COLS = [
  {
    heading: 'Online Shopping',
    links: [
      { label: 'Sarees',          route: 'Products' },
      { label: 'Kurtis & Tops',   route: 'Products' },
      { label: 'Lehengas',        route: 'Products' },
      { label: 'Men\'s Wear',     route: 'Products' },
      { label: 'Kids & Toys',     route: 'Products' },
      { label: 'Jewellery',       route: 'Products' },
    ],
  },
  {
    heading: 'Customer Policies',
    links: [
      { label: 'Shipping Info',    route: 'RefundPolicy' },
      { label: 'Easy Returns',     route: 'RefundPolicy' },
      { label: 'Refund Policy',    route: 'RefundPolicy' },
      { label: 'Privacy Policy',   route: 'PrivacyPolicy' },
      { label: 'Terms & Conditions', route: 'TermsAndConditions' },
    ],
  },
  {
    heading: 'About Just4U',
    links: [
      { label: 'Our Story',        route: 'Profile' },
      { label: 'Become a Vendor',  route: 'JoinInfluencer' },
      { label: 'Join as Influencer', route: 'JoinInfluencer' },
      { label: 'Help & Support',   route: 'Profile' },
      { label: 'Careers',          route: 'Profile' },
    ],
  },
  {
    heading: 'Connect With Us',
    links: [
      { label: 'Instagram',        route: 'Profile' },
      { label: 'Facebook',         route: 'Profile' },
      { label: 'YouTube',          route: 'Profile' },
      { label: 'Pinterest',        route: 'Profile' },
      { label: 'WhatsApp',         route: 'Profile' },
    ],
  },
];

const POPULAR_SEARCHES = [
  'Sarees', 'Banarasi Saree', 'Kanjivaram Saree', 'Kurtis', 'Lehengas',
  'Bridal Wear', 'Anarkali Suits', 'Palazzo Sets', 'Salwar Kameez',
  'Ethnic Wear', 'Handloom Saree', 'Silk Saree', 'Cotton Sarees',
  'Party Wear', 'Office Wear', 'Zari Work', 'Embroidered Dupatta',
  'Jewellery', 'Bangles', 'Jhumkas', 'Maang Tikka', 'Necklace Sets',
];

// ─── Component ───────────────────────────────────────────────────────────────

export default function HomeFooter({ onNavigate }: FooterProps) {
  return (
    <View style={styles.root}>

      {/* ══════════ 1. Trust Row ══════════ */}
      <View style={styles.trustRow}>
        {TRUST_ITEMS.map((item, i) => (
          <React.Fragment key={item.label}>
            <View style={styles.trustItem}>
              <View style={styles.trustIconWrap}>
                <Feather name={item.icon} size={20} color={colors.primary} />
              </View>
              <Text style={styles.trustLabel}>{item.label}</Text>
              <Text style={styles.trustSub}>{item.sub}</Text>
            </View>
            {i < TRUST_ITEMS.length - 1 && <View style={styles.trustDivider} />}
          </React.Fragment>
        ))}
      </View>

      {/* ══════════ 2. Magazine / SEO section ══════════ */}
      <View style={styles.seoSection}>
        <Text style={styles.seoHeadline}>The Just4U Experience</Text>
        <View style={styles.seoAccentLine} />
        {SEO_PARAS.map((para, i) => (
          <Text key={i} style={styles.seoPara}>{para}</Text>
        ))}
      </View>

      {/* ══════════ 3. Sitemap — 4 columns ══════════ */}
      <View style={styles.sitemapSection}>
        {/* On narrow screens, scroll horizontally */}
        <ScrollView
          horizontal={Platform.OS !== 'web'}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.sitemapScroll}
          scrollEnabled={Platform.OS !== 'web'}
        >
          {SITEMAP_COLS.map((col) => (
            <View key={col.heading} style={styles.sitemapCol}>
              <Text style={styles.sitemapHeading}>{col.heading}</Text>
              {col.links.map((link) => (
                <TouchableOpacity
                  key={link.label}
                  onPress={() => onNavigate(link.route)}
                  activeOpacity={0.6}
                  style={
                    Platform.OS === 'web'
                      ? ({ cursor: 'pointer' } as any)
                      : undefined
                  }
                >
                  <Text style={styles.sitemapLink}>{link.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          ))}
        </ScrollView>
      </View>

      {/* ══════════ 4. Popular Searches tag cloud ══════════ */}
      <View style={styles.tagSection}>
        <Text style={styles.tagHeading}>Popular Searches</Text>
        <View style={styles.tagCloud}>
          {POPULAR_SEARCHES.map((tag, i) => (
            <React.Fragment key={tag}>
              <TouchableOpacity
                activeOpacity={0.6}
                style={
                  Platform.OS === 'web'
                    ? ({ cursor: 'pointer' } as any)
                    : undefined
                }
              >
                <Text style={styles.tagWord}>{tag}</Text>
              </TouchableOpacity>
              {i < POPULAR_SEARCHES.length - 1 && (
                <Text style={styles.tagSep}>|</Text>
              )}
            </React.Fragment>
          ))}
        </View>
      </View>

      {/* ══════════ 5. Legal strip ══════════ */}
      <View style={styles.legalStrip}>
        <View style={styles.legalLinks}>
          {[
            { label: 'Terms',   route: 'TermsAndConditions' },
            { label: 'Privacy', route: 'PrivacyPolicy' },
            { label: 'Refunds', route: 'RefundPolicy' },
          ].map((item, i) => (
            <React.Fragment key={item.route}>
              {i > 0 && <Text style={styles.legalDot}>·</Text>}
              <TouchableOpacity onPress={() => onNavigate(item.route)}>
                <Text style={styles.legalLink}>{item.label}</Text>
              </TouchableOpacity>
            </React.Fragment>
          ))}
        </View>
        <Text style={styles.copyright}>
          © {new Date().getFullYear()} Just4U. All rights reserved.
          {'\n'}Made with ♥ for India's artisans.
        </Text>
      </View>

    </View>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────────

const MUTED   = '#6B6B6B';
const DIMMER  = '#9A9A9A';
const DIVIDER = '#E4E4E4';

const styles = StyleSheet.create({
  root: {
    backgroundColor: '#F9F9F9',
    borderTopWidth: 1,
    borderTopColor: DIVIDER,
    // Stretch to full viewport width on web — the parent ResponsiveContainer
    // constrains inner text but we want the bg to bleed edge-to-edge
    marginHorizontal: -spacing.lg,   // cancel parent padding
  },

  // ── Trust Row ────────────────────────────────────────────────────────────────
  trustRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'center',
    paddingVertical: spacing.xxl,
    paddingHorizontal: spacing.xl,
    borderBottomWidth: 1,
    borderBottomColor: DIVIDER,
  },
  trustItem: {
    flex: 1,
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
  },
  trustIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: colors.borderLight,
    backgroundColor: colors.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  trustLabel: {
    fontSize: 12,
    fontWeight: typography.fontWeight.semibold,
    color: colors.textPrimary,
    fontFamily: typography.fontFamily.serif,
    textAlign: 'center',
    letterSpacing: 0.3,
  },
  trustSub: {
    fontSize: 10,
    color: MUTED,
    fontFamily: typography.fontFamily.default,
    textAlign: 'center',
  },
  trustDivider: {
    width: 1,
    height: 48,
    backgroundColor: DIVIDER,
    alignSelf: 'center',
  },

  // ── SEO / Magazine Section ────────────────────────────────────────────────────
  seoSection: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xxxl,
    paddingBottom: spacing.xxl,
    borderBottomWidth: 1,
    borderBottomColor: DIVIDER,
    maxWidth: 780,
    alignSelf: 'center',
    width: '100%',
  },
  seoHeadline: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.textPrimary,
    fontFamily: typography.fontFamily.serif,
    letterSpacing: 0.5,
    marginBottom: spacing.sm,
  },
  seoAccentLine: {
    width: 32,
    height: 2,
    backgroundColor: colors.accent,
    borderRadius: 1,
    marginBottom: spacing.lg,
  },
  seoPara: {
    fontSize: 12,
    color: MUTED,
    fontFamily: typography.fontFamily.default,
    lineHeight: 20,
    marginBottom: spacing.md,
    letterSpacing: 0.1,
  },

  // ── Sitemap ──────────────────────────────────────────────────────────────────
  sitemapSection: {
    paddingTop: spacing.xxl,
    paddingBottom: spacing.xl,
    borderBottomWidth: 1,
    borderBottomColor: DIVIDER,
  },
  sitemapScroll: {
    paddingHorizontal: spacing.xl,
    flexDirection: 'row',
    ...(Platform.OS === 'web'
      ? ({ flexWrap: 'wrap', gap: 0 } as any)
      : { gap: spacing.xxl }),
  },
  sitemapCol: {
    flex: Platform.OS === 'web' ? 1 : 0,
    minWidth: 150,
    paddingHorizontal: spacing.md,
    gap: spacing.sm,
  },
  sitemapHeading: {
    fontSize: 11,
    fontWeight: typography.fontWeight.bold,
    color: colors.textPrimary,
    fontFamily: typography.fontFamily.default,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    marginBottom: spacing.sm,
  },
  sitemapLink: {
    fontSize: 12,
    color: MUTED,
    fontFamily: typography.fontFamily.default,
    lineHeight: 22,
    letterSpacing: 0.1,
    ...(Platform.OS === 'web'
      ? ({ transition: 'color 0.15s ease' } as any)
      : {}),
  },

  // ── Tag Cloud ─────────────────────────────────────────────────────────────────
  tagSection: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xxl,
    paddingBottom: spacing.xl,
    borderBottomWidth: 1,
    borderBottomColor: DIVIDER,
  },
  tagHeading: {
    fontSize: 11,
    fontWeight: typography.fontWeight.bold,
    color: colors.textPrimary,
    fontFamily: typography.fontFamily.default,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    marginBottom: spacing.md,
  },
  tagCloud: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 0,
    rowGap: spacing.xs,
  },
  tagWord: {
    fontSize: 12,
    color: DIMMER,
    fontFamily: typography.fontFamily.default,
    paddingHorizontal: spacing.xs,
    lineHeight: 20,
    letterSpacing: 0.1,
    ...(Platform.OS === 'web'
      ? ({ transition: 'color 0.15s ease', cursor: 'pointer' } as any)
      : {}),
  },
  tagSep: {
    fontSize: 11,
    color: DIVIDER,
    fontFamily: typography.fontFamily.default,
    lineHeight: 20,
  },

  // ── Legal Strip ───────────────────────────────────────────────────────────────
  legalStrip: {
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.xl,
    alignItems: 'center',
    gap: spacing.sm,
  },
  legalLinks: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  legalDot: {
    fontSize: 12,
    color: DIVIDER,
    paddingHorizontal: spacing.xs,
  },
  legalLink: {
    fontSize: 11,
    color: DIMMER,
    fontFamily: typography.fontFamily.default,
    paddingHorizontal: spacing.xs,
    letterSpacing: 0.2,
  },
  copyright: {
    fontSize: 10,
    color: DIMMER,
    fontFamily: typography.fontFamily.default,
    textAlign: 'center',
    letterSpacing: 0.2,
    lineHeight: 16,
  },
});
