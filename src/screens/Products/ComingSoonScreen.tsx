import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import { colors } from '~/theme';
import { Ionicons } from '@expo/vector-icons';
import Toast from 'react-native-toast-message';
import { supabase } from '~/utils/supabase';
import { isValidUUID } from './constants';

interface Props {
  categoryName: string;
  categoryId: string;
  userId?: string;
}

export default function ComingSoonScreen({ categoryName, categoryId, userId }: Props) {
  const [hasResponded, setHasResponded] = useState(false);
  const [isInterested, setIsInterested] = useState<boolean | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    checkExistingResponse();
  }, [categoryId, userId]);

  const checkExistingResponse = async () => {
    if (!userId || !categoryId || !isValidUUID(categoryId)) return;
    try {
      const { data, error } = await supabase
        .from('category_interest_poll')
        .select('is_interested')
        .eq('user_id', userId)
        .eq('category_id', categoryId)
        .maybeSingle();
      if (!error && data) {
        setHasResponded(true);
        setIsInterested(data.is_interested);
      }
    } catch (error) {
      console.error('Error checking existing response:', error);
    }
  };

  const handleInterestResponse = async (interested: boolean) => {
    if (!userId) {
      Toast.show({ type: 'comingSoonInterest', text1: 'Please log in', text2: 'You need to be logged in to submit your interest', position: 'top' });
      return;
    }
    setSubmitting(true);
    try {
      if (categoryId && isValidUUID(categoryId)) {
        await supabase.from('category_interest_poll').upsert({
          user_id: userId, category_id: categoryId, category_name: categoryName,
          is_interested: interested, created_at: new Date().toISOString(), updated_at: new Date().toISOString(),
        }, { onConflict: 'user_id,category_id' });
      }
      setHasResponded(true);
      setIsInterested(interested);
      Toast.show({
        type: 'comingSoonInterest', text1: 'Thank you!',
        text2: interested ? "We'll notify you when products are available" : "Your feedback helps us improve",
        position: 'top',
      });
    } catch {
      setHasResponded(true);
      setIsInterested(interested);
      Toast.show({ type: 'comingSoonInterest', text1: 'Thank you!', text2: 'Your feedback has been received', position: 'top' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <View style={styles.iconContainer}>
          <Ionicons name="hourglass-outline" size={80} color={colors.primary} />
        </View>
        <Text style={styles.title}>Coming Soon!</Text>
        <Text style={styles.description}>
          We're working hard to bring you amazing {categoryName.toLowerCase()} products.
        </Text>

        {!hasResponded ? (
          <View style={styles.pollContainer}>
            <Text style={styles.pollQuestion}>Would you be interested in {categoryName.toLowerCase()} products?</Text>
            <View style={styles.pollButtons}>
              <TouchableOpacity style={[styles.pollButton, styles.interested]} onPress={() => handleInterestResponse(true)} disabled={submitting}>
                {submitting ? <ActivityIndicator size="small" color="#fff" /> : (
                  <><Ionicons name="heart" size={24} color="#fff" /><Text style={styles.pollButtonText}>Yes, I'm Interested!</Text></>
                )}
              </TouchableOpacity>
              <TouchableOpacity style={[styles.pollButton, styles.notInterested]} onPress={() => handleInterestResponse(false)} disabled={submitting}>
                {submitting ? <ActivityIndicator size="small" color="#666" /> : (
                  <><Ionicons name="close-circle-outline" size={24} color="#666" /><Text style={[styles.pollButtonText, { color: '#666' }]}>Not Interested</Text></>
                )}
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <View style={styles.responseContainer}>
            <View style={styles.responseCard}>
              <Ionicons name={isInterested ? 'checkmark-circle' : 'information-circle'} size={48} color={isInterested ? colors.success : colors.warning} />
              <Text style={styles.responseTitle}>{isInterested ? 'Thank You!' : 'Thanks for Your Feedback'}</Text>
              <Text style={styles.responseMessage}>
                {isInterested ? "We'll notify you as soon as products are available in this category." : "Your feedback helps us understand what you're looking for."}
              </Text>
              <TouchableOpacity style={styles.changeButton} onPress={() => setHasResponded(false)}>
                <Text style={styles.changeText}>Change Response</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        <View style={styles.footer}>
          <Text style={styles.footerText}>In the meantime, explore other categories</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.surface, justifyContent: 'center', alignItems: 'center', padding: 24 },
  content: { alignItems: 'center', maxWidth: 400 },
  iconContainer: { width: 140, height: 140, borderRadius: 70, backgroundColor: '#FFF0F3', justifyContent: 'center', alignItems: 'center', marginBottom: 24, shadowColor: colors.primary, shadowOpacity: 0.2, shadowRadius: 20, shadowOffset: { width: 0, height: 8 }, elevation: 8 },
  title: { fontSize: 32, fontWeight: '800', color: colors.textPrimary, marginBottom: 12, letterSpacing: -0.5 },
  description: { fontSize: 16, color: '#666', textAlign: 'center', lineHeight: 24, marginBottom: 32, paddingHorizontal: 16 },
  pollContainer: { width: '100%', backgroundColor: '#fff', borderRadius: 20, padding: 24, shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 16, shadowOffset: { width: 0, height: 4 }, elevation: 4, marginBottom: 24 },
  pollQuestion: { fontSize: 18, fontWeight: '700', color: colors.textPrimary, textAlign: 'center', marginBottom: 20, lineHeight: 26 },
  pollButtons: { gap: 12 },
  pollButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 16, paddingHorizontal: 24, borderRadius: 16, gap: 10 },
  pollButtonText: { fontSize: 16, fontWeight: '700', color: '#fff' },
  interested: { backgroundColor: colors.primary, shadowColor: colors.primary, shadowOpacity: 0.3, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 4 },
  notInterested: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  responseContainer: { width: '100%', marginBottom: 24 },
  responseCard: { backgroundColor: '#fff', borderRadius: 20, padding: 24, alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 16, shadowOffset: { width: 0, height: 4 }, elevation: 4 },
  responseTitle: { fontSize: 22, fontWeight: '800', color: colors.textPrimary, marginTop: 12, marginBottom: 8 },
  responseMessage: { fontSize: 15, color: '#666', textAlign: 'center', lineHeight: 22, marginBottom: 16 },
  changeButton: { paddingVertical: 8, paddingHorizontal: 16 },
  changeText: { fontSize: 14, color: colors.primary, fontWeight: '600' },
  footer: { paddingTop: 8 },
  footerText: { fontSize: 14, color: '#999', textAlign: 'center' },
});
