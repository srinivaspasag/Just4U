import React, { useState, useCallback, useRef, useMemo } from 'react';
import { View, Text, ScrollView, Animated, RefreshControl, StyleSheet, NativeSyntheticEvent, NativeScrollEvent } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { StackNavigationProp } from '@react-navigation/stack';
import type { RootStackParamList } from '~/types/navigation';
import { useWishlist } from '~/contexts/WishlistContext';
import { useCart } from '~/contexts/CartContext';
import { useUser } from '~/contexts/UserContext';
import { getFirstSafeProductImage } from '~/utils/imageUtils';
import { Button } from '~/components/ui/Button';
import { ResponsiveContainer } from '~/components/ui/ResponsiveContainer';
import { colors, typography, spacing, TypographyScale } from '~/theme';
import type { Product } from '~/types/product';

import { useDashboardData } from './hooks/useDashboardData';
import { getUserPrice } from '~/components/product/ProductCard';
import DashboardHeader from './DashboardHeader';
import DashboardSkeleton from './DashboardSkeleton';
import WelcomeAnimation from './WelcomeAnimation';
import CoinsModal from './CoinsModal';
import AddressSheet from './AddressSheet';
import SearchResults from './SearchResults';
import FeatureStory from './FeatureStory';
import AnnouncementBar from './AnnouncementBar';
import CategoryBubbles from './CategoryBubbles';
import PromoBanner from './PromoBanner';
import FlashSaleSection from './FlashSaleSection';
import HomeFooter from './HomeFooter';
import DownloadAppBar from './DownloadAppBar';
import RecentlyViewed from './RecentlyViewed';
import { useRecentlyViewed } from '~/hooks/useRecentlyViewed';
import { renderSectionByType, CategorySection, AllProductsGrid } from './SectionRenderers';
import YouMightLike from './YouMightLike';

type DashboardNavigationProp = StackNavigationProp<RootStackParamList>;

