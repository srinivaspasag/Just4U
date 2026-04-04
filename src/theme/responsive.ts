import { Platform } from 'react-native';

export const breakpoints = {
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  xxl: 1440,
} as const;

export const isWeb = Platform.OS === 'web';

export const getScreenCategory = (width: number) => {
  if (width >= breakpoints.xl) return 'desktop';
  if (width >= breakpoints.lg) return 'tablet-landscape';
  if (width >= breakpoints.md) return 'tablet';
  return 'mobile';
};

export const MAX_CONTENT_WIDTH = 1240;

export const responsive = {
  contentMaxWidth: MAX_CONTENT_WIDTH,

  // Product card widths — max 4 columns for visual impact
  productCardWidth: (containerWidth: number) => {
    if (containerWidth >= breakpoints.xl) return Math.floor((containerWidth - 60) / 4);
    if (containerWidth >= breakpoints.lg) return Math.floor((containerWidth - 48) / 4);
    if (containerWidth >= breakpoints.md) return Math.floor((containerWidth - 36) / 3);
    return Math.floor((containerWidth - 36) / 2);
  },

  categoryCardSize: (containerWidth: number) => {
    if (containerWidth >= breakpoints.md) return 90;
    return 72;
  },

  // Max 4 columns — larger cards, more editorial impact
  productGridColumns: (containerWidth: number) => {
    if (containerWidth >= breakpoints.xl) return 4;
    if (containerWidth >= breakpoints.lg) return 4;
    if (containerWidth >= breakpoints.md) return 3;
    return 2;
  },

  // Must match `section.paddingHorizontal` in SectionRenderers (spacing.xl = 20)
  sectionPadding: (containerWidth: number) => {
    if (containerWidth >= breakpoints.lg) return 24;
    return 20;
  },
} as const;
