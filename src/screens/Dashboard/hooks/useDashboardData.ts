import { useState, useEffect, useRef, useCallback } from 'react';
import { Animated } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Location from 'expo-location';
import { supabase } from '~/utils/supabase';
import { useUser } from '~/contexts/UserContext';
import { getProductImages } from '~/utils/imageUtils';
import type { Product, Category } from '~/types/product';

export interface Address {
  id: string;
  user_id: string;
  full_name: string;
  phone: string;
  address_line1: string;
  address_line2?: string;
  city: string;
  state: string;
  pincode: string;
  is_default: boolean;
  created_at?: string;
}

export interface FeatureSection {
  id: string;
  section_type: 'best_seller' | 'trending' | 'categories';
  display_order: number;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

const CACHE_DURATION = 5 * 60 * 1000;
const CACHE_VERSION = 'v2'; // Bump to invalidate stale caches

const CACHE_KEYS = {
  CATEGORIES: 'dashboard_categories',
  TRENDING_PRODUCTS: 'dashboard_trending_products',
  BEST_SELLER_PRODUCTS: 'dashboard_best_seller_products',
  CATEGORY_PRODUCTS: 'dashboard_category_products',
  ALL_PRODUCTS: 'dashboard_all_products',
  LAST_FETCH_TIME: 'dashboard_last_fetch_time',
  PRODUCT_RATINGS: 'dashboard_product_ratings',
};

export function useDashboardData() {
  const { userData, updateUserData } = useUser();

  const [categories, setCategories] = useState<Category[]>([]);
  const [trendingProducts, setTrendingProducts] = useState<Product[]>([]);
  const [bestSellerProducts, setBestSellerProducts] = useState<Product[]>([]);
  const [categoryProducts, setCategoryProducts] = useState<{ [categoryId: string]: Product[] }>({});
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [featureSections, setFeatureSections] = useState<FeatureSection[]>([]);
  const [productRatings, setProductRatings] = useState<{ [productId: string]: { rating: number; reviews: number } }>({});
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Address state
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddress, setSelectedAddress] = useState<Address | null>(null);
  const [pincode, setPincode] = useState('');
  const [checkingPincode, setCheckingPincode] = useState(false);
  const [pincodeAvailable, setPincodeAvailable] = useState<boolean | null>(null);

