/**
 * FilterSidebar — Meesho-style sticky sidebar for product listing pages.
 *
 * Desktop only (hidden on mobile — filters use bottom sheet on mobile).
 * Contains: Sort By dropdown, collapsible Category / Gender / Color / Price Range accordions.
 */

import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography, spacing } from '~/theme';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface FilterState {
  sortBy: string;
  categories: string[];
  gender: string[];
  priceRanges: string[];
  selectedColors: string[];
  inStock: boolean;
}

interface Props {
  categories: Array<{ id: string; name: string }>;
  sizes: Array<{ id: string; name: string }>;
  filterState: FilterState;
  onFilterChange: (state: FilterState) => void;
  onApply: () => void;
  onClearAll: () => void;
  resultCount?: number;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const SORT_OPTIONS = [
  { label: 'Relevance',            value: 'relevance' },
  { label: 'New Arrivals',         value: 'new' },
  { label: 'Price: Low to High',   value: 'price_asc' },
  { label: 'Price: High to Low',   value: 'price_desc' },
  { label: 'Customer Rating',      value: 'rating' },
  { label: 'Discount',             value: 'discount' },
];

const GENDER_OPTIONS = ['Women', 'Men', 'Kids', 'Unisex'];

const COLOR_SWATCHES = [
  { name: 'Black',   hex: '#000000' },
  { name: 'White',   hex: '#FFFFFF' },
  { name: 'Red',     hex: '#E53935' },
  { name: 'Blue',    hex: '#1E88E5' },
  { name: 'Green',   hex: '#43A047' },
  { name: 'Yellow',  hex: '#FDD835' },
  { name: 'Pink',    hex: '#EC407A' },
  { name: 'Purple',  hex: '#7B1FA2' },
  { name: 'Orange',  hex: '#FB8C00' },
  { name: 'Brown',   hex: '#6D4C41' },
  { name: 'Grey',    hex: '#9E9E9E' },
  { name: 'Gold',    hex: '#D4AF37' },
  { name: 'Maroon',  hex: '#880E4F' },
  { name: 'Beige',   hex: '#E8D5B7' },
  { name: 'Navy',    hex: '#1A237E' },
];

const PRICE_RANGES = [
  { label: 'Under ₹500',          value: '0-500' },
  { label: '₹500 – ₹1,000',      value: '500-1000' },
  { label: '₹1,000 – ₹2,000',    value: '1000-2000' },
  { label: '₹2,000 – ₹5,000',    value: '2000-5000' },
  { label: 'Above ₹5,000',        value: '5000+' },
];

// ─── Accordion section ───────────────────────────────────────────────────────

function AccordionSection({
  title,
  defaultOpen = false,
  children,
  count,
}: {
  title: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
  count?: number;
}) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <View style={styles.section}>
      <TouchableOpacity
        style={styles.sectionHeader}
        onPress={() => setOpen(v => !v)}
        activeOpacity={0.7}
      >
        <View style={styles.sectionTitleRow}>
          <Text style={styles.sectionTitle}>{title}</Text>
          {count != null && count > 0 && (
            <View style={styles.countBadge}>
              <Text style={styles.countBadgeText}>{count}</Text>
            </View>
          )}
        </View>
        <Ionicons name={open ? 'remove' : 'add'} size={16} color={colors.textSecondary} />
      </TouchableOpacity>
      {open && <View style={styles.sectionBody}>{children}</View>}
    </View>
  );
}

// ─── Checkbox ─────────────────────────────────────────────────────────────────

function Checkbox({
  checked,
  label,
  onToggle,
}: {
  checked: boolean;
  label: string;
  onToggle: () => void;
}) {
  return (
    <TouchableOpacity style={styles.checkRow} onPress={onToggle} activeOpacity={0.7}>
      <View style={[styles.checkBox, checked && styles.checkBoxActive]}>
        {checked && <Ionicons name="checkmark" size={12} color="#FFF" />}
      </View>
      <Text style={styles.checkLabel}>{label}</Text>
    </TouchableOpacity>
  );
}

// ─── Main component ──────────────────────────────────────────────────────────

