import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, Modal, TouchableOpacity, ScrollView, StyleSheet, Dimensions, Linking, Share } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Toast from 'react-native-toast-message';
import { useUser } from '~/contexts/UserContext';
import { Button } from '~/components/ui/Button';
import { colors, typography, spacing, borderRadius, shadows } from '~/theme';

interface Props {
  visible: boolean;
  onClose: () => void;
}

export default function CoinsModal({ visible, onClose }: Props) {
  const { userData } = useUser();
  const [referralCode, setReferralCode] = useState('');

  const generateReferralCode = useCallback(() => {
    if (!userData?.id) return '';
    const namePart = (userData?.name || 'JUST4U').replace(/[^a-zA-Z0-9]/g, '').slice(0, 6).toUpperCase() || 'JUST4U';
    const idPart = userData.id.replace(/[^a-zA-Z0-9]/g, '').slice(-4).toUpperCase();
    return `${namePart}${idPart}`;
  }, [userData?.id, userData?.name]);

  useEffect(() => {
    if (visible && userData?.id) {
      setReferralCode(generateReferralCode());
    }
  }, [visible, userData?.id, generateReferralCode]);

  const handleShareReferral = async () => {
    if (!referralCode) {
      Toast.show({ type: 'info', text1: 'Generating Code', text2: 'Please wait while we prepare your referral code.' });
      return;
    }

    const message = `🎉 Download Just4U app and get 100 coins worth of rewards!\n\nUse my referral code: ${referralCode}\n\n📱 Download Links:\n• Android: https://play.google.com/store/apps/details?id=com.just4u.just4u\n• iOS: https://apps.apple.com/in/app/only2u-virtual-try-on-store/id6753112805\n\nJoin me and start shopping with amazing rewards! 🛍️✨`;
    const whatsappUrl = `whatsapp://send?text=${encodeURIComponent(message)}`;
    const whatsappWebUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;

    try {
      await Linking.openURL(whatsappUrl);
    } catch {
      try {
        await Linking.openURL(whatsappWebUrl);
      } catch {
        await Share.share({ message });
      }
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <View style={styles.overlay}>
        <View style={styles.container}>
          <View style={styles.header}>
            <View style={styles.headerContent}>
              <View style={styles.iconWrapper}>
                <MaterialCommunityIcons name="face-man-shimmer" size={20} color={colors.primary} />
              </View>
              <Text style={styles.title}>Your Coins</Text>
            </View>
            <TouchableOpacity style={styles.closeButton} onPress={onClose} activeOpacity={0.7}>
              <Ionicons name="close" size={22} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false} bounces={false}>
            <View style={styles.balanceCard}>
              <Text style={styles.balanceLabel}>Current Balance</Text>
              <View style={styles.balanceRow}>
                <Text style={styles.balanceValue}>{userData?.coin_balance || 0}</Text>
                <Text style={styles.balanceUnit}>coins</Text>
              </View>
            </View>

            <View style={styles.redeemCard}>
              <View style={styles.redeemHeader}>
                <Ionicons name="gift" size={14} color={colors.primary} />
                <Text style={styles.redeemTitle}>Redeem Coins</Text>
              </View>
              <View style={styles.redeemItem}>
                <View style={styles.redeemIconContainer}>
                  <Ionicons name="bag-check" size={14} color={colors.success} />
                </View>
                <Text style={styles.redeemItemText}>
                  Redeem <Text style={styles.redeemHighlight}>100 coins</Text> for every ₹1000 worth of products you purchase
                </Text>
              </View>
              <View style={styles.redeemItem}>
                <View style={styles.redeemIconContainer}>
                  <MaterialCommunityIcons name="face-man-shimmer" size={14} color={colors.primary} />
                </View>
                <Text style={styles.redeemItemText}>
                  Redeem <Text style={styles.redeemHighlight}>50 coins</Text> for each face swap
                </Text>
              </View>
            </View>

            <View style={styles.earnSection}>
              <Text style={styles.earnSectionTitle}>Ways to Earn Coins</Text>

              {userData?.id && referralCode ? (
                <TouchableOpacity style={styles.referFriendsSimple} onPress={handleShareReferral} activeOpacity={0.7}>
                  <LinearGradient colors={['#25D366', '#128C7E']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.referralCard}>
                    <View style={styles.referralIconContainer}>
                      <Ionicons name="logo-whatsapp" size={32} color={colors.textOnPrimary} />
                    </View>
                    <View style={styles.referFriendsTextContainer}>
                      <Text style={styles.earn100Title}>Refer & Earn 100 coins</Text>
                      <Text style={styles.earn100Subtitle}>Share on WhatsApp to earn 100 coins</Text>
                    </View>
                    <View style={styles.shareArrow}>
                      <Ionicons name="arrow-forward-circle" size={32} color="rgba(255,255,255,0.9)" />
                    </View>
                  </LinearGradient>
                </TouchableOpacity>
              ) : (
                <View style={styles.earnItem}>
                  <View style={[styles.earnIcon, { backgroundColor: '#F3E8FF' }]}>
                    <Ionicons name="person-add" size={18} color="#8B5CF6" />
                  </View>
                  <View style={styles.earnContent}>
                    <Text style={styles.earnItemTitle}>Refer Friends</Text>
                    <Text style={styles.earnItemDesc}>Invite friends and earn 100 coins</Text>
                  </View>
                </View>
              )}

              <View style={styles.earnItem}>
                <View style={[styles.earnIcon, { backgroundColor: colors.successSurface }]}>
                  <Ionicons name="cart" size={18} color={colors.success} />
                </View>
                <View style={styles.earnContent}>
                  <Text style={styles.earnItemTitle}>Make a Purchase</Text>
                  <Text style={styles.earnItemDesc}>Get 10% of your order value as coins</Text>
                </View>
                <View style={styles.earnAmountBadge}>
                  <Text style={styles.earnAmount}>+10%</Text>
                </View>
              </View>
            </View>

            <Button title="Got it!" onPress={onClose} fullWidth />
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const { height: screenHeight } = Dimensions.get('window');

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: colors.overlay, justifyContent: 'center', alignItems: 'center', padding: spacing.xl },
  container: { width: '95%', maxWidth: 500, backgroundColor: colors.background, borderRadius: borderRadius.xxl, maxHeight: screenHeight * 0.95, minHeight: 600, overflow: 'hidden', ...shadows.heavy },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.xxl, paddingVertical: spacing.xl, borderBottomWidth: 1, borderBottomColor: colors.borderLight },
  headerContent: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  iconWrapper: { width: 30, height: 30, borderRadius: 15, backgroundColor: colors.primarySurface, justifyContent: 'center', alignItems: 'center' },
  title: { fontSize: typography.fontSize.md + 1, fontWeight: typography.fontWeight.bold, color: colors.textPrimary },
  closeButton: { width: 32, height: 32, borderRadius: 16, justifyContent: 'center', alignItems: 'center' },
  scrollView: { flex: 1 },
  scrollContent: { padding: spacing.xxl, paddingBottom: spacing.xxxl },
  balanceCard: { backgroundColor: colors.primarySurface, borderRadius: borderRadius.lg, padding: spacing.lg, marginBottom: spacing.md, borderWidth: 1, borderColor: colors.borderFocus + '30' },
  balanceLabel: { fontSize: typography.fontSize.xs, color: colors.textSecondary, marginBottom: spacing.sm - 2, fontWeight: typography.fontWeight.semibold, textTransform: 'uppercase', letterSpacing: 0.5 },
  balanceRow: { flexDirection: 'row', alignItems: 'baseline', gap: spacing.sm - 2 },
  balanceValue: { fontSize: typography.fontSize.display, fontWeight: typography.fontWeight.extrabold, color: colors.primary, letterSpacing: -1 },
  balanceUnit: { fontSize: typography.fontSize.base, fontWeight: typography.fontWeight.semibold, color: colors.textTertiary },
  redeemCard: { backgroundColor: colors.errorSurface, borderRadius: borderRadius.lg, padding: spacing.md, marginBottom: spacing.lg, borderWidth: 1, borderColor: colors.borderFocus + '30' },
  redeemHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm - 2, marginBottom: spacing.sm - 2 },
  redeemTitle: { fontSize: typography.fontSize.sm + 1, fontWeight: typography.fontWeight.bold, color: colors.primary },
  redeemItem: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm, marginBottom: spacing.sm },
  redeemIconContainer: { width: 24, height: 24, borderRadius: 12, backgroundColor: colors.background, justifyContent: 'center', alignItems: 'center', marginTop: 2 },
  redeemItemText: { flex: 1, fontSize: typography.fontSize.sm, color: colors.textSecondary, lineHeight: 18, fontWeight: typography.fontWeight.medium },
  redeemHighlight: { fontWeight: typography.fontWeight.bold, color: colors.primary },
  earnSection: { marginBottom: spacing.xl },
  earnSectionTitle: { fontSize: typography.fontSize.md, fontWeight: typography.fontWeight.bold, color: colors.textPrimary, marginBottom: spacing.md },
  earnItem: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.background, borderRadius: borderRadius.lg, padding: spacing.lg, marginBottom: spacing.md, borderWidth: 1, borderColor: colors.border },
  earnIcon: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center', marginRight: spacing.md },
  earnContent: { flex: 1, marginRight: spacing.md },
  earnItemTitle: { fontSize: typography.fontSize.base + 1, fontWeight: typography.fontWeight.semibold, color: colors.textPrimary, marginBottom: spacing.xs },
  earnItemDesc: { fontSize: typography.fontSize.sm + 1, color: colors.textSecondary, lineHeight: 18 },
  earnAmountBadge: { backgroundColor: colors.primarySurface, borderRadius: borderRadius.md, paddingHorizontal: spacing.md, paddingVertical: spacing.sm - 2, borderWidth: 1, borderColor: colors.borderFocus + '30' },
  earnAmount: { fontSize: typography.fontSize.sm + 1, fontWeight: typography.fontWeight.bold, color: colors.primary },
  referFriendsSimple: { marginBottom: spacing.md, borderRadius: borderRadius.xxl, overflow: 'hidden', shadowColor: '#25D366', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.4, shadowRadius: 16, elevation: 12 },
  referralCard: { flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.xl, paddingHorizontal: spacing.xl, borderRadius: borderRadius.xxl },
  referralIconContainer: { width: 60, height: 60, borderRadius: 30, backgroundColor: 'rgba(255,255,255,0.25)', justifyContent: 'center', alignItems: 'center', marginRight: spacing.lg, borderWidth: 2, borderColor: 'rgba(255,255,255,0.4)' },
  referFriendsTextContainer: { flex: 1 },
  earn100Title: { fontSize: typography.fontSize.lg, fontWeight: typography.fontWeight.extrabold, color: colors.textOnPrimary, marginBottom: spacing.xs, letterSpacing: 0.3 },
  earn100Subtitle: { fontSize: typography.fontSize.sm + 1, fontWeight: typography.fontWeight.semibold, color: 'rgba(255,255,255,0.9)' },
  shareArrow: { marginLeft: spacing.md },
});
