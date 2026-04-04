import React, { createContext, useContext, useState, useEffect, useCallback, useMemo, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useUser } from './UserContext';

export interface WishlistProduct {
  id: string;
  name: string;
  description: string;
  price: number;
  image_url?: string;
  image_urls?: string[];
  video_urls?: string[];
  featured_type?: string;
  category?: any;
  stock_quantity?: number;
  variants?: any[];
  [key: string]: any;
}

interface WishlistContextType {
  wishlist: WishlistProduct[];
  unreadCount: number;
  addToWishlist: (product: WishlistProduct) => void;
  removeFromWishlist: (productId: string) => void;
  toggleWishlist: (product: WishlistProduct) => void;
  isInWishlist: (productId: string) => boolean;
  clearWishlist: () => void;
  markAllAsRead: () => void;
}

const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

export const WishlistProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [wishlist, setWishlist] = useState<WishlistProduct[]>([]);
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const { userData } = useUser();

  const userId = userData?.id;
  const unreadCountKey = userId ? `@just4u_wishlist_unread_${userId}` : null;

  const saveWishlist = useCallback(async (items: WishlistProduct[]) => {
    if (!userId) return;
    try {
      await AsyncStorage.setItem(`wishlist_${userId}`, JSON.stringify(items));
    } catch (error) {
      console.error('Error saving wishlist:', error);
    }
  }, [userId]);

  const loadWishlist = useCallback(async () => {
    if (!userId) return;
    try {
      const storedWishlist = await AsyncStorage.getItem(`wishlist_${userId}`);
      if (storedWishlist) {
        setWishlist(JSON.parse(storedWishlist));
      } else {
        setWishlist([]);
      }
      if (unreadCountKey) {
        const stored = await AsyncStorage.getItem(unreadCountKey);
        setUnreadCount(stored ? parseInt(stored, 10) : 0);
      }
    } catch (error) {
      console.error('Error loading wishlist:', error);
      setWishlist([]);
      setUnreadCount(0);
    }
  }, [userId, unreadCountKey]);

  useEffect(() => {
    loadWishlist();
  }, [loadWishlist]);

  const addToWishlist = useCallback(async (product: WishlistProduct) => {
    if (!userId) return;
    setWishlist(prev => {
      if (prev.some(item => item.id === product.id)) return prev;
      const updated = [...prev, product];
      saveWishlist(updated);
      return updated;
    });
    setUnreadCount(prev => {
      const newCount = prev + 1;
      if (unreadCountKey) {
        AsyncStorage.setItem(unreadCountKey, newCount.toString());
      }
      return newCount;
    });
  }, [userId, saveWishlist, unreadCountKey]);

  const removeFromWishlist = useCallback((productId: string) => {
    if (!userId) return;
    setWishlist(prev => {
      const updated = prev.filter(item => item.id !== productId);
      saveWishlist(updated);
      return updated;
    });
  }, [userId, saveWishlist]);

  const toggleWishlist = useCallback((product: WishlistProduct) => {
    if (!userId) return;
    if (wishlist.some(item => item.id === product.id)) {
      removeFromWishlist(product.id);
    } else {
      addToWishlist(product);
    }
  }, [userId, wishlist, removeFromWishlist, addToWishlist]);

  const isInWishlist = useCallback((productId: string): boolean => {
    return wishlist.some((p) => p.id === productId);
  }, [wishlist]);

  const clearWishlist = useCallback(async () => {
    if (!userId) return;
    try {
      setWishlist([]);
      await AsyncStorage.removeItem(`wishlist_${userId}`);
      if (unreadCountKey) {
        setUnreadCount(0);
        await AsyncStorage.removeItem(unreadCountKey);
      }
    } catch (error) {
      console.error('Error clearing wishlist:', error);
    }
  }, [userId, unreadCountKey]);

  const markAllAsRead = useCallback(async () => {
    if (!userId) return;
    try {
      setUnreadCount(0);
      if (unreadCountKey) {
        await AsyncStorage.removeItem(unreadCountKey);
      }
    } catch (error) {
      console.error('Error marking wishlist as read:', error);
    }
  }, [userId, unreadCountKey]);

  const value = useMemo<WishlistContextType>(() => ({
    wishlist,
    unreadCount,
    addToWishlist,
    removeFromWishlist,
    toggleWishlist,
    isInWishlist,
    clearWishlist,
    markAllAsRead,
  }), [wishlist, unreadCount, addToWishlist, removeFromWishlist, toggleWishlist, isInWishlist, clearWishlist, markAllAsRead]);

  return (
    <WishlistContext.Provider value={value}>
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = (): WishlistContextType => {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error('useWishlist must be used within a WishlistProvider');
  }
  return context;
};
