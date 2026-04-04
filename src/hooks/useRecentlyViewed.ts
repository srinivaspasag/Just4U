import { useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'recently_viewed_products';
const MAX_ITEMS = 20;

export interface RecentProduct {
  id: string;
  name: string;
  image_url: string;
  price: number;
  originalPrice?: number;
  discount?: number;
  rating?: number;
  reviews?: number;
  viewedAt: number;
}

export function useRecentlyViewed() {
  const [recentProducts, setRecentProducts] = useState<RecentProduct[]>([]);

  useEffect(() => {
    loadRecent();
  }, []);

  const loadRecent = async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) setRecentProducts(JSON.parse(stored));
    } catch {}
  };

  const addRecentlyViewed = useCallback(async (product: Omit<RecentProduct, 'viewedAt'>) => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      let items: RecentProduct[] = stored ? JSON.parse(stored) : [];

      // Remove if already exists
      items = items.filter(p => p.id !== product.id);

      // Add to front
      items.unshift({ ...product, viewedAt: Date.now() });

      // Limit
      if (items.length > MAX_ITEMS) items = items.slice(0, MAX_ITEMS);

      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(items));
      setRecentProducts(items);
    } catch {}
  }, []);

  const clearRecentlyViewed = useCallback(async () => {
    try {
      await AsyncStorage.removeItem(STORAGE_KEY);
      setRecentProducts([]);
    } catch {}
  }, []);

  return { recentProducts, addRecentlyViewed, clearRecentlyViewed };
}
