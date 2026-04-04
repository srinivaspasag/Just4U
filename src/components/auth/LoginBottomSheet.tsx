import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View, Text, Modal, TouchableOpacity, TextInput,
  KeyboardAvoidingView, Keyboard, ScrollView, ActivityIndicator,
  Platform, StyleSheet, useWindowDimensions, Animated,
} from 'react-native';
import { Ionicons, Feather } from '@expo/vector-icons';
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

const BRAND = '#2D033B';
const BRAND_LIGHT = '#F3ECFA';
const ACCENT = '#D4AF37';
const SURFACE = '#FFFFFF';
const BORDER = '#E5E5E5';
const BORDER_FOCUS = '#442061';
const TEXT_PRIMARY = '#1A1A1B';
const TEXT_SECONDARY = '#777';
const TEXT_MUTED = '#AAA';
const ERROR_RED = '#E53935';
const SUCCESS_GREEN = '#25D366';

const OTP_BOX_COUNT = 6;

export default function LoginBottomSheet({ hasSession, onNewUserOtpVerified }: Props) {
  const rootNav = useNavigation<any>();
  const { isLoginSheetVisible, hideLoginSheet } = useLoginSheet();
  const { refreshUserData } = useUser();
  const { width: screenWidth } = useWindowDimensions();
  const isDesktop = screenWidth > 768;

  const [countryCode, setCountryCode] = useState('+91');
  const [phone, setPhone] = useState('');
  const [otpDigits, setOtpDigits] = useState<string[]>(Array(OTP_BOX_COUNT).fill(''));
  const [generatedOtp, setGeneratedOtp] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [otpSent, setOtpSent] = useState(false);
  const [resendIn, setResendIn] = useState(0);
  const [phoneFocused, setPhoneFocused] = useState(false);

  const [referralCodeInput, setReferralCodeInput] = useState('');
  const [referralCodeState, setReferralCodeState] = useState<'idle' | 'checking' | 'valid' | 'invalid'>('idle');
  const [referralCodeMessage, setReferralCodeMessage] = useState('');
  const [appliedReferralCoupon, setAppliedReferralCoupon] = useState<AppliedReferral | null>(null);

  const otpRefs = useRef<(TextInput | null)[]>([]);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (isLoginSheetVisible) {
      Animated.timing(fadeAnim, { toValue: 1, duration: 300, useNativeDriver: true }).start();
    }
  }, [isLoginSheetVisible, fadeAnim]);

  useEffect(() => {
    if (resendIn <= 0) return;
    const timer = setInterval(() => setResendIn(v => (v > 0 ? v - 1 : 0)), 1000);
    return () => clearInterval(timer);
  }, [resendIn]);

  const resetState = useCallback(() => {
    setCountryCode('+91');
    setPhone('');
    setOtpDigits(Array(OTP_BOX_COUNT).fill(''));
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

  const otp = otpDigits.join('');

  const handleOtpChange = (text: string, index: number) => {
    if (text.length > 1) {
      const chars = text.replace(/\D/g, '').split('').slice(0, OTP_BOX_COUNT);
      const newDigits = [...otpDigits];
      chars.forEach((ch, i) => { if (index + i < OTP_BOX_COUNT) newDigits[index + i] = ch; });
      setOtpDigits(newDigits);
      const nextIdx = Math.min(index + chars.length, OTP_BOX_COUNT - 1);
      otpRefs.current[nextIdx]?.focus();
      return;
    }
    const cleaned = text.replace(/\D/g, '');
    const newDigits = [...otpDigits];
    newDigits[index] = cleaned;
    setOtpDigits(newDigits);
    if (cleaned && index < OTP_BOX_COUNT - 1) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyPress = (e: any, index: number) => {
    if (e.nativeEvent.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
      const newDigits = [...otpDigits];
      newDigits[index - 1] = '';
      setOtpDigits(newDigits);
    }
  };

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
          setReferralCodeMessage('Coupon applied! ₹100 off on your first order.');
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
      setReferralCodeMessage('Referral applied! ₹100 off on your first order.');
      setAppliedReferralCoupon({ code: trimmed, referralCodeId: validation.referralCodeId, type: 'referral' });
    } catch (err) {
      console.error('Referral code apply error:', err);
      setReferralCodeState('invalid');
      setReferralCodeMessage('Unable to verify. Please try again.');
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
      if (!otp || otp.length < 6) {
        setError('Enter the 6-digit OTP');
        return;
      }
      setVerifying(true);

      if (otp !== generatedOtp) {
        setError('Invalid OTP. Please try again.');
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

  const cardMaxWidth = isDesktop ? 440 : screenWidth;

  return (
    <Modal visible transparent animationType="fade" onRequestClose={() => { hideLoginSheet(); resetState(); }}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={st.flex}>
        {/* Dark overlay backdrop */}
        <TouchableOpacity
          style={st.backdrop}
          activeOpacity={1}
          onPress={() => { hideLoginSheet(); resetState(); }}
        >
          <Animated.View style={[
            st.cardOuter,
            { maxWidth: cardMaxWidth, opacity: fadeAnim, transform: [{ translateY: fadeAnim.interpolate({ inputRange: [0, 1], outputRange: [40, 0] }) }] },
          ]}>
            <TouchableOpacity activeOpacity={1}>
              <ScrollView
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
                contentContainerStyle={st.cardContent}
              >
                {/* ── Close button ── */}
                <TouchableOpacity
                  style={st.closeBtn}
                  onPress={() => { hideLoginSheet(); resetState(); }}
                  hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
                >
                  <Feather name="x" size={20} color={TEXT_SECONDARY} />
                </TouchableOpacity>

                {/* ── Logo & header ── */}
                <View style={st.logoSection}>
                  <Text style={st.logoText}>JUST4U</Text>
                  <Text style={st.subtitle}>Login or Signup</Text>
                </View>

                {/* ── Perks row ── */}
                <View style={st.perksRow}>
                  {[
                    { icon: 'shield' as const, label: 'Secure OTP', color: SUCCESS_GREEN },
                    { icon: 'heart' as const, label: 'Save Wishlist', color: BRAND },
                    { icon: 'tag' as const, label: 'Exclusive Offers', color: ACCENT },
                  ].map((p) => (
                    <View key={p.label} style={st.perkItem}>
                      <Feather name={p.icon} size={13} color={p.color} />
                      <Text style={st.perkText}>{p.label}</Text>
                    </View>
                  ))}
                </View>

                {/* ── Phone input ── */}
                <Text style={st.label}>Mobile Number</Text>
                <View style={[st.phoneRow, phoneFocused && st.inputFocused]}>
                  <Text style={st.countryCode}>{countryCode}</Text>
                  <View style={st.phoneDivider} />
                  <TextInput
                    value={phone}
                    onChangeText={(t) => { setPhone(t); setError(null); }}
                    placeholder="Enter mobile number"
                    placeholderTextColor={TEXT_MUTED}
                    style={st.phoneInput}
                    keyboardType="phone-pad"
                    returnKeyType="done"
                    maxLength={15}
                    onFocus={() => setPhoneFocused(true)}
                    onBlur={() => setPhoneFocused(false)}
                  />
                </View>

                {/* ── Referral code (collapsible look) ── */}
                <View style={st.referralSection}>
                  <Text style={[st.label, { marginBottom: 6 }]}>Referral / Coupon Code (optional)</Text>
                  <View style={[st.referralRow, {
                    borderColor: referralCodeState === 'valid' ? SUCCESS_GREEN : referralCodeState === 'invalid' ? ERROR_RED : BORDER,
                  }]}>
                    <TextInput
                      value={referralCodeInput}
                      onChangeText={(text) => {
                        setReferralCodeInput(text.toUpperCase());
                        if (referralCodeState !== 'idle') { setReferralCodeState('idle'); setReferralCodeMessage(''); setAppliedReferralCoupon(null); }
                      }}
                      placeholder="ENTER CODE"
                      placeholderTextColor={TEXT_MUTED}
                      style={st.referralInput}
                      autoCapitalize="characters"
                    />
                    <TouchableOpacity
                      style={[st.applyBtn, referralCodeState === 'valid' && { backgroundColor: SUCCESS_GREEN }]}
                      onPress={handleApplyReferralCode}
                      disabled={referralCodeState === 'checking'}
                    >
                      {referralCodeState === 'checking' ? (
                        <ActivityIndicator color="#fff" size="small" />
                      ) : (
                        <Text style={st.applyBtnText}>{referralCodeState === 'valid' ? '✓ Applied' : 'Apply'}</Text>
                      )}
                    </TouchableOpacity>
                  </View>
                  {!!referralCodeMessage && (
                    <Text style={[st.inlineMsg, { color: referralCodeState === 'valid' ? SUCCESS_GREEN : ERROR_RED }]}>
                      {referralCodeMessage}
                    </Text>
                  )}
                </View>

                {/* ── Send OTP button ── */}
                {!otpSent ? (
                  <TouchableOpacity
                    disabled={sending}
                    onPress={handleSendOtp}
                    style={[st.primaryBtn, sending && st.primaryBtnDisabled]}
                    activeOpacity={0.85}
                  >
                    {sending ? (
                      <ActivityIndicator color="#fff" size="small" />
                    ) : (
                      <Text style={st.primaryBtnText}>Send OTP via WhatsApp</Text>
                    )}
                  </TouchableOpacity>
                ) : (
                  <>
                    {/* ── OTP section ── */}
                    <View style={st.otpSection}>
                      <View style={st.otpHeader}>
                        <Text style={st.label}>Enter 6-digit OTP</Text>
                        <TouchableOpacity
                          onPress={() => Linking.openURL('whatsapp://send?phone=917993980632')}
                          style={st.whatsappChip}
                        >
                          <Ionicons name="logo-whatsapp" size={14} color={SUCCESS_GREEN} />
                          <Text style={st.whatsappChipText}>Open WhatsApp</Text>
                        </TouchableOpacity>
                      </View>

                      {/* ── 6 individual OTP boxes ── */}
                      <View style={st.otpBoxRow}>
                        {otpDigits.map((digit, idx) => (
                          <TextInput
                            key={idx}
                            ref={(r) => { otpRefs.current[idx] = r; }}
                            value={digit}
                            onChangeText={(t) => handleOtpChange(t, idx)}
                            onKeyPress={(e) => handleOtpKeyPress(e, idx)}
                            style={[
                              st.otpBox,
                              digit ? st.otpBoxFilled : {},
                            ]}
                            keyboardType="number-pad"
                            maxLength={2}
                            selectTextOnFocus
                            textContentType="oneTimeCode"
                          />
                        ))}
                      </View>

                      {/* ── Resend row ── */}
                      <View style={st.resendRow}>
                        <Text style={st.resendLabel}>
                          {resendIn > 0 ? `Resend in ${resendIn}s` : "Didn't receive?"}
                        </Text>
                        <TouchableOpacity disabled={resendIn > 0} onPress={handleSendOtp}>
                          <Text style={[st.resendLink, resendIn > 0 && { color: TEXT_MUTED }]}>
                            Resend OTP
                          </Text>
                        </TouchableOpacity>
                      </View>
                    </View>

                    {/* ── Verify button ── */}
                    <TouchableOpacity
                      disabled={verifying || otp.length < 6}
                      onPress={handleVerifyOtp}
                      style={[st.primaryBtn, (verifying || otp.length < 6) && st.primaryBtnDisabled]}
                      activeOpacity={0.85}
                    >
                      {verifying ? (
                        <ActivityIndicator color="#fff" size="small" />
                      ) : (
                        <Text style={st.primaryBtnText}>Verify & Continue</Text>
                      )}
                    </TouchableOpacity>
                  </>
                )}

                {/* ── Error message (inline) ── */}
                {!!error && (
                  <View style={st.errorRow}>
                    <Feather name="alert-circle" size={14} color={ERROR_RED} />
                    <Text style={st.errorText}>{error}</Text>
                  </View>
                )}

                {/* ── Divider ── */}
                <View style={st.dividerRow}>
                  <View style={st.dividerLine} />
                  <Text style={st.dividerText}>or</Text>
                  <View style={st.dividerLine} />
                </View>

                {/* ── Continue as Guest ── */}
                <TouchableOpacity
                  onPress={() => { hideLoginSheet(); resetState(); }}
                  style={st.guestBtn}
                  activeOpacity={0.7}
                >
                  <Text style={st.guestBtnText}>Continue as Guest</Text>
                </TouchableOpacity>

                {/* ── Legal ── */}
                <View style={st.legalRow}>
                  <Text style={st.legalMuted}>By continuing, you agree to our </Text>
                  <TouchableOpacity onPress={() => { try { rootNav.navigate('TermsAndConditions'); } catch {} }}>
                    <Text style={st.legalLink}>Terms</Text>
                  </TouchableOpacity>
                  <Text style={st.legalMuted}> & </Text>
                  <TouchableOpacity onPress={() => { try { rootNav.navigate('PrivacyPolicy'); } catch {} }}>
                    <Text style={st.legalLink}>Privacy Policy</Text>
                  </TouchableOpacity>
                </View>
              </ScrollView>
            </TouchableOpacity>
          </Animated.View>
        </TouchableOpacity>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const st = StyleSheet.create({
  flex: { flex: 1 },

  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
  },

  cardOuter: {
    width: '100%',
    backgroundColor: SURFACE,
    borderRadius: 20,
    ...(Platform.OS === 'web'
      ? { boxShadow: '0 20px 60px rgba(0, 0, 0, 0.25)' } as any
      : {
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 16 },
          shadowOpacity: 0.2,
          shadowRadius: 30,
          elevation: 12,
        }),
  },

  cardContent: {
    paddingHorizontal: 28,
    paddingTop: 32,
    paddingBottom: 28,
  },

  closeBtn: {
    position: 'absolute',
    top: 16,
    right: 16,
    zIndex: 10,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F5F5F5',
    alignItems: 'center',
    justifyContent: 'center',
  },

  logoSection: {
    alignItems: 'center',
    marginBottom: 24,
  },
  logoText: {
    fontSize: 28,
    fontWeight: '700',
    letterSpacing: 5,
    color: BRAND,
    fontFamily: Platform.OS === 'web' ? "'Tenor Sans', sans-serif" : undefined,
  },
  subtitle: {
    marginTop: 8,
    fontSize: 16,
    fontWeight: '500',
    color: TEXT_SECONDARY,
    fontFamily: Platform.OS === 'web' ? "'Inter', sans-serif" : undefined,
  },

  perksRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 16,
    marginBottom: 24,
    flexWrap: 'wrap',
  },
  perkItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  perkText: {
    fontSize: 11,
    color: TEXT_SECONDARY,
    fontWeight: '500',
  },

  label: {
    fontSize: 13,
    fontWeight: '600',
    color: TEXT_PRIMARY,
    marginBottom: 8,
    letterSpacing: 0.2,
  },

  phoneRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FAFAFA',
    borderRadius: 12,
    paddingHorizontal: 14,
    height: 52,
    borderWidth: 1.5,
    borderColor: BORDER,
  },
  inputFocused: {
    borderColor: BORDER_FOCUS,
    backgroundColor: SURFACE,
  },
  countryCode: {
    fontSize: 16,
    fontWeight: '700',
    color: TEXT_PRIMARY,
    width: 40,
  },
  phoneDivider: {
    width: 1,
    height: 24,
    backgroundColor: BORDER,
    marginHorizontal: 10,
  },
  phoneInput: {
    flex: 1,
    fontSize: 16,
    color: TEXT_PRIMARY,
    fontWeight: '500',
    ...(Platform.OS === 'web' ? { outlineStyle: 'none' } as any : {}),
  },

  referralSection: {
    marginTop: 16,
  },
  referralRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FAFAFA',
    borderRadius: 12,
    paddingLeft: 14,
    paddingRight: 4,
    height: 48,
    borderWidth: 1.5,
  },
  referralInput: {
    flex: 1,
    fontSize: 14,
    color: TEXT_PRIMARY,
    fontWeight: '500',
    letterSpacing: 1,
    ...(Platform.OS === 'web' ? { outlineStyle: 'none' } as any : {}),
  },
  applyBtn: {
    backgroundColor: BRAND,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  applyBtnText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 13,
  },
  inlineMsg: {
    marginTop: 6,
    fontSize: 12,
    fontWeight: '500',
  },

  primaryBtn: {
    marginTop: 20,
    backgroundColor: BRAND,
    borderRadius: 12,
    height: 52,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    ...(Platform.OS === 'web'
      ? { cursor: 'pointer', transition: 'transform 0.15s, box-shadow 0.15s' } as any
      : {
          shadowColor: BRAND,
          shadowOpacity: 0.25,
          shadowRadius: 12,
          shadowOffset: { width: 0, height: 4 },
          elevation: 4,
        }),
  },
  primaryBtnDisabled: {
    backgroundColor: '#9E8DB0',
  },
  primaryBtnText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 16,
    letterSpacing: 0.3,
  },

  otpSection: {
    marginTop: 20,
  },
  otpHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  whatsappChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    backgroundColor: '#F0FDF4',
    borderWidth: 1,
    borderColor: '#D1FAE5',
  },
  whatsappChipText: {
    fontSize: 11,
    color: SUCCESS_GREEN,
    fontWeight: '600',
  },

  otpBoxRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  otpBox: {
    flex: 1,
    height: 52,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: BORDER,
    backgroundColor: '#FAFAFA',
    textAlign: 'center' as const,
    fontSize: 20,
    fontWeight: '700',
    color: TEXT_PRIMARY,
    ...(Platform.OS === 'web' ? { outlineStyle: 'none' } as any : {}),
  },
  otpBoxFilled: {
    borderColor: BORDER_FOCUS,
    backgroundColor: BRAND_LIGHT,
  },

  resendRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
  },
  resendLabel: {
    fontSize: 13,
    color: TEXT_SECONDARY,
  },
  resendLink: {
    fontSize: 13,
    fontWeight: '700',
    color: BRAND,
  },

  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 12,
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: '#FFF5F5',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#FEE2E2',
  },
  errorText: {
    fontSize: 13,
    color: ERROR_RED,
    fontWeight: '500',
    flex: 1,
  },

  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 16,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: BORDER,
  },
  dividerText: {
    marginHorizontal: 14,
    fontSize: 13,
    color: TEXT_MUTED,
    fontWeight: '500',
  },

  guestBtn: {
    alignItems: 'center' as const,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: BORDER,
    backgroundColor: SURFACE,
  },
  guestBtnText: {
    color: TEXT_PRIMARY,
    fontWeight: '600',
    fontSize: 15,
  },

  legalRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    flexWrap: 'wrap',
    marginTop: 16,
  },
  legalMuted: {
    fontSize: 11,
    color: TEXT_MUTED,
  },
  legalLink: {
    fontSize: 11,
    color: TEXT_SECONDARY,
    textDecorationLine: 'underline' as const,
    fontWeight: '500',
  },
});
