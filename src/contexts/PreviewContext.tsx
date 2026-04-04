import React, { createContext, useContext, useState, useEffect, useCallback, useMemo, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useUser } from './UserContext';

export interface PreviewProduct {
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
  isPersonalized: boolean;
  isVideoPreview?: boolean;
  originalProductImage: string;
  originalProductVideo?: string;
  faceSwapDate: string;
  originalProductId: string;
  [key: string]: any;
}

interface PreviewContextType {
  previewProducts: PreviewProduct[];
  addToPreview: (product: PreviewProduct) => void;
  removeFromPreview: (productId: string) => void;
  isInPreview: (productId: string) => boolean;
  clearPreview: () => void;
}

const PreviewContext = createContext<PreviewContextType | undefined>(undefined);

export const PreviewProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [previewProducts, setPreviewProducts] = useState<PreviewProduct[]>([]);
  const { userData } = useUser();

  const userId = userData?.id;

  const loadPreview = useCallback(async () => {
    if (!userId) return;
    try {
      const storedPreview = await AsyncStorage.getItem(`preview_${userId}`);
      if (storedPreview) {
        setPreviewProducts(JSON.parse(storedPreview));
      } else {
        setPreviewProducts([]);
      }
    } catch (error) {
      console.error('Error loading preview:', error);
      setPreviewProducts([]);
    }
  }, [userId]);

  const savePreview = useCallback(async (products: PreviewProduct[]) => {
    if (!userId) return;
    try {
      await AsyncStorage.setItem(`preview_${userId}`, JSON.stringify(products));
    } catch (error) {
      console.error('Error saving preview:', error);
    }
  }, [userId]);

  useEffect(() => {
    loadPreview();
  }, [loadPreview]);

  const addToPreview = useCallback((product: PreviewProduct) => {
    if (!userId) return;
    setPreviewProducts(prev => {
      if (prev.some(item => item.id === product.id)) return prev;
      const updated = [...prev, product];
      savePreview(updated);
      return updated;
    });
  }, [userId, savePreview]);

  const removeFromPreview = useCallback((productId: string) => {
    if (!userId) return;
    setPreviewProducts(prev => {
      const updated = prev.filter(item => item.id !== productId);
      savePreview(updated);
      return updated;
    });
  }, [userId, savePreview]);

  const isInPreview = useCallback((productId: string): boolean => {
    return previewProducts.some((p) => p.id === productId);
  }, [previewProducts]);

  const clearPreview = useCallback(async () => {
    if (!userId) return;
    try {
      setPreviewProducts([]);
      await AsyncStorage.removeItem(`preview_${userId}`);
    } catch (error) {
      console.error('Error clearing preview:', error);
    }
  }, [userId]);

  const value = useMemo<PreviewContextType>(() => ({
    previewProducts,
    addToPreview,
    removeFromPreview,
    isInPreview,
    clearPreview,
  }), [previewProducts, addToPreview, removeFromPreview, isInPreview, clearPreview]);

  return (
    <PreviewContext.Provider value={value}>
      {children}
    </PreviewContext.Provider>
  );
};

export const usePreview = (): PreviewContextType => {
  const context = useContext(PreviewContext);
  if (!context) {
    throw new Error('usePreview must be used within a PreviewProvider');
  }
  return context;
};
