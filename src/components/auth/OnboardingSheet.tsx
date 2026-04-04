import React, { useState } from 'react';
import {
  View, Text, Modal, TouchableOpacity, TextInput,
  KeyboardAvoidingView, ScrollView, ActivityIndicator,
  Platform, StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Toast from 'react-native-toast-message';

import { supabase } from '~/utils/supabase';
import { useUser } from '~/contexts/UserContext';
import { redeemReferralCode, createWelcomeCouponForReferral } from '~/services/referralCodeService';
import { colors, typography, spacing } from '~/theme';
import type { AppliedReferral } from './LoginBottomSheet';

interface Props {
  visible: boolean;
  phone: string;
  countryCode: string;
  appliedReferral: AppliedReferral | null;
  onDismiss: () => void;
}

export default function OnboardingSheet({ visible, phone, countryCode, appliedReferral, onDismiss }: Props) {
  const { refreshUserData } = useUser();
  const [name, setName] = useState('');
  const [creatingProfile, setCreatingProfile] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCreateProfile = async () => {
    try {
      setCreatingProfile(true);
      setError(null);
      if (!name.trim()) {
        setError('Please enter your name');
        setCreatingProfile(false);
        return;
      }

      const { data: { user: authUser } } = await supabase.auth.getUser();
      if (!authUser) {
        setError('No auth user found');
        setCreatingProfile(false);
        return;
      }

      const userPhone = phone ? `${countryCode}${phone}` : null;
      const newProfile = { id: authUser.id, name: name.trim(), phone: userPhone } as any;
      const { error: insertError } = await supabase.from('users').insert([newProfile]);

      if (insertError) {
        if (insertError.code === '23505') {
          const { error: updateError } = await supabase.from('users').update({ id: authUser.id }).eq('phone', userPhone);
          if (updateError) { setError(updateError.message); setCreatingProfile(false); return; }
        } else {
          setError(insertError.message);
          setCreatingProfile(false);
          return;
        }
      }

      if (appliedReferral && appliedReferral.referralCodeId) {
        try {
          if (appliedReferral.type === 'referral' || !appliedReferral.type) {
            const { coupon } = await redeemReferralCode(
              appliedReferral.referralCodeId,
              appliedReferral.code,
              authUser.id,
              authUser.email || undefined,
              name.trim(),
              userPhone || undefined,
            );
            Toast.show({ type: 'success', text1: 'Referral code applied!', text2: '\u20B9100 off coupon added to your account.' });
          } else {
            const { error: usageError } = await supabase
              .from('coupon_usage')
              .insert({ coupon_id: appliedReferral.referralCodeId, user_id: authUser.id });
            if (usageError) console.warn('[Signup] Could not record coupon usage as referral:', usageError);
            const coupon = await createWelcomeCouponForReferral(authUser.id, name.trim());
            Toast.show({ type: 'success', text1: 'Code applied!', text2: '\u20B9100 off coupon added to your account.' });
          }
        } catch (couponError: any) {
          console.error('[Signup] Error redeeming referral code:', couponError);
          Toast.show({ type: 'error', text1: 'Referral code error', text2: couponError?.message || 'Could not apply referral code, but account created successfully.' });
        }
      }

      await refreshUserData();
      setName('');
      onDismiss();
    } catch (e: any) {
      setError(e?.message || 'Failed to create profile');
    } finally {
      setCreatingProfile(false);
    }
  };

  if (!visible) return null;

  return (
    <Modal visible transparent animationType="slide" onRequestClose={onDismiss}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <View style={s.backdrop}>
          <View style={s.sheet}>
            <View style={s.handleRow}>
              <View style={s.handle} />
            </View>

            <View style={s.headerBlock}>
              <View style={s.avatarCircle}>
                <Ionicons name="person-add" size={36} color="#fff" />
              </View>
              <Text style={s.headerTitle}>Welcome!</Text>
              <Text style={s.headerSubtitle}>What should we call you?</Text>
            </View>

            <View style={{ maxHeight: '60%' }}>
              <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: 16 }}>
                <View style={{ marginBottom: 16 }}>
                  <Text style={s.fieldLabel}>Your Name</Text>
                  <View style={[s.nameInputRow, { borderColor: name ? colors.primary : colors.borderLight }]}>
                    <Ionicons name="person-outline" size={22} color={name ? colors.primary : colors.textDisabled} style={{ marginRight: 12 }} />
                    <TextInput value={name} onChangeText={setName} placeholder="Enter your name" placeholderTextColor={colors.textDisabled} style={s.nameInput} />
                    {name.length > 0 && (
                      <TouchableOpacity onPress={() => setName('')}>
                        <Ionicons name="close-circle" size={20} color={colors.textDisabled} />
                      </TouchableOpacity>
                    )}
                  </View>
                </View>

                {!!error && (
                  <View style={s.errorBox}>
                    <Ionicons name="alert-circle" size={20} color={colors.error} style={{ marginRight: 10 }} />
                    <Text style={s.errorText}>{error}</Text>
                  </View>
                )}

                <TouchableOpacity
                  disabled={creatingProfile || !name.trim()}
                  onPress={handleCreateProfile}
                  activeOpacity={0.8}
                  style={[s.primaryBtn, (creatingProfile || !name.trim()) && s.primaryBtnDisabled]}
                >
                  {creatingProfile ? (
                    <ActivityIndicator size="small" color="#fff" />
                  ) : (
                    <>
                      <Text style={s.primaryBtnText}>Let's Go</Text>
                      <Ionicons name="arrow-forward" size={20} color="#fff" />
                    </>
                  )}
                </TouchableOpacity>
              </ScrollView>
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const s = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: colors.background,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 32,
    maxHeight: '85%',
  },
  handleRow: {
    alignItems: 'center',
    marginBottom: 20,
  },
  handle: {
    width: 48,
    height: 5,
    borderRadius: 3,
    backgroundColor: colors.primary,
  },
  headerBlock: {
    alignItems: 'center',
    marginBottom: 28,
  },
  avatarCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 8,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: colors.textPrimary,
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 15,
    color: colors.textSecondary,
    fontWeight: '500',
    textAlign: 'center',
    lineHeight: 22,
  },
  fieldLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.primary,
    marginBottom: 10,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  nameInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: Platform.OS === 'android' ? 4 : 0,
    borderWidth: 2,
  },
  nameInput: {
    flex: 1,
    fontSize: 17,
    color: colors.textPrimary,
    fontWeight: '600',
    paddingVertical: 16,
  },
  errorBox: {
    marginBottom: 16,
    backgroundColor: '#FFF0F3',
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#FFD6DF',
    flexDirection: 'row',
    alignItems: 'center',
  },
  errorText: {
    color: colors.error,
    fontWeight: '600',
    flex: 1,
  },
  primaryBtn: {
    flexDirection: 'row',
    backgroundColor: colors.primary,
    borderRadius: 16,
    paddingVertical: 18,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 6,
  },
  primaryBtnDisabled: {
    backgroundColor: colors.primaryMuted,
  },
  primaryBtnText: {
    color: '#fff',
    fontWeight: '800',
    fontSize: 17,
    marginRight: 8,
  },
});
