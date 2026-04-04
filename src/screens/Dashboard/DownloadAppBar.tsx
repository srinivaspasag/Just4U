import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform, Linking } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography, spacing } from '~/theme';

export default function DownloadAppBar() {
  const [dismissed, setDismissed] = useState(false);

  if (Platform.OS !== 'web' || dismissed) return null;

  return (
    <View style={styles.bar}>
      <View style={styles.content}>
        <View style={styles.left}>
          <View style={styles.appIcon}>
            <Text style={styles.appIconText}>J<Text style={styles.appIconAccent}>4</Text>U</Text>
          </View>
          <View>
            <Text style={styles.title}>Get the Just4U App</Text>
            <Text style={styles.subtitle}>Best prices & exclusive deals on the app</Text>
          </View>
        </View>
        <View style={styles.right}>
          <TouchableOpacity
            style={styles.installBtn}
            onPress={() => {
              // Link to app store when available
            }}
          >
            <Text style={styles.installText}>Install App</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setDismissed(true)} style={styles.closeBtn}>
            <Ionicons name="close" size={18} color={colors.textTertiary} />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    backgroundColor: colors.primarySurface,
    borderBottomWidth: 1,
    borderBottomColor: colors.primaryMuted,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    maxWidth: 1240,
    alignSelf: 'center',
    width: '100%',
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  appIcon: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  appIconText: {
    fontSize: 12,
    fontWeight: typography.fontWeight.extrabold,
    color: colors.textOnPrimary,
  },
  appIconAccent: {
    color: colors.primarySurface,
  },
  title: {
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.bold,
    color: colors.textPrimary,
  },
  subtitle: {
    fontSize: typography.fontSize.sm,
    color: colors.textSecondary,
  },
  right: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  installBtn: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: 6,
  },
  installText: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.bold,
    color: colors.textOnPrimary,
  },
  closeBtn: {
    padding: spacing.xs,
  },
});
