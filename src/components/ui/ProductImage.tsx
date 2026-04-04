import React, { useState } from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { Image, ImageContentFit } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { colors, borderRadius } from '../../theme';

interface ProductImageProps {
  uri?: string | null;
  width: number;
  height: number;
  contentFit?: ImageContentFit;
  borderRadius?: number;
  style?: ViewStyle;
}

const blurhash = 'L6PZfSi_.AyE_3t7t7R**0o#DgR4';

export const ProductImage: React.FC<ProductImageProps> = ({
  uri,
  width,
  height,
  contentFit = 'cover',
  borderRadius: radius = borderRadius.md,
  style,
}) => {
  const [error, setError] = useState(false);

  if (!uri || error) {
    return (
      <View
        style={[
          styles.fallback,
          { width, height, borderRadius: radius },
          style,
        ]}
      >
        <Ionicons name="image-outline" size={Math.min(width, height) * 0.3} color={colors.textDisabled} />
      </View>
    );
  }

  return (
    <Image
      source={{ uri }}
      style={[{ width, height, borderRadius: radius }, style]}
      contentFit={contentFit}
      placeholder={{ blurhash }}
      transition={200}
      cachePolicy="memory-disk"
      onError={() => setError(true)}
    />
  );
};

const styles = StyleSheet.create({
  fallback: {
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
