import React, { createContext, useContext, useState, useEffect, useCallback, useMemo, useRef } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

const ABANDONMENT_DELAY_MS = 30 * 60 * 1000; // 30 minutes
const ABANDONMENT_NOTIF_ID_KEY = 'cart_abandonment_notif_id';

async function scheduleAbandonmentNotification(itemCount: number, firstItemName: string) {
  if (Platform.OS === 'web') return;
  try {
    const { status } = await Notifications.getPermissionsAsync();
    if (status !== 'granted') return;
    // Cancel any previous abandonment notification
    const prev = await AsyncStorage.getItem(ABANDONMENT_NOTIF_ID_KEY);
    if (prev) await Notifications.cancelScheduledNotificationAsync(prev);
    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: '🛍️ Your cart misses you!',
        body: `${firstItemName}${itemCount > 1 ? ` + ${itemCount - 1} more item${itemCount - 1 > 1 ? 's' : ''}` : ''} is waiting for you.`,
        data: { screen: 'Cart' },
        sound: true,
      },
      trigger: { seconds: ABANDONMENT_DELAY_MS / 1000, type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL },
    });
    await AsyncStorage.setItem(ABANDONMENT_NOTIF_ID_KEY, id);
  } catch {}
}

async function cancelAbandonmentNotification() {
  if (Platform.OS === 'web') return;
  try {
    const prev = await AsyncStorage.getItem(ABANDONMENT_NOTIF_ID_KEY);
    if (prev) {
      await Notifications.cancelScheduledNotificationAsync(prev);
      await AsyncStorage.removeItem(ABANDONMENT_NOTIF_ID_KEY);
    }
  } catch {}
}

export interface CartItem {
  id: string; // unique cart item identifier
  productId: string;
  variantId?: string;
  name: string;
  price: number;
  image: string;
  image_urls?: string[]; // Support multiple images for gallery view
  size: string;
  color: string;
  quantity: number;
  stock: number;
  category?: string;
  sku: string;
  isReseller?: boolean;
  resellerPrice?: number;
}

interface CartContextType {
  cartItems: CartItem[];
  addToCart: (item: Omit<CartItem, 'id'> & { id?: string }) => void;
  removeFromCart: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  getCartTotal: () => number;
  getCartCount: () => number;
  toggleReseller: (id: string, isReseller: boolean) => void;
  updateResellerPrice: (id: string, price: number) => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const saveDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isInitialLoadRef = useRef(true);

  // Load cart from AsyncStorage on app start
  useEffect(() => {
    loadCart();
  }, []);

  // Debounced save — avoids thrashing AsyncStorage on rapid quantity changes
  useEffect(() => {
    if (isInitialLoadRef.current) return;
    if (saveDebounceRef.current) clearTimeout(saveDebounceRef.current);
    saveDebounceRef.current = setTimeout(() => {
      saveCart();
    }, 400);
    return () => {
      if (saveDebounceRef.current) clearTimeout(saveDebounceRef.current);
    };
  }, [cartItems]);

