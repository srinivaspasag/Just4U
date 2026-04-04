import React, { useRef, useEffect, useState } from 'react';
import { View, Text, Animated, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { colors, typography, spacing } from '~/theme';

interface Props {
  onComplete: () => void;
}

export default function WelcomeAnimation({ onComplete }: Props) {
  const [visible, setVisible] = useState(false);
  const opacity = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.8)).current;

  useEffect(() => {
    const check = async () => {
      try {
        const seen = await AsyncStorage.getItem('dashboard_welcome_seen');
        if (!seen) {
          setVisible(true);
          await AsyncStorage.setItem('dashboard_welcome_seen', 'true');
          animate();
        } else {
          onComplete();
        }
      } catch {
        onComplete();
      }
    };
    check();
  }, []);

  const animate = () => {
    Animated.parallel([
      Animated.timing(opacity, { toValue: 1, duration: 500, useNativeDriver: true }),
      Animated.spring(scale, { toValue: 1, tension: 60, friction: 8, useNativeDriver: true }),
    ]).start();

    setTimeout(() => {
      Animated.timing(opacity, { toValue: 0, duration: 300, useNativeDriver: true }).start(() => {
        setVisible(false);
        onComplete();
      });
    }, 1200);
  };

  if (!visible) return null;

  return (
    <Animated.View style={[styles.overlay, { opacity }]}>
      <LinearGradient
        colors={[colors.background, colors.primarySurface, colors.background]}
        style={StyleSheet.absoluteFillObject}
      />
      <Animated.View style={[styles.content, { transform: [{ scale }] }]}>
        <View style={styles.logoCircle}>
          <Text style={styles.logoText}>J<Text style={styles.logoAccent}>4</Text>U</Text>
        </View>
        <Text style={styles.title}>
          Welcome to <Text style={styles.brandName}>Just4U</Text>
        </Text>
        <View style={styles.taglineRow}>
          <Ionicons name="sparkles" size={14} color={colors.primary} />
          <Text style={styles.tagline}>Your personalized fashion store</Text>
          <Ionicons name="sparkles" size={14} color={colors.primary} />
        </View>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.background,
    zIndex: 10000,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    alignItems: 'center',
  },
  logoCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.xxl,
  },
  logoText: {
    fontSize: 32,
    fontWeight: typography.fontWeight.extrabold,
    color: colors.textOnPrimary,
  },
  logoAccent: {
    color: colors.primarySurface,
  },
  title: {
    fontSize: typography.fontSize.xxxl,
    fontWeight: typography.fontWeight.bold,
    color: colors.textPrimary,
    marginBottom: spacing.md,
  },
  brandName: {
    color: colors.primary,
    fontWeight: typography.fontWeight.extrabold,
  },
  taglineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  tagline: {
    fontSize: typography.fontSize.md,
    color: colors.textSecondary,
    fontWeight: typography.fontWeight.medium,
  },
});
