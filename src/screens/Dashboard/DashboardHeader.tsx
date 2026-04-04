import React, { useState, useRef, useCallback } from 'react';
import { View, Text, TouchableOpacity, TextInput, StyleSheet, useWindowDimensions, Platform, ScrollView } from 'react-native';
import { useNavigation, CommonActions } from '@react-navigation/native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ResponsiveContainer } from '~/components/ui/ResponsiveContainer';
import { colors, typography, spacing, borderRadius, shadows, PoshShadow, isWeb, breakpoints } from '~/theme';
import type { Address } from './hooks/useDashboardData';
import type { Category } from '~/types/product';

// ── Trust bar items ─────────────────────────────────────────────────────────
const TRUST_ITEMS = [
  { icon: 'refresh-outline' as const,        label: '7 Days Easy Return'  },
  { icon: 'cash-outline' as const,           label: 'Cash on Delivery'    },
  { icon: 'pricetag-outline' as const,       label: "India's Lowest Prices" },
] as const;

// Static sub-links per category column in the mega dropdown
const SUB_LINKS = ['View All', 'Trending', 'New Arrivals', "Shoppers' Favourite", 'Best Sellers'];
function chunkArray<T>(arr: T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < arr.length; i += size) chunks.push(arr.slice(i, i + size));
  return chunks;
}

// Top-level nav groups — categories get bucketed into these by keyword matching.
// Anything that doesn't match a specific group falls into "Women" (the default for this fashion app).
interface CategoryGroup {
  id: string;
  label: string;
  icon: string;           // Ionicons name
  keywords: string[];     // matched against lowercase category name
  featuredType?: string;  // if set, clicking the group header navigates to featured products
  defaultGroup?: boolean; // catches all unmatched categories
}

const CATEGORY_GROUPS: CategoryGroup[] = [
  {
    id: 'popular',
    label: 'Popular',
    icon: 'flame-outline',
    keywords: [],
    featuredType: 'trending',
  },
  {
    id: 'women',
    label: 'Women',
    icon: 'woman-outline',
    keywords: [
      'saree', 'sari', 'kurti', 'kurtis', 'lehenga', 'salwar', 'suit', 'top', 'tops',
      'dress', 'western', 'dupatta', 'material', 'plazo', 'palazzo', 'legging',
      'set', 'blouse', 'lingerie', 'gown', 'jacket', 'coord', 'anarkali', 'ethnic',
      'churidar', 'skirt', 'kurta', 'cotton', 'silk', 'chiffon', 'georgette', 'net',
      'bridal', 'partywear', 'casual', 'pcs', 'piece', 'combo',
    ],
    defaultGroup: true,  // all uncategorised items fall here
  },
  {
    id: 'men',
    label: 'Men',
    icon: 'man-outline',
    keywords: ['men', 'shirt', 'trouser', 'pant', 'dhoti', 'sherwani', 'blazer', 'kurta pyjama'],
  },
  {
    id: 'kids',
    label: 'Kids & Toys',
    icon: 'happy-outline',
    keywords: ['kids', 'baby', 'toy', 'children', 'boys', 'girls', 'infant', 'junior'],
  },
  {
    id: 'bags',
    label: 'Bags & Footwear',
    icon: 'bag-handle-outline',
    keywords: ['bag', 'footwear', 'shoe', 'sandal', 'heel', 'purse', 'handbag', 'wallet', 'clutch', 'slipper', 'chappal'],
  },
  {
    id: 'home',
    label: 'Home & Kitchen',
    icon: 'home-outline',
    keywords: ['home', 'kitchen', 'bed', 'curtain', 'decor', 'pillow', 'towel', 'table', 'sofa'],
  },
  {
    id: 'beauty',
    label: 'Beauty & Health',
    icon: 'flower-outline',
    keywords: ['beauty', 'health', 'cosmetic', 'skin', 'makeup', 'hair', 'spa', 'wellness'],
  },
  {
    id: 'jewellery',
    label: 'Jewellery & Accessories',
    icon: 'diamond-outline',
    keywords: ['jewel', 'necklace', 'earring', 'bangle', 'ring', 'bracelet', 'accessory', 'accessories', 'pendant', 'chain', 'anklet'],
  },
  {
    id: 'electronics',
    label: 'Electronics',
    icon: 'phone-portrait-outline',
    keywords: ['electronic', 'phone', 'mobile', 'gadget', 'laptop', 'tablet', 'watch', 'smart'],
  },
];

