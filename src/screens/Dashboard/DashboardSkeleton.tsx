import React from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { Skeleton, SkeletonCircle } from '~/components/ui/Skeleton';
import { colors, spacing, borderRadius } from '~/theme';

interface Props {
  shimmerAnimation: any;
}

export default function DashboardSkeleton({}: Props) {
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      {/* Categories row */}
      <View style={styles.categoriesRow}>
        {[1, 2, 3, 4, 5, 6].map(i => (
          <View key={i} style={styles.catItem}>
            <SkeletonCircle size={64} />
            <Skeleton width={50} height={10} style={{ marginTop: spacing.sm }} />
          </View>
        ))}
      </View>

      {/* Product sections */}
      {[1, 2].map(section => (
        <View key={section} style={styles.section}>
          <View style={styles.sectionHead}>
            <Skeleton width={140} height={20} />
            <Skeleton width={60} height={16} />
          </View>
          <View style={styles.productRow}>
            {[1, 2, 3, 4].map(i => (
              <View key={i} style={styles.productCard}>
                <Skeleton width="100%" height={200} borderRadius={0} />
                <View style={styles.productInfo}>
                  <Skeleton width="80%" height={12} />
                  <Skeleton width="50%" height={14} style={{ marginTop: spacing.sm }} />
                  <Skeleton width="30%" height={10} style={{ marginTop: spacing.sm }} />
                </View>
              </View>
            ))}
          </View>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  content: {
    paddingBottom: spacing.xxxl,
  },
  categoriesRow: {
    flexDirection: 'row',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xl,
    backgroundColor: colors.background,
    gap: spacing.xl,
  },
  catItem: {
    alignItems: 'center',
  },
  section: {
    backgroundColor: colors.background,
    marginTop: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xl,
  },
  sectionHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  productRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  productCard: {
    width: '48%',
    backgroundColor: colors.background,
    borderRadius: borderRadius.sm,
    borderWidth: 1,
    borderColor: colors.borderLight,
    overflow: 'hidden',
  },
  productInfo: {
    padding: spacing.md,
  },
});
