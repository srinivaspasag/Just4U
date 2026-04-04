import React, { useRef } from 'react';
import { View, Text, TouchableOpacity, TextInput, ActivityIndicator, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import BottomSheet, { BottomSheetScrollView } from '@gorhom/bottom-sheet';
import { Button } from '~/components/ui/Button';
import { Divider } from '~/components/ui/Divider';
import { Badge } from '~/components/ui/Badge';
import { colors, typography, spacing, borderRadius, shadows } from '~/theme';
import type { Address } from './hooks/useDashboardData';

interface Props {
  visible: boolean;
  onClose: () => void;
  addresses: Address[];
  selectedAddress: Address | null;
  onSelectAddress: (address: Address) => void;
  pincode: string;
  onPincodeChange: (text: string) => void;
  checkingPincode: boolean;
  pincodeAvailable: boolean | null;
  onCheckPincode: () => void;
}

export default function AddressSheet({
  visible, onClose, addresses, selectedAddress, onSelectAddress,
  pincode, onPincodeChange, checkingPincode, pincodeAvailable, onCheckPincode,
}: Props) {
  const navigation = useNavigation<any>();
  const sheetRef = useRef<BottomSheet>(null);

  if (!visible) return null;

  return (
    <BottomSheet ref={sheetRef} index={0} snapPoints={['70%']} enablePanDownToClose onClose={onClose}>
      <BottomSheetScrollView style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>Select Delivery Address</Text>
          <TouchableOpacity style={styles.addNewButton} onPress={() => { onClose(); navigation.navigate('AddressBook' as never); }}>
            <Ionicons name="add-circle" size={20} color={colors.primary} />
            <Text style={styles.addNewText}>Add New</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.pincodeChecker}>
          <Text style={styles.pincodeTitle}>Check Delivery Availability</Text>
          <View style={styles.pincodeRow}>
            <TextInput style={styles.pincodeInput} placeholder="Enter Pincode" value={pincode} onChangeText={onPincodeChange} keyboardType="number-pad" maxLength={6} placeholderTextColor={colors.textTertiary} />
            <Button
              title="Check"
              onPress={onCheckPincode}
              disabled={checkingPincode}
              loading={checkingPincode}
              size="md"
            />
          </View>
          {pincodeAvailable !== null && (
            <View style={[styles.availabilityResult, pincodeAvailable ? styles.availableResult : styles.unavailableResult]}>
              <Ionicons name={pincodeAvailable ? 'checkmark-circle' : 'close-circle'} size={18} color={pincodeAvailable ? colors.success : colors.error} />
              <Text style={[styles.availabilityText, { color: pincodeAvailable ? colors.success : colors.error }]}>
                {pincodeAvailable ? 'Delivery available to this location' : 'Currently not serviceable'}
              </Text>
            </View>
          )}
        </View>

        <Divider spacing={spacing.lg} />

        {addresses.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="location-outline" size={48} color={colors.textTertiary} />
            <Text style={styles.emptyText}>No addresses added yet</Text>
            <Button
              title="Add Your First Address"
              onPress={() => { onClose(); navigation.navigate('AddressBook' as never); }}
            />
          </View>
        ) : (
          <View style={styles.addressList}>
            {addresses.map((address) => (
              <TouchableOpacity
                key={address.id}
                style={[styles.addressCard, selectedAddress?.id === address.id && styles.selectedCard]}
                onPress={() => onSelectAddress(address)}
              >
                <View style={styles.cardHeader}>
                  <View style={styles.nameRow}>
                    <Text style={styles.name}>{address.full_name}</Text>
                    {address.is_default && <Badge label="Default" variant="success" size="sm" />}
                  </View>
                  {selectedAddress?.id === address.id && <Ionicons name="checkmark-circle" size={24} color={colors.primary} />}
                </View>
                <Text style={styles.phone}>{address.phone}</Text>
                <Text style={styles.addressText}>{address.address_line1}{address.address_line2 && `, ${address.address_line2}`}</Text>
                <Text style={styles.city}>{address.city}, {address.state} - {address.pincode}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </BottomSheetScrollView>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  content: { flex: 1, paddingHorizontal: spacing.lg },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.xl, paddingBottom: spacing.lg, borderBottomWidth: 1, borderBottomColor: colors.borderLight },
  title: { fontSize: typography.fontSize.xl, fontWeight: typography.fontWeight.bold, color: colors.textPrimary },
  addNewButton: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm - 2, backgroundColor: colors.primarySurface, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderRadius: borderRadius.md },
  addNewText: { fontSize: typography.fontSize.base, fontWeight: typography.fontWeight.semibold, color: colors.primary },
  pincodeChecker: { marginBottom: spacing.xl, padding: spacing.lg, backgroundColor: colors.surface, borderRadius: borderRadius.lg },
  pincodeTitle: { fontSize: typography.fontSize.base + 1, fontWeight: typography.fontWeight.semibold, color: colors.textPrimary, marginBottom: spacing.md },
  pincodeRow: { flexDirection: 'row', gap: spacing.sm },
  pincodeInput: { flex: 1, backgroundColor: colors.background, borderWidth: 1, borderColor: colors.border, borderRadius: borderRadius.md, paddingHorizontal: spacing.md, paddingVertical: spacing.md, fontSize: typography.fontSize.base + 1, color: colors.textPrimary },
  availabilityResult: { marginTop: spacing.md, flexDirection: 'row', alignItems: 'center', gap: spacing.sm, padding: spacing.md, borderRadius: borderRadius.md },
  availableResult: { backgroundColor: colors.successSurface },
  unavailableResult: { backgroundColor: colors.errorSurface },
  availabilityText: { fontSize: typography.fontSize.sm + 1, fontWeight: typography.fontWeight.semibold },
  emptyContainer: { alignItems: 'center', justifyContent: 'center', paddingVertical: 60 },
  emptyText: { fontSize: typography.fontSize.md, color: colors.textTertiary, marginTop: spacing.lg, marginBottom: spacing.xxl },
  addressList: { gap: spacing.md, paddingBottom: spacing.xl },
  addressCard: { backgroundColor: colors.background, borderRadius: borderRadius.lg, padding: spacing.lg, borderWidth: 2, borderColor: colors.borderLight },
  selectedCard: { borderColor: colors.primary, backgroundColor: colors.primarySurface },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: spacing.sm },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flex: 1 },
  name: { fontSize: typography.fontSize.md, fontWeight: typography.fontWeight.bold, color: colors.textPrimary },
  phone: { fontSize: typography.fontSize.base, color: colors.textSecondary, marginBottom: spacing.xs },
  addressText: { fontSize: typography.fontSize.base, color: colors.textPrimary, marginBottom: spacing.xs },
  city: { fontSize: typography.fontSize.base, color: colors.textSecondary },
});