  const shimmerAnimation = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(shimmerAnimation, { toValue: 1, duration: 1000, useNativeDriver: false }),
        Animated.timing(shimmerAnimation, { toValue: 0, duration: 1000, useNativeDriver: false }),
      ])
    );
    anim.start();
    return () => anim.stop();
  }, []);

  const fetchProductRatings = async (productIds: string[]) => {
    if (productIds.length === 0) return;
    try {
      const { data: reviews } = await supabase
        .from('reviews')
        .select('product_id, rating')
        .in('product_id', productIds);

      if (reviews && reviews.length > 0) {
        const ratingsMap: { [productId: string]: { totalRating: number; count: number } } = {};
        reviews.forEach((review: any) => {
          if (!ratingsMap[review.product_id]) {
            ratingsMap[review.product_id] = { totalRating: 0, count: 0 };
          }
          ratingsMap[review.product_id].totalRating += review.rating;
          ratingsMap[review.product_id].count += 1;
        });

        const newRatings: { [productId: string]: { rating: number; reviews: number } } = {};
        Object.keys(ratingsMap).forEach((productId) => {
          const { totalRating, count } = ratingsMap[productId];
          newRatings[productId] = { rating: totalRating / count, reviews: count };
        });

        setProductRatings((prev) => ({ ...prev, ...newRatings }));
      }
    } catch (error) {
      console.error('Error fetching product ratings:', error);
    }
  };

  const loadCachedData = async (): Promise<boolean> => {
    try {
      // Check cache version — invalidate if outdated
      const version = await AsyncStorage.getItem('dashboard_cache_version');
      if (version !== CACHE_VERSION) {
        await AsyncStorage.setItem('dashboard_cache_version', CACHE_VERSION);
        return false;
      }

      const cachedTime = await AsyncStorage.getItem(CACHE_KEYS.LAST_FETCH_TIME);
      if (!cachedTime) return false;

      const timeDiff = Date.now() - parseInt(cachedTime, 10);
      if (timeDiff > CACHE_DURATION) return false;

      const [cachedCategories, cachedTrending, cachedBestSellers, cachedCategoryProducts, cachedRatings, cachedAll] =
        await Promise.all([
          AsyncStorage.getItem(CACHE_KEYS.CATEGORIES),
          AsyncStorage.getItem(CACHE_KEYS.TRENDING_PRODUCTS),
          AsyncStorage.getItem(CACHE_KEYS.BEST_SELLER_PRODUCTS),
          AsyncStorage.getItem(CACHE_KEYS.CATEGORY_PRODUCTS),
          AsyncStorage.getItem(CACHE_KEYS.PRODUCT_RATINGS),
          AsyncStorage.getItem(CACHE_KEYS.ALL_PRODUCTS),
        ]);

      // Only use cache if it actually has products
      const parsedAll = cachedAll ? JSON.parse(cachedAll) : [];
      const parsedTrending = cachedTrending ? JSON.parse(cachedTrending) : [];
      const parsedBestSellers = cachedBestSellers ? JSON.parse(cachedBestSellers) : [];
      const totalProducts = parsedAll.length + parsedTrending.length + parsedBestSellers.length;
      if (totalProducts === 0) return false; // Don't use empty cache

      if (cachedCategories) setCategories(JSON.parse(cachedCategories));
      setTrendingProducts(parsedTrending);
      setBestSellerProducts(parsedBestSellers);
      if (cachedCategoryProducts) setCategoryProducts(JSON.parse(cachedCategoryProducts));
      if (cachedRatings) setProductRatings(JSON.parse(cachedRatings));
      setAllProducts(parsedAll);

      return true;
    } catch {
      return false;
    }
  };

  const saveCacheData = async () => {
    try {
      const now = Date.now().toString();
      await Promise.all([
        AsyncStorage.setItem(CACHE_KEYS.LAST_FETCH_TIME, now),
        AsyncStorage.setItem(CACHE_KEYS.CATEGORIES, JSON.stringify(categories)),
        AsyncStorage.setItem(CACHE_KEYS.TRENDING_PRODUCTS, JSON.stringify(trendingProducts)),
        AsyncStorage.setItem(CACHE_KEYS.BEST_SELLER_PRODUCTS, JSON.stringify(bestSellerProducts)),
        AsyncStorage.setItem(CACHE_KEYS.CATEGORY_PRODUCTS, JSON.stringify(categoryProducts)),
        AsyncStorage.setItem(CACHE_KEYS.PRODUCT_RATINGS, JSON.stringify(productRatings)),
        AsyncStorage.setItem(CACHE_KEYS.ALL_PRODUCTS, JSON.stringify(allProducts)),
      ]);
    } catch {
      // Silently fail cache save
    }
  };

  const fixProductData = (items: any[]): Product[] =>
    items.map((item: any) => ({
      ...item,
      image_urls: getProductImages(item),
      category: Array.isArray(item.category) ? item.category[0] : item.category,
      variants: item.product_variants || [],
    }));

  const fetchFeatureSections = async () => {
    try {
      const { data, error } = await supabase
        .from('feature_sections')
        .select('*')
        .eq('is_active', true)
        .order('display_order', { ascending: true });

      if (error) throw error;
      if (data && data.length > 0) {
        setFeatureSections(data);
      } else {
        // Always set default sections so products show
        setFeatureSections([
          { id: 'default-trending', section_type: 'trending', display_order: 1, is_active: true },
          { id: 'default-best-seller', section_type: 'best_seller', display_order: 2, is_active: true },
        ]);
      }
    } catch (error) {
      console.error('Error fetching feature sections:', error);
      setFeatureSections([
        { id: 'default-trending', section_type: 'trending', display_order: 1, is_active: true },
        { id: 'default-best-seller', section_type: 'best_seller', display_order: 2, is_active: true },
      ]);
    }
  };

  const fetchCategories = async () => {
    try {
      const { data, error } = await supabase
        .from('categories')
        .select('*')
        .eq('is_active', true)
        .order('name');

      if (error) throw error;
      if (data) setCategories(data);
      return data || [];
    } catch (error) {
      console.error('Error fetching categories:', error);
      return [];
    }
  };

  const fetchFeaturedProducts = async () => {
    try {
      const { data: trendingData, error: trendingError } = await supabase
        .from('products')
        .select('*, category:categories(*), product_variants(*)')
        .eq('featured_type', 'trending')
        .eq('is_active', true)
        .limit(10);

      if (trendingError) throw trendingError;
      const fixedTrending = fixProductData(trendingData || []);
      setTrendingProducts(fixedTrending);

      const { data: bestSellerData, error: bestSellerError } = await supabase
        .from('products')
        .select('*, category:categories(*), product_variants(*)')
        .eq('featured_type', 'best_seller')
        .eq('is_active', true)
        .limit(10);

      if (bestSellerError) throw bestSellerError;
      const fixedBestSellers = fixProductData(bestSellerData || []);
      setBestSellerProducts(fixedBestSellers);

      const allProductIds = [...fixedTrending, ...fixedBestSellers].map((p) => p.id);
      await fetchProductRatings(allProductIds);
    } catch (error) {
      console.error('Error fetching featured products:', error);
    }
  };

  const fetchCategoryProducts = async (fetchedCategories: Category[]) => {
    if (fetchedCategories.length === 0) return;
    try {
      const categoryIds = fetchedCategories.map(c => c.id);

      const { data, error } = await supabase
        .from('products')
        .select('*, category:categories(*), product_variants(*)')
        .in('category_id', categoryIds)
        .eq('is_active', true)
        .limit(10 * categoryIds.length);

      if (error) throw error;

      const fixedProducts = fixProductData(data || []);

      const categoryProductsData: { [categoryId: string]: Product[] } = {};
      fetchedCategories.forEach(c => { categoryProductsData[c.id] = []; });
      fixedProducts.forEach(product => {
        const catId = (product as any).category_id;
        if (catId && categoryProductsData[catId]) {
          if (categoryProductsData[catId].length < 10) {
            categoryProductsData[catId].push(product);
          }
        }
      });

      setCategoryProducts(categoryProductsData);

      const allProductIds = fixedProducts.map(p => p.id);
      await fetchProductRatings(allProductIds);
    } catch (error) {
      console.error('Error fetching category products:', error);
    }
  };

  // Fetch ALL active products as a fallback — ensures the dashboard always has content
  const fetchAllProducts = async () => {
    try {
      const { data, error } = await supabase
        .from('products')
        .select('*, category:categories(*), product_variants(*)')
        .eq('is_active', true)
        .order('created_at', { ascending: false })
        .limit(40);

      if (error) throw error;
      const fixed = fixProductData(data || []);
      setAllProducts(fixed);

      if (fixed.length > 0) {
        const allIds = fixed.map(p => p.id);
        await fetchProductRatings(allIds);
      }
    } catch (error) {
      console.error('Error fetching all products:', error);
    }
  };

  const loadDashboardData = async (forceRefresh = false) => {
    try {
      if (!forceRefresh) {
        const hasCachedData = await loadCachedData();
        if (hasCachedData) {
          setIsInitialLoading(false);
          fetchFeatureSections();
          return;
        }
      }

      if (forceRefresh) setIsRefreshing(true);

      // Fetch everything in parallel for speed
      const [, fetchedCategories] = await Promise.all([
        fetchFeatureSections(),
        fetchCategories(),
        fetchFeaturedProducts(),
        fetchAllProducts(),
      ]);

      // Category products depend on categories, so fetch after
      if (fetchedCategories.length > 0) {
        await fetchCategoryProducts(fetchedCategories);
      }
    } catch (error: any) {
      console.error('Error loading dashboard data:', error);
      setHasError(true);
      setErrorMessage(error?.message || 'Failed to load data');
    } finally {
      setIsInitialLoading(false);
      setIsRefreshing(false);
    }
  };

  // Save cache after data loads
  const cacheDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    if (categories.length === 0 && allProducts.length === 0) return;
    if (cacheDebounceRef.current) clearTimeout(cacheDebounceRef.current);
    cacheDebounceRef.current = setTimeout(() => { saveCacheData(); }, 800);
    return () => { if (cacheDebounceRef.current) clearTimeout(cacheDebounceRef.current); };
  }, [categories, trendingProducts, bestSellerProducts, categoryProducts, productRatings, allProducts]);

  // Address functions
  const fetchAddresses = async () => {
    if (!userData?.id) return;
    try {
      const { data, error } = await supabase
        .from('user_addresses')
        .select('*')
        .eq('user_id', userData.id)
        .order('is_default', { ascending: false })
        .order('created_at', { ascending: false });

      if (error) throw error;
      if (data) {
        setAddresses(data);
        if (!selectedAddress) {
          const defaultAddr = data.find((a: Address) => a.is_default) || data[0];
          if (defaultAddr) setSelectedAddress(defaultAddr);
        }
      }
    } catch (error) {
      console.error('Error fetching addresses:', error);
    }
  };

  const handleAddressSelect = (address: Address) => { setSelectedAddress(address); };

  const handleCheckPincode = async () => {
    if (!pincode || pincode.length < 6) return;
    setCheckingPincode(true);
    setPincodeAvailable(null);
    try {
      const { data } = await supabase
        .from('serviceable_pincodes')
        .select('pincode')
        .eq('pincode', pincode)
        .maybeSingle();
      setPincodeAvailable(!!data);
    } catch { setPincodeAvailable(false); }
    finally { setCheckingPincode(false); }
  };

  const captureLocationIfMissing = async () => {
    if (userData?.location) return;
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') return;
      const location = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      const [reverseGeocode] = await Location.reverseGeocodeAsync({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      });
      if (reverseGeocode?.city && userData?.id) {
        const locationStr = `${reverseGeocode.city}, ${reverseGeocode.region || ''}`.trim();
        await updateUserData({ location: locationStr });
      }
    } catch {}
  };

  // Initial load
  useEffect(() => {
    loadDashboardData();
    captureLocationIfMissing();
    if (userData?.id) fetchAddresses();

    const timeout = setTimeout(() => {
      if (isInitialLoading) setIsInitialLoading(false);
    }, 10000);

    return () => clearTimeout(timeout);
  }, [userData?.id]);

  useFocusEffect(
    useCallback(() => {
      if (userData?.id) fetchAddresses();
    }, [userData?.id])
  );

  useEffect(() => {
    if (!userData?.id) return;
    const channel = supabase
      .channel(`user_addresses_${userData.id}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'user_addresses', filter: `user_id=eq.${userData.id}` },
        () => fetchAddresses()
      )
      .subscribe();
    return () => { try { supabase.removeChannel(channel); } catch {} };
  }, [userData?.id]);

  return {
    categories,
    trendingProducts,
    bestSellerProducts,
    categoryProducts,
    allProducts,
    featureSections,
    productRatings,
    isInitialLoading,
    isRefreshing,
    hasError,
    errorMessage,
    shimmerAnimation,
    addresses,
    selectedAddress,
    handleAddressSelect,
    pincode,
    setPincode,
    checkingPincode,
    pincodeAvailable,
    handleCheckPincode,
    loadDashboardData,
    setHasError,
    setErrorMessage,
    setIsInitialLoading,
  };
}