/** Returns the group this category belongs to */
function getGroupForCategory(cat: Category): CategoryGroup {
  const name = cat.name.toLowerCase();
  for (const group of CATEGORY_GROUPS) {
    if (group.defaultGroup) continue; // skip default on first pass
    if (group.keywords.some(kw => name.includes(kw))) return group;
  }
  // Fall back to the defaultGroup (Women)
  return CATEGORY_GROUPS.find(g => g.defaultGroup) ?? CATEGORY_GROUPS[1];
}

/** Build group → categories mapping from the flat list */
function buildGroupMap(categories: Category[]): Map<string, Category[]> {
  const map = new Map<string, Category[]>(CATEGORY_GROUPS.map(g => [g.id, []]));
  for (const cat of categories) {
    const group = getGroupForCategory(cat);
    map.get(group.id)?.push(cat);
  }
  // "Popular" shows ALL categories (not filtered)
  map.set('popular', categories);
  return map;
}

interface Props {
  userData: any;
  selectedAddress: Address | null;
  wishlistUnreadCount: number;
  cartCount: number;
  searchText: string;
  categories: Category[];
  onSearchTextChange: (text: string) => void;
  onOpenAddressSheet: () => void;
  onOpenCoinsModal: () => void;
  onNavigateWishlist: () => void;
  onNavigateProfile: () => void;
  onNavigateCart: () => void;
  onNavigateCategory: (category: Category) => void;
  onNavigateFeatured?: (featuredType: string) => void;
  onNavigateSeller: () => void;
  /** Scroll offset passed from parent ScrollView — drives glassmorphism opacity */
  scrollY?: number;
}

// Groups that are always shown in nav even if no DB categories match yet
const PINNED_GROUP_IDS = ['popular', 'women', 'men', 'kids', 'jewellery'];

