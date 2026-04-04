import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, Modal, TouchableOpacity, TextInput,
  KeyboardAvoidingView, Keyboard, ScrollView, ActivityIndicator,
  Platform, StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import * as WebBrowser from 'expo-web-browser';
import * as Linking from 'expo-linking';
import Toast from 'react-native-toast-message';

import { supabase } from '~/utils/supabase';
import { useLoginSheet } from '~/contexts/LoginSheetContext';
import { useUser } from '~/contexts/UserContext';
import { sendWhatsAppOTP } from '~/services/whatsappService';
import { validateReferralCode } from '~/services/referralCodeService';
import { colors, typography, spacing } from '~/theme';

WebBrowser.maybeCompleteAuthSession();

interface Props {
  hasSession: boolean;
  onNewUserOtpVerified: (phone: string, countryCode: string, appliedReferral: AppliedReferral | null) => void;
}

export interface AppliedReferral {
  code: string;
  referralCodeId: string;
  type?: 'referral' | 'coupon';
}

export default function LoginBottomSheet({ hasSession, onNewUserOtpVerified }: Props) {
  const rootNav = useNavigation<any>();
  const { isLoginSheetVisible, hideLoginSheet } = useLoginSheet();
  const { refreshUserData } = useUser();

  const [countryCode, setCountryCode] = useState('+91');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [otpSent, setOtpSent] = useState(false);
  const [resendIn, setResendIn] = useState(0);

  const [referralCodeInput, setReferralCodeInput] = useState('');
  const [referralCodeState, setReferralCodeState] = useState<'idle' | 'checking' | 'valid' | 'invalid'>('idle');
  const [referralCodeMessage, setReferralCodeMessage] = useState('');
  const [appliedReferralCoupon, setAppliedReferralCoupon] = useState<AppliedReferral | null>(null);

  useEffect(() => {
    if (resendIn <= 0) return;
    const timer = setInterval(() => setResendIn(v => (v > 0 ? v - 1 : 0)), 1000);
    return () => clearInterval(timer);
  }, [resendIn]);

  const resetState = useCallback(() => {
    setCountryCode('+91');
    setPhone('');
    setOtp('');
    setGeneratedOtp(null);
    setError(null);
    setSending(false);
    setVerifying(false);
    setOtpSent(false);
    setResendIn(0);
    setReferralCodeInput('');
    setReferralCodeState('idle');
    setReferralCodeMessage('');
    setAppliedReferralCoupon(null);
  }, []);

  const TEST_NUMBERS = ['1234567890', '9999999999', '0000000000'];
  const TEST_OTP = '123456';

  const handleSendOtp = async () => {
    try {
      setError(null);
      const trimmed = phone.replace(/\D/g, '');
      if (!trimmed || trimmed.length < 10) {
        setError('Enter a valid phone number');
        return;
      }
      setSending(true);

      if (TEST_NUMBERS.includes(trimmed)) {
        setGeneratedOtp(TEST_OTP);
        setOtpSent(true);
        setResendIn(30);
        Toast.show({ type: 'info', text1: 'Test Mode', text2: 'Use OTP: 123456' });
        return;
      }

      const whatsappPhone = `${countryCode}${trimmed}`.replace('+', '');
      const code = Math.floor(100000 + Math.random() * 900000).toString();
      await sendWhatsAppOTP(whatsappPhone, code);
      setGeneratedOtp(code);
      setOtpSent(true);
      setResendIn(30);
    } catch (e: any) {
      console.error(e);
      setError(e?.message || 'Failed to send WhatsApp OTP');
    } finally {
      setSending(false);
    }
  };

  const handleApplyReferralCode = async () => {
    if (!referralCodeInput || referralCodeInput.trim().length < 3) {
      setReferralCodeState('invalid');
      setReferralCodeMessage('Please enter a valid code');
      return;
    }
    setReferralCodeState('checking');
    setReferralCodeMessage('');
    try {
      const trimmed = referralCodeInput.trim().toUpperCase();
      const validation = await validateReferralCode(trimmed);

      if (!validation.isValid || !validation.referralCodeId) {
        const { data: coupon, error: couponError } = await supabase
          .from('coupons')
          .select('id, code, description')
          .eq('code', trimmed)
          .eq('is_active', true)
          .maybeSingle();

        if (coupon && !couponError) {
          setReferralCodeState('valid');
          setReferralCodeMessage('Coupon code applied! You will receive \u20B9100 off on your first order.');
          setAppliedReferralCoupon({ code: trimmed, referralCodeId: coupon.id, type: 'coupon' });
          return;
        }

        setReferralCodeState('invalid');
        let errorMessage = validation.message || 'Invalid or inactive referral code.';
        if (errorMessage === 'Referral code is inactive') {
          errorMessage = 'You can only use referral code once';
        }
        setReferralCodeMessage(errorMessage);
        setAppliedReferralCoupon(null);
        return;
      }

      setReferralCodeState('valid');
      setReferralCodeMessage('Referral code applied! You will receive \u20B9100 off on your first order.');
      setAppliedReferralCoupon({ code: trimmed, referralCodeId: validation.referralCodeId, type: 'referral' });
    } catch (err) {
      console.error('Referral code apply error:', err);
      setReferralCodeState('invalid');
      setReferralCodeMessage('Unable to verify referral code. Please try again.');
      setAppliedReferralCoupon(null);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      setError(null);
      const redirectUrl = 'just4u://';
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: redirectUrl, skipBrowserRedirect: true },
      });
      if (error) throw error;

      if (data?.url) {
        const result = await WebBrowser.openAuthSessionAsync(data.url, redirectUrl);
        if (result.type === 'success' && result.url) {
          const codeMatch = result.url.match(/[?&]code=([^&]+)/);
          if (codeMatch && codeMatch[1]) {
            const { error: sessionError } = await supabase.auth.exchangeCodeForSession(codeMatch[1]);
            if (sessionError) throw sessionError;
            hideLoginSheet();
            resetState();
            Toast.show({ type: 'success', text1: 'Google Login Successful', text2: 'Welcome to Just4U!' });
            return;
          }

          const match = result.url.match(/access_token=([^&]+)/);
          const refreshTokenMatch = result.url.match(/refresh_token=([^&]+)/);
          const accessToken = match ? match[1] : null;
          const refreshToken = refreshTokenMatch ? refreshTokenMatch[1] : null;

          if (accessToken && refreshToken) {
            const { error: sessionError } = await supabase.auth.setSession({ access_token: accessToken, refresh_token: refreshToken });
            if (sessionError) throw sessionError;
            hideLoginSheet();
            resetState();
            Toast.show({ type: 'success', text1: 'Google Login Successful', text2: 'Welcome to Just4U!' });
          } else {
            const parsed = Linking.parse(result.url);
            if (parsed.queryParams?.access_token && parsed.queryParams?.refresh_token) {
              const { error: sessionError } = await supabase.auth.setSession({
                access_token: parsed.queryParams.access_token as string,
                refresh_token: parsed.queryParams.refresh_token as string,
              });
              if (sessionError) throw sessionError;
              hideLoginSheet();
              resetState();
              Toast.show({ type: 'success', text1: 'Login Successful' });
            }
          }
        }
      }
    } catch (err: any) {
      console.error('Google Login Error:', err);
      if (err.message !== 'User cancelled') {
        setError(err.message || 'Google Login Failed');
      }
    }
  };

  const handleVerifyOtp = async () => {
    try {
      setError(null);
      const trimmed = phone.replace(/\D/g, '');
      if (!otp || otp.trim().length < 6) {
        setError('Enter the 6-digit OTP');
        return;
      }
      setVerifying(true);

      if (otp.trim() !== generatedOtp) {
        setError('Invalid OTP');
        setVerifying(false);
        return;
      }

      const fullPhone = `${countryCode}${trimmed}`;
      const { data: existingUser } = await supabase
        .from('users')
        .select('id')
        .eq('phone', fullPhone)
        .maybeSingle();

      if (existingUser) {
        const { data: signInData, error: signInError } = await supabase.auth.signInAnonymously();
        if (signInError) { setError('Login failed. Please try again.'); setVerifying(false); return; }

        if (signInData.session?.user?.id) {
          await supabase.from('users').update({ id: signInData.session.user.id }).eq('phone', fullPhone);
        }

        await refreshUserData();
        Toast.show({ type: 'success', text1: 'Login Successful', text2: 'Welcome back!' });
        hideLoginSheet();
        resetState();
        Keyboard.dismiss();
      } else {
        const { error: signInError } = await supabase.auth.signInAnonymously();
        if (signInError) { setError('Login failed. Please try again.'); setVerifying(false); return; }

        Toast.show({ type: 'success', text1: 'OTP Verified!', text2: 'Complete your profile to continue' });
        hideLoginSheet();
        onNewUserOtpVerified(trimmed, countryCode, appliedReferralCoupon);
        Keyboard.dismiss();
      }
    } catch (e: any) {
      console.error(e);
      setError(e?.message || 'OTP verification failed');
    } finally {
      setVerifying(false);
    }
  };

  if (!isLoginSheetVisible || hasSession) return null;

  return (
    <Modal visible transparent animationType="slide" onRequestClose={() => { hideLoginSheet(); resetState(); }}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={s.flex}>
        <View style={s.backdrop}>
          <View style={s.sheet}>
            <View style={s.handleRow}>
              <View style={s.handle} />
            </View>

            <View style={s.headerBlock}>
              <Text style={s.headerTitle}>Welcome back</Text>
              <Text style={s.headerSubtitle}>Login to track orders, wishlist, and get offers</Text>
            </View>

            <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: 8 }}>
              {/* Perks */}
              <View style={s.perksRow}>
                <View style={s.perkItem}>
                  <Ionicons name="shield-checkmark-outline" size={16} color={colors.success} />
                  <Text style={s.perkText}>Secure OTP</Text>
                </View>
                <View style={s.perkItem}>
                  <Ionicons name="heart-outline" size={16} color={colors.primary} />
                  <Text style={s.perkText}>Save Wishlist</Text>
                </View>
                <View style={s.perkItem}>
                  <Ionicons name="pricetag-outline" size={16} color={colors.primary} />
                  <Text style={s.perkText}>Exclusive Offers</Text>
                </View>
              </View>

              {/* Phone input */}
              <Text style={s.fieldLabel}>Enter your mobile number</Text>
              <View style={s.phoneRow}>
                <TextInput value={countryCode} onChangeText={setCountryCode} style={s.countryCodeInput} keyboardType="phone-pad" />
                <View style={s.phoneDivider} />
                <TextInput value={phone} onChangeText={setPhone} placeholder="9876543210" placeholderTextColor={colors.textDisabled} style={s.phoneInput} keyboardType="phone-pad" returnKeyType="done" maxLength={15} />
              </View>

              {/* Referral code */}
              <View style={{ marginTop: 16 }}>
                <Text style={s.fieldLabel}>Have a referral code? (optional)</Text>
                <View style={[s.referralRow, {
                  borderColor: referralCodeState === 'valid' ? '#A7F3D0' : referralCodeState === 'invalid' ? '#FECACA' : colors.borderLight,
                }]}>
                  <TextInput
                    value={referralCodeInput}
                    onChangeText={(text) => {
                      setReferralCodeInput(text.toUpperCase());
                      if (referralCodeState !== 'idle') { setReferralCodeState('idle'); setReferralCodeMessage(''); setAppliedReferralCoupon(null); }
                    }}
                    placeholder="ENTER CODE"
                    placeholderTextColor={colors.textDisabled}
                    style={s.referralInput}
                    autoCapitalize="characters"
                  />
                  <TouchableOpacity
                    style={[s.applyBtn, { backgroundColor: referralCodeState === 'valid' ? colors.success : colors.primary }]}
                    onPress={handleApplyReferralCode}
                    disabled={referralCodeState === 'checking'}
                  >
                    {referralCodeState === 'checking' ? (
                      <ActivityIndicator color="#fff" size="small" />
                    ) : (
                      <Text style={s.applyBtnText}>{referralCodeState === 'valid' ? 'Applied' : 'Apply'}</Text>
                    )}
                  </TouchableOpacity>
                </View>
                {!!referralCodeMessage && (
                  <Text style={{ marginTop: 6, fontSize: 12, color: referralCodeState === 'valid' ? colors.success : colors.error }}>{referralCodeMessage}</Text>
                )}
              </View>

              {/* Send / Resend OTP */}
              {!otpSent ? (
                <TouchableOpacity disabled={sending} onPress={handleSendOtp} style={[s.primaryBtn, sending && s.primaryBtnDisabled]}>
                  <Text style={s.primaryBtnText}>{sending ? 'Sending...' : 'Send OTP'}</Text>
                </TouchableOpacity>
              ) : (
                <View style={s.resendRow}>
                  <Text style={{ color: colors.textSecondary }}>{resendIn > 0 ? `Resend in ${resendIn}s` : 'You can resend now'}</Text>
                  <TouchableOpacity disabled={resendIn > 0} onPress={handleSendOtp}>
                    <Text style={{ color: resendIn > 0 ? colors.textDisabled : colors.primary, fontWeight: '800' }}>Resend OTP</Text>
                  </TouchableOpacity>
                </View>
              )}

              {/* OTP input + verify */}
              {otpSent && (
                <View style={{ marginTop: 16 }}>
                  <View style={s.otpHeaderRow}>
                    <Text style={s.fieldLabel}>Enter OTP</Text>
                    <TouchableOpacity
                      onPress={() => Linking.openURL('whatsapp://send?phone=917993980632')}
                      style={s.whatsappBtn}
                    >
                      <Ionicons name="logo-whatsapp" size={14} color="#25D366" />
                      <Text style={s.whatsappText}>Open WhatsApp for OTP</Text>
                    </TouchableOpacity>
                  </View>
                  <View style={s.otpInputRow}>
                    <Ionicons name="key-outline" size={18} color={colors.textDisabled} />
                    <TextInput value={otp} onChangeText={setOtp} placeholder="123456" placeholderTextColor={colors.textDisabled} style={s.otpInput} keyboardType="number-pad" returnKeyType="done" maxLength={6} />
                  </View>
                  <TouchableOpacity disabled={verifying} onPress={handleVerifyOtp} style={[s.primaryBtn, verifying && s.primaryBtnDisabled]}>
                    <Text style={s.primaryBtnText}>{verifying ? 'Verifying...' : 'Verify & Continue'}</Text>
                  </TouchableOpacity>
                </View>
              )}

              {!!error && (
                <View style={s.errorBox}>
                  <Text style={s.errorTitle}>Error</Text>
                  <Text style={s.errorText}>{error}</Text>
                </View>
              )}

              {/* Secondary CTAs */}
              <View style={{ marginTop: 6 }}>
                <TouchableOpacity onPress={() => { hideLoginSheet(); resetState(); }} style={s.guestBtn}>
                  <Text style={s.guestBtnText}>Continue as Guest</Text>
                </TouchableOpacity>
                <View style={s.legalRow}>
                  <TouchableOpacity onPress={() => { try { rootNav.navigate('PrivacyPolicy'); } catch {} }}>
                    <Text style={s.legalText}>Privacy Policy</Text>
                  </TouchableOpacity>
                  <Text style={{ marginHorizontal: 8, color: colors.textDisabled }}>•</Text>
                  <TouchableOpacity onPress={() => { try { rootNav.navigate('TermsAndConditions'); } catch {} }}>
                    <Text style={s.legalText}>Terms</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </ScrollView>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const s = StyleSheet.create({
  flex: { flex: 1 },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: colors.background,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 18,
    maxHeight: '78%',
  },
  handleRow: {
    alignItems: 'center',
    marginBottom: 10,
  },
  handle: {
    width: 44,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#D6D6D6',
  },
  headerBlock: {
    marginBottom: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: colors.textPrimary,
  },
  headerSubtitle: {
    marginTop: 4,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  perksRow: {
    flexDirection: 'row',
    marginTop: 6,
    marginBottom: 12,
  },
  perkItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 12,
  },
  perkText: {
    marginLeft: 6,
    color: colors.textPrimary,
    fontSize: 12,
    fontWeight: '600',
  },
  fieldLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    marginBottom: 6,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  phoneRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: Platform.OS === 'android' ? 8 : 12,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  countryCodeInput: {
    width: 68,
    fontSize: 16,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  phoneDivider: {
    width: 1,
    height: 22,
    backgroundColor: colors.border,
    marginHorizontal: 10,
  },
  phoneInput: {
    flex: 1,
    fontSize: 16,
    color: colors.textPrimary,
  },
  referralRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 14,
    paddingHorizontal: 12,
    borderWidth: 1,
  },
  referralInput: {
    flex: 1,
    fontSize: 14,
    color: colors.textPrimary,
    paddingVertical: Platform.OS === 'android' ? 10 : 14,
  },
  applyBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
    marginLeft: 8,
  },
  applyBtnText: {
    color: '#fff',
    fontWeight: '700',
  },
  primaryBtn: {
    marginTop: 14,
    backgroundColor: colors.primary,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center' as const,
    shadowColor: colors.primary,
    shadowOpacity: 0.2,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  primaryBtnDisabled: {
    backgroundColor: colors.primaryMuted,
  },
  primaryBtnText: {
    color: '#fff',
    fontWeight: '900',
    fontSize: 16,
  },
  resendRow: {
    marginTop: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  otpHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  whatsappBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0FDF4',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#DCFCE7',
  },
  whatsappText: {
    fontSize: 11,
    color: '#25D366',
    fontWeight: '700',
    marginLeft: 4,
  },
  otpInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: Platform.OS === 'android' ? 8 : 12,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  otpInput: {
    flex: 1,
    fontSize: 18,
    color: colors.textPrimary,
    marginLeft: 10,
    letterSpacing: 6,
  },
  errorBox: {
    marginTop: 12,
    backgroundColor: '#FFF0F3',
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#FFD6DF',
  },
  errorTitle: {
    color: colors.error,
    fontWeight: '900',
  },
  errorText: {
    color: colors.error,
    marginTop: 4,
  },
  guestBtn: {
    alignItems: 'center' as const,
    paddingVertical: 10,
  },
  guestBtnText: {
    color: colors.textSecondary,
    fontWeight: '800',
  },
  legalRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 4,
  },
  legalText: {
    color: colors.textSecondary,
    fontWeight: '600',
    textDecorationLine: 'underline' as const,
  },
});
