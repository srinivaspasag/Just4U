/**
 * CategoryBubbles
 *
 * Horizontal scrolling row of circular category icons — Meesho / Myntra style.
 * Each bubble shows an emoji icon (or category image if provided) + label below.
 *
 * Shows up to 10 categories, always prepended with a fixed "All" bubble.
 */

import React from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { Image } from 'expo-image';
import { colors, typography, spacing, borderRadius } from '~/theme';
import type { Category } from '~/types/product';

// ─── Pinned fashion categories ────────────────────────────────────────────────
// These 6 bubbles ALWAYS appear first regardless of what the DB returns,
// guaranteeing the user sees variety on first load.
// Each has an emoji fallback + an image URL (used when expo-image loads successfully).
const PINNED_FASHION: Array<{
  id: string;
  name: string;
  emoji: string;
  imageUri: string;
}> = [
  {
    id: '_pin_saree',
    name: 'Sarees',
    emoji: '👘',
    imageUri: 'https://img.icons8.com/color/96/sari.png',
  },
  {
    id: '_pin_kurti',
    name: 'Kurtis',
    emoji: '👗',
    imageUri: 'https://img.icons8.com/color/96/salwar-kameez.png',
  },
  {
    id: '_pin_menswear',
    name: 'Menswear',
    emoji: '👔',
    imageUri: 'https://img.icons8.com/color/96/suit.png',
  },
  {
    id: '_pin_girls',
    name: 'Girls Wear',
    emoji: '👧',
    imageUri: 'https://img.icons8.com/color/96/girl.png',
  },
  {
    id: '_pin_chudi',
    name: 'Choodidhars',
    emoji: '🥻',
    imageUri: 'https://img.icons8.com/color/96/churidar.png',
  },
  {
    id: '_pin_western',
    name: 'Western Tops',
    emoji: '👚',
    imageUri: 'https://img.icons8.com/color/96/t-shirt.png',
  },
  {
    id: '_pin_jeans',
    name: 'Jeans',
    emoji: '👖',
    imageUri: 'https://img.icons8.com/color/96/jeans.png',
  },
  {
    id: '_pin_jewel',
    name: 'Jewellery',
    emoji: '💎',
    imageUri: 'https://img.icons8.com/color/96/necklace.png',
  },
];

// Lowercased names of pinned categories — used to skip duplicates from the DB
const PINNED_NAMES = new Set(PINNED_FASHION.map(p => p.name.toLowerCase()));

// ─── Fallback icon map ─────────────────────────────────────────────────────────
// Matches category name substrings (case-insensitive) to an emoji.
const ICON_MAP: Array<[string, string]> = [
  ['saree',        '👘'],
  ['sari',         '👘'],
  ['kurti',        '👗'],
  ['kurta',        '👗'],
  ['choodidhar',   '🥻'],
  ['churidar',     '🥻'],
  ['salwar',       '🥻'],
  ['lehenga',      '🥻'],
  ['bridal',       '💍'],
  ['wedding',      '💒'],
  ['western',      '👚'],
  ['casual',       '👚'],
  ['top',          '👚'],
  ['blouse',       '👚'],
  ['jeans',        '👖'],
  ['denim',        '👖'],
  ['pant',         '👖'],
  ['kid',          '🧒'],
  ['children',     '🧒'],
  ['girl',         '👧'],
  ['toddler',      '👶'],
  ['infant',       '👶'],
  ['boy',          '👦'],
  ['men',          '👔'],
  ['shirt',        '👔'],
  ['sherwani',     '👔'],
  ['jewel',        '💎'],
  ['necklace',     '💎'],
  ['accessory',    '👜'],
  ['bag',          '👜'],
  ['footwear',     '👠'],
  ['shoe',         '👠'],
  ['home',         '🏠'],
  ['ethnic',       '🪷'],
  ['festive',      '🎊'],
  ['cotton',       '🌿'],
  ['silk',         '✨'],
];

function getEmoji(name: string): string {
  const lower = name.toLowerCase();
  for (const [key, emoji] of ICON_MAP) {
    if (lower.includes(key)) return emoji;
  }
  return '🛍️';
}

// ─── Types ────────────────────────────────────────────────────────────────────

interface Props {
  categories: Category[];
  onSelectAll: () => void;
  onSelectCategory: (category: Category) => void;
}

// ─── Sub-components ──────────────────────────────────────────────────────────

interface BubbleProps {
  emoji?: string;
  imageUri?: string | null;
  label: string;
  onPress: () => void;
}

function Bubble({ emoji, imageUri, label, onPress, circleSize }: BubbleProps & { circleSize: number }) {
  const [imgError, setImgError] = React.useState(false);
  const showImage = !!imageUri && !imgError;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.bubble, { width: circleSize + 16 }, pressed && styles.bubblePressed]}
      {...(Platform.OS === 'web' ? ({ cursor: 'pointer' } as any) : {})}
    >
      <View style={[styles.circle, { width: circleSize, height: circleSize, borderRadius: circleSize / 2 }]}>
        {showImage ? (
          <Image
            source={{ uri: imageUri! }}
            style={{ width: circleSize, height: circleSize }}
            contentFit="contain"
            cachePolicy="memory-disk"
            transition={200}
            onError={() => setImgError(true)}
          />
        ) : (
          <Text style={[styles.circleEmoji, circleSize >= 70 && { fontSize: 30, lineHeight: 36 }]}>{emoji ?? '🛍️'}</Text>
        )}
      </View>
      <Text style={styles.label} numberOfLines={2}>{label}</Text>
    </Pressable>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function CategoryBubbles({ categories, onSelectAll, onSelectCategory }: Props) {
  const { width } = useWindowDimensions();
  const circleSize = width >= 900 ? 70 : 60;

  const apiExtra = categories.filter(
    c => !PINNED_NAMES.has(c.name.toLowerCase())
  ).slice(0, 8);

  return (
    <View style={styles.root}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.strip}
      >
        <Bubble emoji="🛍️" label="All" onPress={onSelectAll} circleSize={circleSize} />

        {PINNED_FASHION.map(pin => (
          <Bubble
            key={pin.id}
            emoji={pin.emoji}
            imageUri={pin.imageUri}
            label={pin.name}
            circleSize={circleSize}
            onPress={() =>
              onSelectCategory({ id: '', name: pin.name, is_active: true } as Category)
            }
          />
        ))}

        {apiExtra.map(cat => (
          <Bubble
            key={cat.id}
            emoji={getEmoji(cat.name)}
            imageUri={(cat as any).image_url ?? null}
            label={cat.name}
            circleSize={circleSize}
            onPress={() => onSelectCategory(cat)}
          />
        ))}
      </ScrollView>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  root: {
    backgroundColor: colors.background,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingVertical: spacing.lg,
  },
  strip: {
    paddingHorizontal: spacing.lg,
    gap: spacing.lg,
    alignItems: 'flex-start',
  },

  bubble: {
    alignItems: 'center',
    gap: 8,
  },
  bubblePressed: {
    opacity: 0.7,
  },

  circle: {
    backgroundColor: '#FFF0F5',
    borderWidth: 1.5,
    borderColor: '#F8BBD9',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  circleEmoji: {
    fontSize: 26,
    lineHeight: 32,
  },

  label: {
    fontSize: 13,
    fontWeight: '500',
    color: colors.textPrimary,
    textAlign: 'center',
    fontFamily: typography.fontFamily.default,
    lineHeight: 17,
  },
});