  const loadCart = async () => {
    try {
      const savedCart = await AsyncStorage.getItem('cart');
      if (savedCart) {
        const parsed = JSON.parse(savedCart);
        const normalized = Array.isArray(parsed)
          ? parsed.map((item: any) => {
            const uuidMatch = item.id?.match(/^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})/);
            const extractedUuid = uuidMatch ? uuidMatch[1] : undefined;
            const productIdFromData =
              item.productId ||
              (typeof item.sku === 'string' ? item.sku : undefined) ||
              extractedUuid ||
              item.id;
            return { ...item, productId: productIdFromData };
          })
          : [];
        setCartItems(normalized);
      }
    } catch (error) {
      console.error('Error loading cart:', error);
    } finally {
      isInitialLoadRef.current = false;
    }
  };

  const saveCart = async () => {
    try {
      await AsyncStorage.setItem('cart', JSON.stringify(cartItems));
    } catch (error) {
      console.error('Error saving cart:', error);
    }
  };

  const addToCart = useCallback((item: Omit<CartItem, 'id'> & { id?: string }) => {
    const { id: providedId, ...rest } = item as any;
    const resolvedProductId = rest.productId || rest.sku;

    if (!resolvedProductId) {
      console.warn('addToCart called without productId or sku', rest);
    }

    // Use UUID-safe composite ID generation
    const cartId =
      (typeof providedId === 'string' && providedId.length > 0
        ? providedId
        : `${resolvedProductId || Date.now().toString()}-${rest.size || 'N/A'}-${rest.color || 'N/A'}`) as string;

    const newItem: CartItem = {
      ...rest,
      id: cartId,
      productId: resolvedProductId, // PRIORITIZE existing productId, do NOT fallback to composite ID
    };

    setCartItems(prevItems => {
      const existingItemIndex = prevItems.findIndex(cartItem => cartItem.id === newItem.id);
      let next: CartItem[];
      if (existingItemIndex >= 0) {
        const updatedItems = [...prevItems];
        const newQuantity = updatedItems[existingItemIndex].quantity + newItem.quantity;
        if (newQuantity <= newItem.stock) {
          updatedItems[existingItemIndex].quantity = newQuantity;
        }
        next = updatedItems;
      } else {
        next = [...prevItems, newItem];
      }
      // Schedule abandonment notification for the updated cart
      scheduleAbandonmentNotification(next.length, next[0]?.name || 'your item');
      return next;
    });
  }, []);

  const removeFromCart = useCallback((id: string) => {
    setCartItems(prevItems => prevItems.filter(item => item.id !== id));
  }, []);

  const updateQuantity = useCallback((id: string, quantity: number) => {
    setCartItems(prevItems =>
      prevItems.map(item => {
        if (item.id !== id) return item;
        const newQuantity = Math.min(quantity, item.stock);
        if (item.isReseller && item.resellerPrice && item.resellerPrice > 0 && item.quantity > 0 && newQuantity > 0) {
          const unitResellerPrice = item.resellerPrice / item.quantity;
          return { ...item, quantity: newQuantity, resellerPrice: unitResellerPrice * newQuantity };
        }
        return { ...item, quantity: newQuantity };
      })
    );
  }, []);

  const clearCart = useCallback(() => {
    setCartItems([]);
    cancelAbandonmentNotification();
  }, []);

  const toggleReseller = useCallback((id: string, isReseller: boolean) => {
    setCartItems(prevItems =>
      prevItems.map(item =>
        item.id === id
          ? { ...item, isReseller, resellerPrice: isReseller ? item.price : undefined }
          : item
      )
    );
  }, []);

  const updateResellerPrice = useCallback((id: string, price: number) => {
    setCartItems(prevItems =>
      prevItems.map(item =>
        item.id === id ? { ...item, resellerPrice: price } : item
      )
    );
  }, []);

  // Derived values — computed once, not re-run on every render
  const cartTotal = useMemo(
    () => cartItems.reduce((total, item) => total + item.price * item.quantity, 0),
    [cartItems]
  );
  const cartCount = useMemo(
    () => cartItems.reduce((count, item) => count + item.quantity, 0),
    [cartItems]
  );

  // Stable function references for backwards compatibility with call sites that use getCartTotal()/getCartCount()
  const getCartTotal = useCallback(() => cartTotal, [cartTotal]);
  const getCartCount = useCallback(() => cartCount, [cartCount]);

  const value = useMemo<CartContextType>(() => ({
    cartItems,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    getCartTotal,
    getCartCount,
    toggleReseller,
    updateResellerPrice,
  }), [cartItems, addToCart, removeFromCart, updateQuantity, clearCart, getCartTotal, getCartCount, toggleReseller, updateResellerPrice]);

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
}; 