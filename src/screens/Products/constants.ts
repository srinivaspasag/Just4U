import { Dimensions } from 'react-native';

export const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

export const TRYON_TUTORIAL_VIDEO_URL = 'https://vz-025b9bde-754.b-cdn.net/eee865c8-7e76-4830-b662-00ed3f645d95/playlist.m3u8';
export const TRYON_TUTORIAL_STORAGE_KEY = 'ONLY2U_TRYON_TUTORIAL_SEEN';
export const PRODUCTS_VIEW_TUTORIAL_VIDEO_URL = 'https://vz-025b9bde-754.b-cdn.net/b8c6aa4f-3488-4259-8a58-4e7cefaea5d3/playlist.m3u8';
export const PRODUCTS_VIEW_TUTORIAL_STORAGE_KEY = 'ONLY2U_PRODUCTS_VIEW_TUTORIAL_SEEN';

export const SIZE_PRIORITY = [
  'XXS', 'XS', 'S', 'M', 'L', 'XL', '2XL', '3XL', '4XL', '5XL', '6XL', '7XL', '8XL',
];

export const getSizeSortValue = (sizeName: string) => {
  if (!sizeName) return Number.MAX_SAFE_INTEGER;
  const normalized = sizeName.trim().toUpperCase();
  const priorityIndex = SIZE_PRIORITY.indexOf(normalized);
  if (priorityIndex !== -1) return priorityIndex;
  const numericValue = parseFloat(normalized.replace(/[^0-9.]/g, ''));
  if (!Number.isNaN(numericValue)) return SIZE_PRIORITY.length + numericValue;
  return SIZE_PRIORITY.length + normalized.charCodeAt(0);
};

export const sortSizesAscending = <T extends { name: string }>(sizes: T[]): T[] => {
  return [...sizes].sort((a, b) => getSizeSortValue(a.name) - getSizeSortValue(b.name));
};

export const extractProductSizes = (product?: any): { id: string; name: string }[] => {
  if (!product?.variants?.length) return [];
  const unique = new Map<string, { id: string; name: string }>();
  product.variants.forEach((variant: any) => {
    if (!variant.size_id) return;
    const label = variant.size?.name || variant.size_id;
    if (!unique.has(variant.size_id)) {
      unique.set(variant.size_id, { id: variant.size_id, name: label });
    }
  });
  return Array.from(unique.values());
};

// Dynamic cardHeight based on screen size
export const cardHeight = screenHeight <= 667
  ? Math.min(screenHeight * 0.70, 550)
  : screenHeight <= 812
    ? Math.min(screenHeight * 0.72, 600)
    : Math.min(screenHeight * 0.75, 680);

export const isValidUUID = (str: string): boolean => {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  return uuidRegex.test(str);
};

export interface Category {
  id: string;
  name: string;
  description: string;
  image_url?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export type RouteParams = {
  category: Category;
  featuredType?: 'trending' | 'best_seller';
  vendorId?: string;
};