export default function DashboardHeader({
  userData, selectedAddress, wishlistUnreadCount, cartCount, searchText, categories,
  onSearchTextChange, onOpenAddressSheet, onOpenCoinsModal,
  onNavigateWishlist, onNavigateProfile, onNavigateCart, onNavigateCategory,
  onNavigateFeatured, onNavigateSeller, scrollY = 0,
}: Props) {
  const { width } = useWindowDimensions();
  const isDesktop = isWeb && width >= breakpoints.lg;

  // Glassmorphism: interpolate header bg-opacity 0→1 over the first 80px of scroll
  const glassOpacity = Math.min(1, scrollY / 80);
  // 0 = fully transparent (top of page), 1 = fully opaque cream background
  const headerBg = Platform.OS === 'web'
    ? `rgba(252, 250, 248, ${0.72 + glassOpacity * 0.28})`
    : colors.background;
  const navigation = useNavigation<any>();
  const handleLogoPress = useCallback(() => {
    // CommonActions.reset pops the entire stack back to Home regardless of depth.
    // This works whether the user is on ProductDetails, Products, or any nested screen.
    navigation.dispatch(
      CommonActions.reset({ index: 0, routes: [{ name: 'Home' as never }] })
    );
  }, [navigation]);

  // Build group → categories mapping once per categories change
  const groupMap = React.useMemo(() => buildGroupMap(categories), [categories]);

  // Always show pinned groups + any group that has categories
  const visibleGroups = React.useMemo(
    () => CATEGORY_GROUPS.filter(g =>
      PINNED_GROUP_IDS.includes(g.id) || (groupMap.get(g.id)?.length ?? 0) > 0
    ),
    [groupMap]
  );

  // Dropdown state — click or hover opens it
  const [activeGroupId, setActiveGroupId] = useState<string | null>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Track nav bar bottom position so fixed dropdown can sit right below it
  const [navBarBottom, setNavBarBottom] = useState(110);
  const navBarRef = useRef<any>(null);

  const openMenu = useCallback((groupId: string) => {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    setActiveGroupId(groupId);
  }, []);

  const closeMenu = useCallback(() => {
    setActiveGroupId(null);
  }, []);

  const scheduleClose = useCallback(() => {
    closeTimerRef.current = setTimeout(() => setActiveGroupId(null), 320);
  }, []);

  const cancelClose = useCallback(() => {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
  }, []);

  // Toggle dropdown on click — always opens, even for empty groups (shows "Coming Soon")
  const handleGroupPress = useCallback((group: CategoryGroup) => {
    if (activeGroupId === group.id) {
      closeMenu();
    } else {
      openMenu(group.id);
    }
  }, [activeGroupId, openMenu, closeMenu]);

  // Measure nav bar bottom once on mount (and on resize).
  // Using useEffect avoids the jitter caused by measuring inside onLayout
  // every time any child re-renders.
  React.useEffect(() => {
    if (Platform.OS !== 'web') return;

    const measure = () => {
      try {
        let el = navBarRef.current as any;
        if (el && !el.getBoundingClientRect) {
          const { findDOMNode } = require('react-dom');
          el = findDOMNode(el);
        }
        if (el?.getBoundingClientRect) {
          setNavBarBottom(el.getBoundingClientRect().bottom);
        }
      } catch { /* keep default */ }
    };

    // First measurement — give React a frame to finish painting
    const t = setTimeout(measure, 120);
    (window as any).addEventListener('resize', measure);
    return () => {
      clearTimeout(t);
      (window as any).removeEventListener('resize', measure);
    };
  // Only run once on mount (deps intentionally empty)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Web-only hover props helper
  const hoverProps = (groupId: string) =>
    Platform.OS === 'web'
      ? ({ onMouseEnter: () => openMenu(groupId), onMouseLeave: scheduleClose } as any)
      : {};

  // Left sidebar featured links per group
  const FEATURED_LINKS: Record<string, string[]> = {
    popular:   ['New Arrivals', 'Trending Now', 'Best Sellers', "Shoppers' Choice", 'Clearance Sale'],
    women:     ['New Arrivals', 'Trending Sarees', 'Kurti Collections', 'Party Wear', 'Ethnic Wear'],
    men:       ['New Arrivals', 'Trending Shirts', 'Trousers & Chinos', 'Ethnic Wear', 'Winter Wear'],
    kids:      ['New Arrivals', 'Boys Clothing', 'Girls Clothing', 'Toys & Games', 'School Essentials'],
    bags:      ['New Arrivals', 'Handbags', 'Backpacks', 'Footwear', 'Wallets & Clutches'],
    home:      ['New Arrivals', 'Bedding & Pillows', 'Kitchen Essentials', 'Home Decor', 'Bath & Linen'],
    beauty:    ['New Arrivals', 'Skincare', 'Makeup', 'Hair Care', 'Fragrances'],
    jewellery: ['New Arrivals', 'Gold Plated', 'Silver Jewellery', 'Bridal Jewellery', 'Everyday Wear'],
    electronics: ['New Arrivals', 'Smartphones', 'Earphones', 'Smart Watches', 'Accessories'],
  };

  // Mega dropdown — Meesho-style two-panel layout
  // Rendered via ReactDOM.createPortal on web so it escapes the header DOM tree
  // and is guaranteed to float above all page content.
  const renderMegaDropdown = () => {
    if (!activeGroupId) return null;
    const groupCats = groupMap.get(activeGroupId) ?? [];
    const activeGroup = CATEGORY_GROUPS.find(g => g.id === activeGroupId)!;
    if (!activeGroup) return null;

    const featuredLinks = FEATURED_LINKS[activeGroupId] ?? SUB_LINKS;
    const COLS = Math.min(3, Math.ceil(groupCats.length / 4) || 1);
    const colChunks = chunkArray(groupCats, Math.max(1, Math.ceil(groupCats.length / COLS)));

    const navigateGroup = () => {
      closeMenu();
      if (groupCats.length > 0) onNavigateCategory(groupCats[0]);
      else if (activeGroup.featuredType && onNavigateFeatured) onNavigateFeatured(activeGroup.featuredType);
    };

    // Build the panel JSX (shared between web portal and native inline)
    const panel = (
      <View
        style={styles.megaDrop}
        {...(Platform.OS === 'web'
          ? ({ onMouseEnter: cancelClose, onMouseLeave: scheduleClose } as any)
          : {})}
      >
        <ResponsiveContainer>
          <View style={styles.megaBody}>

            {/* ── LEFT SIDEBAR ── */}
            <View style={styles.megaSidebar}>
              <Text style={styles.megaSidebarHeading}>Featured</Text>
              {featuredLinks.map((link) => (
                <TouchableOpacity key={link} style={styles.megaSidebarItem} onPress={navigateGroup} activeOpacity={0.7}>
                  <Text style={styles.megaSidebarText}>{link}</Text>
                </TouchableOpacity>
              ))}
              <View style={styles.megaSidebarDivider} />
              <TouchableOpacity style={styles.megaSidebarAllLink} onPress={navigateGroup} activeOpacity={0.7}>
                <Text style={styles.megaSidebarAllText}>All {activeGroup.label}</Text>
                <Ionicons name="chevron-forward" size={13} color={colors.primary} />
              </TouchableOpacity>
            </View>

            {/* ── VERTICAL SEPARATOR ── */}
            <View style={styles.megaVertDivider} />

            {/* ── RIGHT PANEL ── */}
            <View style={styles.megaRightPanel}>
              {groupCats.length === 0 ? (
                <View style={styles.megaEmptyState}>
                  <Ionicons name="hourglass-outline" size={32} color={colors.textDisabled} />
                  <Text style={styles.megaEmptyText}>Coming Soon</Text>
                  <Text style={styles.megaEmptySubtext}>Products will appear here soon.</Text>
                </View>
              ) : (
                <>
                  <Text style={styles.megaRightHeading}>All {activeGroup.label}</Text>
                  <View style={styles.megaCatGrid}>
                    {colChunks.map((col, ci) => (
                      <View key={ci} style={styles.megaCatCol}>
                        {col.map((cat) => (
                          <TouchableOpacity
                            key={cat.id}
                            style={styles.megaCatItem}
                            onPress={() => { closeMenu(); onNavigateCategory(cat); }}
                            activeOpacity={0.7}
                          >
                            <Text style={styles.megaCatText}>{cat.name}</Text>
                          </TouchableOpacity>
                        ))}
                      </View>
                    ))}
                  </View>
                </>
              )}
            </View>
          </View>

          {/* Trust footer */}
          <View style={styles.megaFooter}>
            {['🚚  Free Delivery', '↩️  7-Day Easy Return', '💳  Cash on Delivery', '🏷️  Lowest Prices'].map(t => (
              <Text key={t} style={styles.megaFooterText}>{t}</Text>
            ))}
          </View>
        </ResponsiveContainer>
      </View>
    );

    // On web: render via portal into document.body — bypasses ALL overflow/z-index parent issues
    if (Platform.OS === 'web') {
      try {
        // eslint-disable-next-line @typescript-eslint/no-var-requires
        const { createPortal } = require('react-dom');

        // Invisible click-away backdrop
        const backdropStyle: React.CSSProperties = {
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          zIndex: 99998, background: 'transparent', cursor: 'default',
        };

        // Floating panel wrapper — CSS handles smooth fade + blur so there
        // is no React re-render stutter during the transition.
        const floatStyle: React.CSSProperties = {
          position: 'fixed',
          top: navBarBottom,
          left: 0,
          right: 0,
          zIndex: 99999,
          opacity: 1,
          // 200 ms ease-in-out fade — eliminates the "snap" flash
          animation: 'j4u-drop-in 0.18s ease-out both',
        };

        // Inject keyframes once (idempotent guard via dataset flag)
        if (typeof document !== 'undefined' && !(document as any).__j4uDropKeyframe) {
          (document as any).__j4uDropKeyframe = true;
          const s = document.createElement('style');
          s.textContent = `
            @keyframes j4u-drop-in {
              from { opacity: 0; transform: translateY(-6px); }
              to   { opacity: 1; transform: translateY(0); }
            }
          `;
          document.head.appendChild(s);
        }

        const bridgeStyle: React.CSSProperties = {
          position: 'fixed',
          top: Math.max(0, navBarBottom - 18),
          left: 0,
          right: 0,
          height: 20,
          zIndex: 99999,
          background: 'transparent',
        };

        return createPortal(
          <>
            <div style={backdropStyle} onClick={closeMenu} />
            <div
              style={bridgeStyle}
              onMouseEnter={cancelClose}
              onMouseLeave={scheduleClose}
            />
            <div style={floatStyle} onMouseEnter={cancelClose} onMouseLeave={scheduleClose}>
              {panel}
            </div>
          </>,
          document.body
        );
      } catch {
        return panel;
      }
    }

    return panel;
  };

  // Desktop: icons stacked with text labels + Supplier / Investor text links
  // Mobile: icon-only, compact
  const actionIcons = (
    <View style={styles.actions}>

      {/* Desktop-only: Become a Supplier & Investor Relations text links */}
      {isDesktop && (
        <>
          <TouchableOpacity
            style={[styles.actionBtn, styles.textLinkBtn]}
            onPress={onNavigateSeller}
            activeOpacity={0.7}
          >
            <Ionicons name="storefront-outline" size={20} color={colors.textSecondary} />
            <Text style={styles.actionLabel}>Become a{'\n'}Supplier</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionBtn, styles.textLinkBtn]}
            activeOpacity={0.7}
          >
            <Ionicons name="trending-up-outline" size={20} color={colors.textSecondary} />
            <Text style={styles.actionLabel}>Investor{'\n'}Relations</Text>
          </TouchableOpacity>

          <View style={styles.actionDivider} />
        </>
      )}

      {/* Coins — desktop only */}
      {isDesktop && (
        <TouchableOpacity style={styles.actionBtn} onPress={onOpenCoinsModal} activeOpacity={0.7}>
          <View style={styles.coinPill}>
            <MaterialCommunityIcons name="star-four-points" size={14} color={colors.primary} />
            <Text style={styles.coinCount}>{userData?.coin_balance || 0}</Text>
          </View>
          {isDesktop && <Text style={styles.actionLabel}>Coins</Text>}
        </TouchableOpacity>
      )}

      {/* Wishlist */}
      <TouchableOpacity style={styles.actionBtn} onPress={onNavigateWishlist}>
        <Ionicons name="heart-outline" size={22} color={colors.textPrimary} />
        {wishlistUnreadCount > 0 && (
          <View style={styles.badge}><Text style={styles.badgeText}>{wishlistUnreadCount > 9 ? '9+' : wishlistUnreadCount}</Text></View>
        )}
        {isDesktop && <Text style={styles.actionLabel}>Wishlist</Text>}
      </TouchableOpacity>

      {/* Cart */}
      <TouchableOpacity style={styles.actionBtn} onPress={onNavigateCart}>
        <Ionicons name="bag-outline" size={22} color={colors.textPrimary} />
        {cartCount > 0 && (
          <View style={styles.badge}><Text style={styles.badgeText}>{cartCount > 9 ? '9+' : cartCount}</Text></View>
        )}
        {isDesktop && <Text style={styles.actionLabel}>Cart</Text>}
      </TouchableOpacity>

      {/* Profile */}
      <TouchableOpacity style={styles.actionBtn} onPress={onNavigateProfile}>
        <Ionicons name="person-outline" size={22} color={colors.textPrimary} />
        {isDesktop && <Text style={styles.actionLabel}>Profile</Text>}
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView
      edges={['top']}
      style={[
        styles.safeHeader,
        Platform.OS === 'web'
          ? ({
              backgroundColor: headerBg,
              backdropFilter: glassOpacity < 1 ? 'blur(12px)' : 'none',
              WebkitBackdropFilter: glassOpacity < 1 ? 'blur(12px)' : 'none',
              transition: 'background-color 0.25s ease, backdrop-filter 0.25s ease',
            } as any)
          : { backgroundColor: colors.background },
      ]}
    >
      {/* ── Top bar ── */}
      <ResponsiveContainer>
        <View style={styles.header}>

          {/* ─── DESKTOP layout: [Logo far-left] [Search wide-center] [Icons far-right] ─── */}
          {isDesktop ? (
            <View style={styles.desktopTopRow}>

              {/* Far left: JUST4U logo */}
              <TouchableOpacity
                onPress={handleLogoPress}
                activeOpacity={0.8}
                style={[
                  styles.desktopLogoBtn,
                  Platform.OS === 'web' ? ({ cursor: 'pointer' } as any) : undefined,
                ]}
              >
                <Text style={styles.logoText}>JUST4U</Text>
              </TouchableOpacity>

              {/* Center: wide search — flex:1 so it takes all remaining space */}
              <View style={styles.desktopSearch}>
                <Ionicons name="search" size={18} color={colors.textTertiary} />
                <TextInput
                  style={styles.desktopSearchInput}
                  placeholder="Try Sarees, Kurtis, or Brands…"
                  placeholderTextColor={colors.textTertiary}
                  value={searchText}
                  onChangeText={onSearchTextChange}
                  returnKeyType="search"
                />
                {searchText.length > 0 && (
                  <TouchableOpacity onPress={() => onSearchTextChange('')}>
                    <Ionicons name="close-circle" size={18} color={colors.textTertiary} />
                  </TouchableOpacity>
                )}
              </View>

              {/* Far right: action icons */}
              {actionIcons}
            </View>
          ) : (
            /* ─── MOBILE layout: [Logo + Location left] [Actions right] ─── */
            <View style={styles.topRow}>
              <View style={styles.brandSection}>
                <TouchableOpacity
                  onPress={handleLogoPress}
                  activeOpacity={0.75}
                  style={Platform.OS === 'web' ? ({ cursor: 'pointer' } as any) : undefined}
                >
                  <Text style={styles.logoText}>JUST4U</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.locationPill} onPress={onOpenAddressSheet}>
                  <Ionicons name="location-sharp" size={14} color={colors.primary} />
                  <Text style={styles.locationText} numberOfLines={1}>
                    {selectedAddress ? selectedAddress.city : 'Location'}
                  </Text>
                  <Ionicons name="chevron-down" size={12} color={colors.textTertiary} />
                </TouchableOpacity>
              </View>
              {actionIcons}
            </View>
          )}

          {/* Mobile search */}
          {!isDesktop && (
            <View style={styles.mobileSearch}>
              <Ionicons name="search" size={18} color={colors.textTertiary} />
              <TextInput
                style={styles.mobileSearchInput}
                placeholder="Try Saree, Kurti or Search by Product Code"
                placeholderTextColor={colors.textTertiary}
                value={searchText}
                onChangeText={onSearchTextChange}
                returnKeyType="search"
              />
              {searchText.length > 0 && (
                <TouchableOpacity onPress={() => onSearchTextChange('')}>
                  <Ionicons name="close-circle" size={18} color={colors.textTertiary} />
                </TouchableOpacity>
              )}
            </View>
          )}
        </View>
      </ResponsiveContainer>

      {/* ── Desktop nav bar ── */}
      {isDesktop && (
        <View
          ref={navBarRef}
          style={styles.catNavWrapper}
        >
          <ResponsiveContainer>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.catNav}
            >
              {visibleGroups.map((group) => {
                const isActive = activeGroupId === group.id;
                const groupCats = groupMap.get(group.id) ?? [];
                return (
                  <View key={group.id} {...hoverProps(group.id)}>
                    <TouchableOpacity
                      style={[styles.catNavItem, isActive && styles.catNavItemActive]}
                      onPress={() => handleGroupPress(group)}
                      activeOpacity={0.8}
                    >
                      <Text style={[styles.catNavText, isActive && styles.catNavTextActive]}>
                        {group.label}
                      </Text>
                    </TouchableOpacity>
                  </View>
                );
              })}
            </ScrollView>
          </ResponsiveContainer>

          {/* Mega dropdown rendered via fixed positioning — see renderMegaDropdown */}
          {renderMegaDropdown()}
        </View>
      )}

      {/* ── Trust bar — desktop only, below category nav ── */}
      {isDesktop && (
        <View style={styles.trustBar}>
          <ResponsiveContainer>
            <View style={styles.trustBarInner}>
              {TRUST_ITEMS.map((item, idx) => (
                <React.Fragment key={item.label}>
                  <View style={styles.trustItem}>
                    <Ionicons name={item.icon} size={13} color={colors.primary} />
                    <Text style={styles.trustText}>{item.label}</Text>
                  </View>
                  {idx < TRUST_ITEMS.length - 1 && (
                    <View style={styles.trustSep} />
                  )}
                </React.Fragment>
              ))}
            </View>
          </ResponsiveContainer>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeHeader: {
    // Base bg applied dynamically via inline style (glassmorphism)
    // Must be overflow:visible so the portal dropdown renders above it cleanly.
    ...(Platform.OS === 'web'
      ? ({
          overflow: 'visible',
          zIndex: 100,
          position: 'sticky',
          top: 0,
          boxShadow: '0 1px 0 rgba(0,0,0,0.06)',
        } as any)
      : {}),
  },
  header: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
    ...(Platform.OS !== 'web' ? { borderBottomWidth: 1, borderBottomColor: colors.border } : {}),
  },

  // ── Desktop 3-slot: [Logo] [Search wide] [Icons] ────────────────────────────
  desktopTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    gap: spacing.xl,
  },
  desktopLogoBtn: {
    flexShrink: 0,
    ...(Platform.OS === 'web' ? ({ userSelect: 'none' } as any) : {}),
  },

  // ── Mobile layout ────────────────────────────────────────────────────────────
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
  },
  brandSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  logoText: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.primary,
    fontFamily: typography.fontFamily.brand,
    letterSpacing: 4,
    textTransform: 'uppercase' as const,
    ...(Platform.OS === 'web'
      ? ({ userSelect: 'none' } as any)
      : {}),
  },
  locationPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm - 2,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    borderColor: colors.border,
  },
  locationText: {
    fontSize: typography.fontSize.sm,
    color: colors.textSecondary,
    fontWeight: typography.fontWeight.medium,
    maxWidth: 80,
  },

  // Desktop search — borderless, light grey fill
  desktopSearch: {
    flex: 1,                        // Fills all space between logo and icons
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    borderRadius: borderRadius.pill,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  desktopSearchInput: {
    flex: 1,
    fontSize: typography.fontSize.md,
    color: colors.textPrimary,
    marginLeft: spacing.sm,
    paddingVertical: 0,
    ...(Platform.OS === 'web' ? { outlineStyle: 'none' } as any : {}),
  },

  // Mobile search — borderless pill
  mobileSearch: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    borderRadius: borderRadius.pill,
    paddingHorizontal: spacing.md,
    height: 40,
  },
  mobileSearchInput: {
    flex: 1,
    fontSize: typography.fontSize.md,
    color: colors.textPrimary,
    marginLeft: spacing.sm,
    paddingVertical: 0,
    ...(Platform.OS === 'web' ? { outlineStyle: 'none' } as any : {}),
  },

  // Actions
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    flexShrink: 0,
  },
  actionBtn: {
    padding: spacing.sm,
    position: 'relative',
    alignItems: 'center',
  },
  // Desktop text-link style (icon stacked above two-line text)
  textLinkBtn: {
    paddingHorizontal: spacing.md,
    gap: 3,
    ...(Platform.OS === 'web' ? { cursor: 'pointer' } as any : {}),
  },
  actionLabel: {
    fontSize: 9,
    color: colors.textTertiary,
    fontFamily: typography.fontFamily.default,
    textAlign: 'center',
    marginTop: 2,
    lineHeight: 12,
  },
  actionDivider: {
    width: 1,
    height: 32,
    backgroundColor: colors.border,
    marginHorizontal: spacing.sm,
  },
  coinPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.primarySurface,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs + 1,
    borderRadius: borderRadius.full,
  },
  coinCount: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.bold,
    color: colors.primary,
  },
  badge: {
    position: 'absolute',
    top: 2,
    right: 2,
    backgroundColor: colors.error,
    borderRadius: borderRadius.full,
    minWidth: 16,
    height: 16,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xs,
  },
  badgeText: {
    fontSize: 9,
    fontWeight: typography.fontWeight.bold,
    color: colors.textOnPrimary,
  },

  // Desktop links
  desktopLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    marginRight: spacing.sm,
    borderRadius: borderRadius.md,
    ...(Platform.OS === 'web' ? { cursor: 'pointer' } as any : {}),
  },
  desktopLinkText: {
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.medium,
    color: colors.textSecondary,
  },

  // ── Category nav bar — High-fashion editorial style ──
  // White/cream background, allcaps, tight letter-spacing, thin plum underline for active
  catNavWrapper: {
    backgroundColor: colors.background,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: colors.borderLight,
    position: 'relative',
    ...(Platform.OS === 'web' ? { zIndex: 200, overflow: 'visible' } as any : {}),
  },
  catNav: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.xs,
  },
  catNavItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xxs,
    paddingHorizontal: spacing.lg,
    paddingVertical: 11,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
    ...(Platform.OS === 'web' ? { cursor: 'pointer' } as any : {}),
  },
  catNavItemActive: {
    borderBottomColor: colors.primary,   // Deep Plum underline on cream bg
  },
  catNavText: {
    fontSize: 11,
    fontWeight: typography.fontWeight.semibold,
    color: colors.textSecondary,
    letterSpacing: 2,
    textTransform: 'uppercase' as const,
    fontFamily: typography.fontFamily.default,
  },
  catNavTextActive: {
    color: colors.primary,
    fontWeight: typography.fontWeight.bold,
    letterSpacing: 2,
    textTransform: 'uppercase' as const,
  },

  // Mega dropdown group header row
  megaGroupHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  megaGroupLabel: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.primary,
  },
  megaGroupDivider: {
    flex: 1,
    height: 1,
    backgroundColor: colors.borderLight,
    marginLeft: spacing.md,
  },
  // ── Mega dropdown panel ──
  // The outer <div> in the web portal handles position:fixed + top + zIndex + animation.
  // This View only handles visual styling.
  megaDrop: {
    backgroundColor: Platform.OS === 'web'
      ? '#FFFFFF'
      : colors.background,
    borderTopWidth: 1,
    borderTopColor: colors.borderLight,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingVertical: spacing.xl,
    // Lifted shadow so the panel reads as floating above the page
    ...(Platform.OS === 'web'
      ? ({
          boxShadow: '0 8px 40px rgba(29, 3, 54, 0.12), 0 2px 8px rgba(29, 3, 54, 0.06)',
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)',
        } as any)
      : { ...shadows.heavy }),
  },
  megaBackdrop: {
    position: 'fixed' as any,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: -1,
  },
  // ── Two-panel body ──
  megaBody: {
    flexDirection: 'row',
    minHeight: 220,
  },
  // Left sidebar
  megaSidebar: {
    width: 180,
    paddingRight: spacing.lg,
    paddingTop: spacing.xs,
  },
  megaSidebarHeading: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.bold,
    color: colors.primary,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: spacing.sm,
  },
  megaSidebarItem: {
    paddingVertical: spacing.xs + 1,
    ...(Platform.OS === 'web' ? { cursor: 'pointer' } as any : {}),
  },
  megaSidebarText: {
    fontSize: typography.fontSize.sm,
    color: colors.textSecondary,
    ...(Platform.OS === 'web' ? { ':hover': { color: colors.primary } } as any : {}),
  },
  megaSidebarDivider: {
    height: 1,
    backgroundColor: colors.borderLight,
    marginVertical: spacing.md,
  },
  megaSidebarAllLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xxs,
    ...(Platform.OS === 'web' ? { cursor: 'pointer' } as any : {}),
  },
  megaSidebarAllText: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.semibold,
    color: colors.primary,
  },
  megaVertDivider: {
    width: 1,
    backgroundColor: colors.borderLight,
    marginHorizontal: spacing.lg,
    alignSelf: 'stretch',
  },
  // Right panel
  megaRightPanel: {
    flex: 1,
    paddingTop: spacing.xs,
  },
  megaRightHeading: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.bold,
    color: colors.textPrimary,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: spacing.md,
  },
  megaCatGrid: {
    flexDirection: 'row',
    gap: spacing.xl,
  },
  megaCatCol: {
    flex: 1,
    gap: spacing.xs,
  },
  megaCatItem: {
    paddingVertical: spacing.xs,
    ...(Platform.OS === 'web' ? { cursor: 'pointer' } as any : {}),
  },
  megaCatText: {
    fontSize: typography.fontSize.sm,
    color: colors.textSecondary,
  },
  megaEmptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xxl,
    gap: spacing.sm,
  },
  megaEmptyText: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.textSecondary,
  },
  megaEmptySubtext: {
    fontSize: typography.fontSize.sm,
    color: colors.textTertiary,
  },
  // kept for compat — no longer used for columns
  megaDropInner: {
    flexDirection: 'row',
    gap: spacing.lg,
  },
  megaCol: {
    flex: 1,
    gap: spacing.xl,
  },
  megaColBlock: {
    gap: spacing.xs,
  },
  megaColHeader: {
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.bold,
    color: colors.primary,
    marginBottom: spacing.xxs,
    ...(Platform.OS === 'web' ? { cursor: 'pointer' } as any : {}),
  },
  megaColDivider: {
    height: 1,
    backgroundColor: colors.borderLight,
    marginBottom: spacing.xs,
  },
  megaSubLink: {
    paddingVertical: spacing.xxs + 1,
    ...(Platform.OS === 'web' ? { cursor: 'pointer' } as any : {}),
  },
  megaSubText: {
    fontSize: typography.fontSize.sm,
    color: colors.textSecondary,
    lineHeight: 20,
    ...(Platform.OS === 'web'
      ? ({ transition: 'color 0.15s' } as any)
      : {}),
  },
  megaFooter: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.xxl,
    paddingTop: spacing.lg,
    marginTop: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.borderLight,
    flexWrap: 'wrap',
  },
  megaFooterText: {
    fontSize: typography.fontSize.sm,
    color: colors.textTertiary,
    fontWeight: typography.fontWeight.medium,
  },

  // ── Trust bar ─────────────────────────────────────────────────────────────
  trustBar: {
    backgroundColor: '#F7F7F7',
    borderTopWidth: 1,
    borderTopColor: colors.borderLight,
    paddingVertical: spacing.sm,
  },
  trustBarInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xl,
    paddingHorizontal: spacing.lg,
  },
  trustItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  trustText: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.textSecondary,
    fontFamily: typography.fontFamily.default,
    letterSpacing: 0.3,
  },
  trustSep: {
    width: 1,
    height: 14,
    backgroundColor: colors.border,
  },
});