export default function FilterSidebar({
  categories,
  sizes: _sizes,
  filterState,
  onFilterChange,
  onApply,
  onClearAll,
  resultCount,
}: Props) {
  const [categorySearch, setCategorySearch] = useState('');
  const [showSortDropdown, setShowSortDropdown] = useState(false);

  const update = useCallback(
    (patch: Partial<FilterState>) => {
      onFilterChange({ ...filterState, ...patch });
    },
    [filterState, onFilterChange],
  );

  const toggleArrayItem = useCallback(
    (key: keyof Pick<FilterState, 'categories' | 'gender' | 'priceRanges' | 'selectedColors'>, item: string) => {
      const arr = filterState[key] as string[];
      update({ [key]: arr.includes(item) ? arr.filter(v => v !== item) : [...arr, item] });
    },
    [filterState, update],
  );

  const filteredCategories = categories.filter(c =>
    c.name.toLowerCase().includes(categorySearch.toLowerCase()),
  );

  const activeFilterCount =
    filterState.categories.length +
    filterState.gender.length +
    filterState.priceRanges.length +
    filterState.selectedColors.length +
    (filterState.inStock ? 1 : 0);

  const currentSortLabel = SORT_OPTIONS.find(o => o.value === filterState.sortBy)?.label ?? 'Relevance';

  return (
    <View style={styles.root}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        style={styles.scroll}
        {...(Platform.OS === 'web' ? ({ stickyHeaderIndices: [0] } as any) : {})}
      >
        {/* ── Header ── */}
        <View style={styles.header}>
          <View style={styles.headerRow}>
            <Text style={styles.filtersLabel}>FILTERS</Text>
            {activeFilterCount > 0 && (
              <TouchableOpacity onPress={onClearAll}>
                <Text style={styles.clearAll}>Clear All</Text>
              </TouchableOpacity>
            )}
          </View>
          {resultCount != null && (
            <Text style={styles.resultCount}>{resultCount.toLocaleString()} products</Text>
          )}
        </View>

        {/* ── Sort By ── */}
        <View style={styles.sortSection}>
          <Text style={styles.sortLabel}>SORT BY</Text>
          <TouchableOpacity
            style={styles.sortDropdown}
            onPress={() => setShowSortDropdown(v => !v)}
            activeOpacity={0.7}
          >
            <Text style={styles.sortValue}>{currentSortLabel}</Text>
            <Ionicons
              name={showSortDropdown ? 'chevron-up' : 'chevron-down'}
              size={14}
              color={colors.textSecondary}
            />
          </TouchableOpacity>
          {showSortDropdown && (
            <View style={styles.sortOptionsList}>
              {SORT_OPTIONS.map(opt => (
                <TouchableOpacity
                  key={opt.value}
                  style={[styles.sortOption, filterState.sortBy === opt.value && styles.sortOptionActive]}
                  onPress={() => {
                    update({ sortBy: opt.value });
                    setShowSortDropdown(false);
                  }}
                >
                  <Text
                    style={[styles.sortOptionText, filterState.sortBy === opt.value && styles.sortOptionTextActive]}
                  >
                    {opt.label}
                  </Text>
                  {filterState.sortBy === opt.value && (
                    <Ionicons name="checkmark" size={14} color={colors.primary} />
                  )}
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>

        {/* ── Category ── */}
        <AccordionSection title="CATEGORY" defaultOpen count={filterState.categories.length}>
          <View style={styles.searchInputWrap}>
            <Ionicons name="search-outline" size={14} color={colors.textTertiary} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search category..."
              placeholderTextColor={colors.textTertiary}
              value={categorySearch}
              onChangeText={setCategorySearch}
            />
          </View>
          {filteredCategories.slice(0, 12).map(cat => (
            <Checkbox
              key={cat.id}
              label={cat.name}
              checked={filterState.categories.includes(cat.id)}
              onToggle={() => toggleArrayItem('categories', cat.id)}
            />
          ))}
          {filteredCategories.length === 0 && (
            <Text style={styles.noResults}>No categories found</Text>
          )}
        </AccordionSection>

        {/* ── Gender ── */}
        <AccordionSection title="GENDER" defaultOpen count={filterState.gender.length}>
          {GENDER_OPTIONS.map(g => (
            <Checkbox
              key={g}
              label={g}
              checked={filterState.gender.includes(g)}
              onToggle={() => toggleArrayItem('gender', g)}
            />
          ))}
        </AccordionSection>

        {/* ── Color ── */}
        <AccordionSection title="COLOR" count={filterState.selectedColors.length}>
          <View style={styles.colorGrid}>
            {COLOR_SWATCHES.map(c => {
              const active = filterState.selectedColors.includes(c.name);
              return (
                <TouchableOpacity
                  key={c.name}
                  style={styles.colorItem}
                  onPress={() => toggleArrayItem('selectedColors', c.name)}
                  activeOpacity={0.7}
                >
                  <View
                    style={[
                      styles.colorSwatch,
                      { backgroundColor: c.hex },
                      c.hex === '#FFFFFF' && styles.colorSwatchWhite,
                      active && styles.colorSwatchActive,
                    ]}
                  >
                    {active && (
                      <Ionicons
                        name="checkmark"
                        size={12}
                        color={c.hex === '#FFFFFF' || c.hex === '#FDD835' || c.hex === '#E8D5B7' ? '#000' : '#FFF'}
                      />
                    )}
                  </View>
                  <Text style={[styles.colorName, active && styles.colorNameActive]}>{c.name}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </AccordionSection>

        {/* ── Price Range ── */}
        <AccordionSection title="PRICE RANGE" count={filterState.priceRanges.length}>
          {PRICE_RANGES.map(pr => (
            <Checkbox
              key={pr.value}
              label={pr.label}
              checked={filterState.priceRanges.includes(pr.value)}
              onToggle={() => toggleArrayItem('priceRanges', pr.value)}
            />
          ))}
        </AccordionSection>

        {/* ── In Stock ── */}
        <View style={styles.section}>
          <Checkbox
            label="In Stock Only"
            checked={filterState.inStock}
            onToggle={() => update({ inStock: !filterState.inStock })}
          />
        </View>

        {/* ── Apply Button ── */}
        <TouchableOpacity style={styles.applyBtn} onPress={onApply} activeOpacity={0.8}>
          <Text style={styles.applyBtnText}>Apply Filters</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────────

const SIDEBAR_W = 250;

const styles = StyleSheet.create({
  root: {
    width: SIDEBAR_W,
    borderRightWidth: 1,
    borderRightColor: '#EEE',
    backgroundColor: '#FFFFFF',
    ...(Platform.OS === 'web'
      ? ({ position: 'sticky', top: 0, height: '100vh', overflowY: 'auto' } as any)
      : { flex: 1 }),
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 40,
  },

  /* ── Header ── */
  header: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#EEE',
    backgroundColor: '#FFFFFF',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  filtersLabel: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1.5,
    color: colors.textPrimary,
    fontFamily: typography.fontFamily.default,
    textTransform: 'uppercase',
  },
  clearAll: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.primary,
    fontFamily: typography.fontFamily.default,
  },
  resultCount: {
    fontSize: 12,
    color: colors.textTertiary,
    fontFamily: typography.fontFamily.default,
    marginTop: 4,
  },

  /* ── Sort ── */
  sortSection: {
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#EEE',
  },
  sortLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.2,
    color: colors.textTertiary,
    fontFamily: typography.fontFamily.default,
    marginBottom: 8,
    textTransform: 'uppercase',
  },
  sortDropdown: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#EEE',
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#FAFAFA',
  },
  sortValue: {
    fontSize: 13,
    fontWeight: '500',
    color: colors.textPrimary,
    fontFamily: typography.fontFamily.default,
  },
  sortOptionsList: {
    marginTop: 4,
    borderWidth: 1,
    borderColor: '#EEE',
    borderRadius: 6,
    backgroundColor: '#FFF',
    ...(Platform.OS === 'web' ? ({ boxShadow: '0 4px 12px rgba(0,0,0,0.06)' } as any) : {}),
  },
  sortOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  sortOptionActive: {
    backgroundColor: '#F5EFFE',
  },
  sortOptionText: {
    fontSize: 13,
    color: colors.textSecondary,
    fontFamily: typography.fontFamily.default,
  },
  sortOptionTextActive: {
    color: colors.primary,
    fontWeight: '600',
  },

  /* ── Accordion ── */
  section: {
    borderBottomWidth: 1,
    borderBottomColor: '#EEE',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 14,
    ...(Platform.OS === 'web' ? ({ cursor: 'pointer' } as any) : {}),
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1.2,
    color: colors.textPrimary,
    fontFamily: typography.fontFamily.default,
    textTransform: 'uppercase',
  },
  countBadge: {
    backgroundColor: colors.primary,
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#FFF',
    fontFamily: typography.fontFamily.default,
  },
  sectionBody: {
    paddingHorizontal: 20,
    paddingBottom: 14,
  },

  /* ── Search inside accordion ── */
  searchInputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#EEE',
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginBottom: 10,
    backgroundColor: '#FAFAFA',
    gap: 6,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: colors.textPrimary,
    fontFamily: typography.fontFamily.default,
    padding: 0,
    ...(Platform.OS === 'web' ? ({ outlineStyle: 'none' } as any) : {}),
  },
  noResults: {
    fontSize: 12,
    color: colors.textTertiary,
    fontFamily: typography.fontFamily.default,
    fontStyle: 'italic',
    paddingVertical: 4,
  },

  /* ── Checkbox ── */
  checkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    gap: 10,
    ...(Platform.OS === 'web' ? ({ cursor: 'pointer' } as any) : {}),
  },
  checkBox: {
    width: 18,
    height: 18,
    borderRadius: 3,
    borderWidth: 1.5,
    borderColor: '#CCC',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFF',
  },
  checkBoxActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  checkLabel: {
    fontSize: 14,
    color: colors.textPrimary,
    fontFamily: typography.fontFamily.default,
    fontWeight: '400',
  },

  /* ── Color swatches ── */
  colorGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  colorItem: {
    alignItems: 'center',
    width: 42,
    ...(Platform.OS === 'web' ? ({ cursor: 'pointer' } as any) : {}),
  },
  colorSwatch: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  colorSwatchWhite: {
    borderWidth: 1,
    borderColor: '#DDD',
  },
  colorSwatchActive: {
    borderWidth: 2,
    borderColor: colors.primary,
  },
  colorName: {
    fontSize: 10,
    color: colors.textTertiary,
    fontFamily: typography.fontFamily.default,
    marginTop: 3,
    textAlign: 'center',
  },
  colorNameActive: {
    color: colors.primary,
    fontWeight: '600',
  },

  /* ── Apply button ── */
  applyBtn: {
    marginHorizontal: 20,
    marginTop: 20,
    backgroundColor: colors.primary,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  applyBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFF',
    fontFamily: typography.fontFamily.default,
    letterSpacing: 0.5,
  },
});

export { SIDEBAR_W };
