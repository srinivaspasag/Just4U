import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, typography, spacing, borderRadius } from '~/theme';
import type { Category } from '~/types/product';

interface StoriesRowProps {
  categories: Category[];
  onCategoryPress: (category: Category) => void;
}

// Gradient palettes cycling per story ring
const RING_GRADIENTS: [string, string][] = [
  [colors.primary, '#FF8C42'],
  ['#7C3AED', colors.primary],
  [colors.success, '#3B82F6'],
  [colors.warning, colors.error],
  ['#6366F1', '#EC4899'],
  ['#14B8A6', '#22C55E'],
  ['#F97316', '#EAB308'],
  ['#8B5CF6', '#06B6D4'],
];

// Returns initials from a category name
function initials(name: string) {
  return name
    .split(' ')
    .slice(0, 2)
    .map(w => w[0]?.toUpperCase() || '')
    .join('');
}

export default function StoriesRow({ categories, onCategoryPress }: StoriesRowProps) {
  const [viewed, setViewed] = useState<Set<string>>(new Set());

  if (!categories.length) return null;

  const handlePress = (cat: Category) => {
    setViewed(prev => new Set([...prev, cat.id]));
    onCategoryPress(cat);
  };

  return (
    <View style={styles.wrapper}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.row}
      >
        {categories.map((cat, idx) => {
          const isViewed = viewed.has(cat.id);
          const gradient = RING_GRADIENTS[idx % RING_GRADIENTS.length];
          return (
            <TouchableOpacity
              key={cat.id}
              style={styles.story}
              onPress={() => handlePress(cat)}
              activeOpacity={0.75}
            >
              {/* Gradient ring (dimmed once viewed) */}
              {isViewed ? (
                <View style={[styles.ring, styles.ringViewed]}>
                  <View style={styles.ringInner}>
                    <StoryAvatar cat={cat} gradient={gradient} />
                  </View>
                </View>
              ) : (
                <LinearGradient
                  colors={[gradient[0], gradient[1]]}
                  start={{ x: 0, y: 1 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.ring}
                >
                  <View style={styles.ringInner}>
                    <StoryAvatar cat={cat} gradient={gradient} />
                  </View>
                </LinearGradient>
              )}
              <Text style={styles.label} numberOfLines={2}>{cat.name}</Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}

function StoryAvatar({ cat, gradient }: { cat: Category; gradient: [string, string] }) {
  if (cat.image_url) {
    return (
      <Image
        source={{ uri: cat.image_url }}
        style={styles.avatar}
        contentFit="cover"
        transition={200}
      />
    );
  }
  // Fallback: coloured circle with initials
  return (
    <LinearGradient
      colors={[gradient[0] + '33', gradient[1] + '55']}
      style={styles.avatarFallback}
    >
      <Text style={[styles.avatarInitials, { color: gradient[0] }]}>{initials(cat.name)}</Text>
    </LinearGradient>
  );
}

const RING_SIZE = 72;
const AVATAR_SIZE = 64;

const styles = StyleSheet.create({
  wrapper: {
    marginTop: spacing.md,
    marginBottom: spacing.xs,
  },
  row: {
    paddingHorizontal: spacing.lg,
    gap: spacing.lg,
    alignItems: 'flex-start',
  },
  story: {
    alignItems: 'center',
    width: RING_SIZE + 8,
    gap: spacing.xs,
  },
  ring: {
    width: RING_SIZE,
    height: RING_SIZE,
    borderRadius: RING_SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 3,
  },
  ringViewed: {
    backgroundColor: colors.borderLight,
  },
  ringInner: {
    width: AVATAR_SIZE,
    height: AVATAR_SIZE,
    borderRadius: AVATAR_SIZE / 2,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  avatar: {
    width: AVATAR_SIZE,
    height: AVATAR_SIZE,
    borderRadius: AVATAR_SIZE / 2,
  },
  avatarFallback: {
    width: AVATAR_SIZE,
    height: AVATAR_SIZE,
    borderRadius: AVATAR_SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitials: {
    fontSize: 20,
    fontWeight: typography.fontWeight.extrabold,
    letterSpacing: -0.5,
  },
  label: {
    fontSize: 11,
    fontWeight: typography.fontWeight.medium,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 14,
    maxWidth: RING_SIZE + 8,
  },
});