const Dashboard = () => {
  const navigation = useNavigation<DashboardNavigationProp>();
  const { unreadCount: wishlistUnreadCount, isInWishlist, toggleWishlist } = useWishlist();
  const { getCartCount, addToCart } = useCart();
  const { userData } = useUser();

  const [searchText, setSearchText] = useState('');
  const [showCoinsModal, setShowCoinsModal] = useState(false);
  const [addressSheetVisible, setAddressSheetVisible] = useState(false);
  const [scrollY, setScrollY] = useState(0);
  const contentOpacity = useRef(new Animated.Value(0)).current;
  const headerSlide = useRef(new Animated.Value(-100)).current;
  const entranceFired = useRef(false);

  const handleScroll = useCallback(
    (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      setScrollY(e.nativeEvent.contentOffset.y);
    },
    []
  );

  const data = useDashboardData();
  const { recentProducts, addRecentlyViewed, clearRecentlyViewed } = useRecentlyViewed();

  const startEntrance = useCallback(() => {
    if (entranceFired.current) return;
    entranceFired.current = true;
    Animated.parallel([
      Animated.timing(contentOpacity, { toValue: 1, duration: 400, useNativeDriver: true }),
      Animated.spring(headerSlide, { toValue: 0, tension: 50, friction: 10, useNativeDriver: true }),
    ]).start();
  }, []);

  // Safety: ensure content becomes visible even if WelcomeAnimation fails
  React.useEffect(() => {
    const timer = setTimeout(startEntrance, 500);
    return () => clearTimeout(timer);
  }, [startEntrance]);

  const isSearching = searchText.trim().length > 0;

  const productMatchesSearch = useCallback((product: any) => {
    if (!searchText.trim()) return true;
    const s = searchText.toLowerCase().trim();
    return product.name?.toLowerCase().includes(s) || product.sku?.toLowerCase().includes(s) ||
      product.variants?.some((v: any) => v.sku?.toLowerCase().includes(s));
  }, [searchText]);

  const searchResults = useMemo(() => {
    if (!searchText.trim()) return [];
    const combined = [
      ...data.trendingProducts,
      ...data.bestSellerProducts,
      ...data.allProducts,
      ...Object.values(data.categoryProducts).flat(),
    ];
    return Array.from(new Map(combined.map(p => [p.id, p])).values()).filter(productMatchesSearch);
  }, [searchText, data.trendingProducts, data.bestSellerProducts, data.allProducts, data.categoryProducts, productMatchesSearch]);

  const handleProductPress = useCallback(
    (product: Product) => {
      const userPrice = getUserPrice(product, userData?.size);
      const hasDiscount = product.variants?.some(v => v.discount_percentage && v.discount_percentage > 0) || false;
      const discount = Math.max(...(product.variants?.map(v => v.discount_percentage || 0) || [0]));
      const originalPrice = hasDiscount ? userPrice / (1 - discount / 100) : userPrice;

      // Track recently viewed
      addRecentlyViewed({
        id: product.id,
        name: product.name,
        image_url: getFirstSafeProductImage(product),
        price: userPrice,
        originalPrice: hasDiscount ? originalPrice : undefined,
        discount,
        rating: data.productRatings[product.id]?.rating,
        reviews: data.productRatings[product.id]?.reviews,
      });

      // Navigate with only productId — ProductDetails fetches everything it needs
      navigation.navigate('ProductDetails', { productId: product.id });
    },
    [navigation, userData?.size, data.productRatings, addRecentlyViewed]
  );

  const handleNavigateProducts = useCallback(
    (params: any) => navigation.navigate('Products', params),
    [navigation]
  );

  const handleToggleWishlist = useCallback((product: Product) => {
    toggleWishlist(product as any);
  }, [toggleWishlist]);

  const handleQuickAdd = useCallback((product: Product) => {
    const variant = product.variants?.[0];
    addToCart({
      productId: String(product.id),
      sku: variant?.sku ?? String(product.id),
      name: product.name,
      price: getUserPrice(product, userData?.size),
      image: getFirstSafeProductImage(product),
      quantity: 1,
      stock: variant?.quantity ?? product.stock_quantity ?? 99,
      size: variant?.size?.name ?? '',
      color: variant?.color?.name ?? '',
    });
  }, [addToCart, userData?.size]);

  const filteredTrending = useMemo(
    () => data.trendingProducts.filter(productMatchesSearch),
    [data.trendingProducts, productMatchesSearch]
  );
  const filteredBestSellers = useMemo(
    () => data.bestSellerProducts.filter(productMatchesSearch),
    [data.bestSellerProducts, productMatchesSearch]
  );

  const sectionProps = useMemo(() => ({
    categories: data.categories,
    trendingProducts: filteredTrending,
    bestSellerProducts: filteredBestSellers,
    categoryProducts: data.categoryProducts,
    productRatings: data.productRatings,
    userSize: userData?.size,
    isInitialLoading: data.isInitialLoading,
    shimmerAnimation: data.shimmerAnimation,
    onProductPress: handleProductPress,
    onNavigateProducts: handleNavigateProducts,
    isInWishlist,
    onToggleWishlist: handleToggleWishlist,
  }), [
    data.categories, filteredTrending, filteredBestSellers, data.categoryProducts,
    data.productRatings, userData?.size, data.isInitialLoading, data.shimmerAnimation,
    handleProductPress, handleNavigateProducts, isInWishlist, handleToggleWishlist,
  ]);

  return (
    <View style={styles.container}>
      <WelcomeAnimation onComplete={startEntrance} />

      <Animated.View style={[styles.contentWrapper, { opacity: contentOpacity }]}>
        <DownloadAppBar />

        {/* 32 px plum announcement ticker */}
        <AnnouncementBar
          onBecomeSeller={() => (navigation as any).navigate('JoinInfluencer')}
          onHelpCenter={() => navigation.navigate('Profile')}
        />

        <Animated.View style={{ transform: [{ translateY: headerSlide }] }}>
          <DashboardHeader
            userData={userData}
            selectedAddress={data.selectedAddress}
            wishlistUnreadCount={wishlistUnreadCount}
            cartCount={getCartCount()}
            searchText={searchText}
            categories={data.categories}
            onSearchTextChange={setSearchText}
            onOpenAddressSheet={() => setAddressSheetVisible(true)}
            onOpenCoinsModal={() => setShowCoinsModal(true)}
            onNavigateWishlist={() => navigation.navigate('Wishlist')}
            onNavigateProfile={() => navigation.navigate('Profile')}
            onNavigateCart={() => (navigation as any).navigate('Cart')}
            onNavigateCategory={(cat) => handleNavigateProducts({ category: cat })}
            onNavigateFeatured={(featuredType) => handleNavigateProducts({ featuredType, category: { id: '', name: 'Popular', is_active: true } })}
            onNavigateSeller={() => (navigation as any).navigate('JoinInfluencer')}
            scrollY={scrollY}
          />
        </Animated.View>

        {data.isInitialLoading && !data.hasError ? (
          <DashboardSkeleton shimmerAnimation={data.shimmerAnimation} />
        ) : data.hasError ? (
          <View style={styles.errorContainer}>
            <Ionicons name="cloud-offline-outline" size={56} color={colors.textTertiary} />
            <Text style={styles.errorTitle}>Something went wrong</Text>
            <Text style={styles.errorMessage}>{data.errorMessage}</Text>
            <Button title="Try Again" onPress={() => {
              data.setHasError(false); data.setErrorMessage('');
              data.setIsInitialLoading(true); data.loadDashboardData(true);
            }} />
          </View>
        ) : (
          <ScrollView
            showsVerticalScrollIndicator={false}
            style={styles.scrollContent}
            contentContainerStyle={styles.scrollContainer}
            onScroll={handleScroll}
            scrollEventThrottle={16}
            refreshControl={
              <RefreshControl refreshing={data.isRefreshing} onRefresh={() => data.loadDashboardData(true)}
                colors={[colors.primary]} tintColor={colors.primary} />
            }
          >
            <ResponsiveContainer>
              {isSearching ? (
                <SearchResults
                  searchText={searchText} results={searchResults}
                  productRatings={data.productRatings} userSize={userData?.size}
                  shimmerAnimation={data.shimmerAnimation} onProductPress={handleProductPress}
                />
              ) : (
                <>
                  {/* ── Layer 1: Wide promotional hero (21:9, high-energy gradient) ── */}
                  <PromoBanner
                    onShopNow={() =>
                      handleNavigateProducts({
                        featuredType: 'trending',
                        category: { id: '', name: 'Popular', is_active: true },
                      })
                    }
                  />

                  {/* ── Layer 2: Category Bubbles — Meesho-style circular icons ── */}
                  {data.categories.length > 0 && (
                    <CategoryBubbles
                      categories={data.categories}
                      onSelectAll={() =>
                        handleNavigateProducts({
                          featuredType: 'trending',
                          category: { id: '', name: 'All', is_active: true },
                        })
                      }
                      onSelectCategory={(cat) => handleNavigateProducts({ category: cat })}
                    />
                  )}

                  {/* ── Layer 3: Secondary / Inspiration Hero (wedding editorial) ── */}
                  <FeatureStory
                    onExplorePress={() =>
                      handleNavigateProducts({
                        featuredType: 'trending',
                        category: { id: '', name: 'Popular', is_active: true },
                      })
                    }
                  />

                  {/* ── Layer 4: Flash Sale — countdown + horizontal product strip ── */}
                  <FlashSaleSection
                    products={data.trendingProducts}
                    userSize={userData?.size}
                    isLoading={data.isInitialLoading}
                    shimmerAnimation={data.shimmerAnimation}
                    onProductPress={handleProductPress}
                    onAddToCart={handleQuickAdd}
                    onViewAll={() => handleNavigateProducts({
                      featuredType: 'trending',
                      category: { id: '', name: 'Popular', is_active: true },
                    })}
                  />

                  {/* Featured sections (trending, best sellers) */}
                  {data.featureSections.map(section => (
                    <View key={section.id}>{renderSectionByType(section, sectionProps)}</View>
                  ))}

                  {/* Category-based product sections */}
                  {data.categories.map(category => (
                    <CategorySection
                      key={category.id} category={category}
                      products={(data.categoryProducts[category.id] || []).filter(productMatchesSearch)}
                      productRatings={data.productRatings} userSize={userData?.size}
                      shimmerAnimation={data.shimmerAnimation} onProductPress={handleProductPress}
                      onNavigateProducts={handleNavigateProducts}
                      isInWishlist={isInWishlist}
                      onToggleWishlist={handleToggleWishlist}
                    />
                  ))}

                  {/* Fallback: show all products if featured/category sections are empty */}
                  {filteredTrending.length === 0 && filteredBestSellers.length === 0 &&
                   Object.values(data.categoryProducts).every(arr => arr.length === 0) &&
                   data.allProducts.length > 0 && (
                    <AllProductsGrid
                      products={data.allProducts}
                      productRatings={data.productRatings}
                      userSize={userData?.size}
                      shimmerAnimation={data.shimmerAnimation}
                      onProductPress={handleProductPress}
                      isInWishlist={isInWishlist}
                      onToggleWishlist={handleToggleWishlist}
                    />
                  )}

                  {/* You Might Like — personalised from browsing history */}
                  <YouMightLike
                    recentProducts={recentProducts}
                    onProductPress={(productId) => navigation.navigate('ProductDetails', { productId })}
                  />

                  {/* Recently Viewed */}
                  <RecentlyViewed
                    products={recentProducts}
                    onProductPress={(productId) => navigation.navigate('ProductDetails', { productId })}
                    onClear={clearRecentlyViewed}
                  />
                </>
              )}

              {/* Production-grade footer */}
              <HomeFooter onNavigate={(route) => navigation.navigate(route as any)} />
            </ResponsiveContainer>
          </ScrollView>
        )}

        {addressSheetVisible && (
          <AddressSheet visible onClose={() => setAddressSheetVisible(false)}
            addresses={data.addresses} selectedAddress={data.selectedAddress}
            onSelectAddress={data.handleAddressSelect} pincode={data.pincode}
            onPincodeChange={data.setPincode} checkingPincode={data.checkingPincode}
            pincodeAvailable={data.pincodeAvailable} onCheckPincode={data.handleCheckPincode}
          />
        )}
      </Animated.View>

      <CoinsModal visible={showCoinsModal} onClose={() => setShowCoinsModal(false)} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  contentWrapper: {
    flex: 1,
  },
  scrollContent: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  scrollContainer: {
    paddingBottom: spacing.section,
    gap: spacing.xxxl,   // 32 px between every top-level section
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.xxxl,
  },
  errorTitle: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.semibold,
    color: colors.textPrimary,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  errorMessage: {
    fontSize: typography.fontSize.md,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: spacing.xxl,
  },
});

export default Dashboard;
