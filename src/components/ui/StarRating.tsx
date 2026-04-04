import React from 'react';
import { View, TouchableOpacity, Text, StyleSheet, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography, spacing } from '../../theme';

interface StarRatingProps {
  rating: number;
  maxStars?: number;
  size?: number;
  interactive?: boolean;
  onRatingChange?: (rating: number) => void;
  showLabel?: boolean;
  reviewCount?: number;
  style?: ViewStyle;
}

export const StarRating: React.FC<StarRatingProps> = ({
  rating,
  maxStars = 5,
  size = 16,
  interactive = false,
  onRatingChange,
  showLabel = false,
  reviewCount,
  style,
}) => {
  const stars = Array.from({ length: maxStars }, (_, i) => {
    const starNumber = i + 1;
    const filled = rating >= starNumber;
    const halfFilled = !filled && rating >= starNumber - 0.5;

    const iconName = filled ? 'star' : halfFilled ? 'star-half' : 'star-outline';
    const iconColor = filled || halfFilled ? colors.star : colors.border;

    const star = (
      <Ionicons
        key={i}
        name={iconName}
        size={size}
        color={iconColor}
        style={i < maxStars - 1 ? { marginRight: 2 } : undefined}
      />
    );

    if (interactive && onRatingChange) {
      return (
        <TouchableOpacity key={i} onPress={() => onRatingChange(starNumber)} activeOpacity={0.7}>
          {star}
        </TouchableOpacity>
      );
    }

    return star;
  });

  return (
    <View style={[styles.container, style]}>
      {stars}
      {showLabel && (
        <Text style={[styles.label, { fontSize: size * 0.75 }]}>
          {rating.toFixed(1)}
        </Text>
      )}
      {reviewCount !== undefined && (
        <Text style={[styles.count, { fontSize: size * 0.7 }]}>
          ({reviewCount.toLocaleString()})
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  label: {
    fontWeight: typography.fontWeight.semibold,
    color: colors.textPrimary,
    marginLeft: spacing.xs,
  },
  count: {
    color: colors.textTertiary,
    marginLeft: spacing.xs,
  },
});
