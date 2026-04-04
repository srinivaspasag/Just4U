import { View, Text, ActivityIndicator, TouchableOpacity } from 'react-native';
import { Ionicons, Feather } from '@expo/vector-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator, CardStyleInterpolators } from '@react-navigation/stack';
import React, { useState, useCallback } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, typography, spacing, shadows, borderRadius, PoshShadow } from '~/theme';

// Direct imports — all screens in one bundle to avoid stale lazy-chunk cache
// ("Requiring unknown module XXXX") errors in Metro development mode.
import Dashboard from '~/screens/Dashboard';
import TrendingScreen from '~/screens/Trending';
import Cart from '~/screens/Cart';
import Profile from '~/screens/Profile';
import ProductDetails from '~/screens/ProductDetails';
import Products from '~/screens/Products';
import EditProfile from '~/screens/EditProfile';
import MyOrders from '~/screens/MyOrders';
import BodyMeasurements from '~/screens/BodyMeasurements';
import HelpCenter from '~/screens/HelpCenter';
import Admin from '~/screens/Admin';
import CategoryManagement from '~/screens/CategoryManagement';
import ProductManagement from '~/screens/ProductManagement';
import ColorManagement from '~/screens/ColorManagement';
import UserManagement from '~/screens/UserManagement';
import SettingsManagement from '~/screens/SettingsManagement';
import SupportTickets from '~/screens/SupportTickets';
import OrderManagement from '~/screens/OrderManagement';
import FeedbackManagement from '~/screens/FeedbackManagement';
import Wishlist from '~/screens/Wishlist';
import CollectionDetails from '~/screens/CollectionDetails';
import SharedCollection from '~/screens/SharedCollection';
import VendorProfile from '~/screens/VendorProfile';
import JoinInfluencer from '~/screens/JoinInfluencer';
import ResellerRegistration from '~/screens/ResellerRegistration';
import ResellerDashboard from '~/screens/ResellerDashboard';
import CatalogShare from '~/screens/CatalogShare';
import AllReviews from '~/screens/AllReviews';
import ChatThread from '~/screens/ChatThread';
import FriendSearch from '~/screens/FriendSearch';
import Coupons from '~/screens/Coupons';

const ScreenFallback = () => (
  <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background }}>
    <ActivityIndicator color={colors.primary} />
  </View>
);


class ScreenErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; errorMsg: string }
> {
  state = { hasError: false, errorMsg: '' };
  static getDerivedStateFromError(e: any) {
    return { hasError: true, errorMsg: e?.message || String(e) || 'Unknown error' };
  }
  componentDidCatch(e: Error) { console.error('[ScreenErrorBoundary]', e?.message, e?.stack); }
  render() {
    if (this.state.hasError) {
      return (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background, padding: 32 }}>
          <Text style={{ fontSize: 40 }}>⚠️</Text>
          <Text style={{ marginTop: 12, fontSize: 16, fontWeight: '600', color: colors.textPrimary }}>Screen failed to load</Text>
          <Text style={{ marginTop: 8, fontSize: 11, color: colors.error, textAlign: 'center', maxWidth: 400, fontFamily: 'monospace' }}>{this.state.errorMsg}</Text>
          <TouchableOpacity
            onPress={() => this.setState({ hasError: false, errorMsg: '' })}
            style={{ marginTop: 20, backgroundColor: colors.primary, paddingHorizontal: 28, paddingVertical: 10, borderRadius: borderRadius.card }}
          >
            <Text style={{ color: colors.textOnPrimary, fontWeight: '600' }}>Retry</Text>
          </TouchableOpacity>
        </View>
      );
    }
    return this.props.children;
  }
}

const withErrorBoundary = (Component: React.ComponentType<any>) =>
  (props: any) => (
    <ScreenErrorBoundary>
      <Component {...props} />
    </ScreenErrorBoundary>
  );

// Hoist ALL wrapped components to module level.
// CRITICAL: calling withErrorBoundary() inside a component body creates a NEW function
// reference on every render, causing React Navigation to unmount + remount screens.
const SuspenseProductDetails = withErrorBoundary(ProductDetails);
const SuspenseProducts = withErrorBoundary(Products);
const SuspenseProfile = withErrorBoundary(Profile);
const SuspenseEditProfile = withErrorBoundary(EditProfile);
const SuspenseMyOrders = withErrorBoundary(MyOrders);
const SuspenseChatThread = withErrorBoundary(ChatThread);
const SuspenseFriendSearch = withErrorBoundary(FriendSearch);
const SuspenseBodyMeasurements = withErrorBoundary(BodyMeasurements);
const SuspenseHelpCenter = withErrorBoundary(HelpCenter);
const SuspenseWishlist = withErrorBoundary(Wishlist);
const SuspenseCollectionDetails = withErrorBoundary(CollectionDetails);
const SuspenseSharedCollection = withErrorBoundary(SharedCollection);
const SuspenseAllReviews = withErrorBoundary(AllReviews);
const SuspenseVendorProfile = withErrorBoundary(VendorProfile);
const SuspenseJoinInfluencer = withErrorBoundary(JoinInfluencer);
const SuspenseResellerRegistration = withErrorBoundary(ResellerRegistration);
const SuspenseResellerDashboard = withErrorBoundary(ResellerDashboard);
const SuspenseCatalogShare = withErrorBoundary(CatalogShare);
const SuspenseCoupons = withErrorBoundary(Coupons);
const SuspenseAdmin = withErrorBoundary(Admin);
const SuspenseUserManagement = withErrorBoundary(UserManagement);
const SuspenseCategoryManagement = withErrorBoundary(CategoryManagement);
const SuspenseProductManagement = withErrorBoundary(ProductManagement);
const SuspenseColorManagement = withErrorBoundary(ColorManagement);
const SuspenseSettingsManagement = withErrorBoundary(SettingsManagement);
const SuspenseSupportTickets = withErrorBoundary(SupportTickets);
const SuspenseOrderManagement = withErrorBoundary(OrderManagement);
const SuspenseFeedbackManagement = withErrorBoundary(FeedbackManagement);

import { useUser } from '~/contexts/UserContext';
import { useCart } from '~/contexts/CartContext';
import { useLoginSheet } from '~/contexts/LoginSheetContext';
import LoginBottomSheet, { type AppliedReferral } from '~/components/auth/LoginBottomSheet';
import OnboardingSheet from '~/components/auth/OnboardingSheet';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

const customTransitionSpec = {
  open: {
    animation: 'spring' as const,
    config: { stiffness: 1000, damping: 500, mass: 3, overshootClamping: true, restDisplacementThreshold: 0.01, restSpeedThreshold: 0.01 },
  },
  close: {
    animation: 'spring' as const,
    config: { stiffness: 1000, damping: 500, mass: 3, overshootClamping: true, restDisplacementThreshold: 0.01, restSpeedThreshold: 0.01 },
  },
};

const stackScreenOptions = {
  headerShown: false,
  gestureEnabled: true,
  gestureDirection: 'horizontal' as const,
  cardStyleInterpolator: CardStyleInterpolators.forHorizontalIOS,
  transitionSpec: customTransitionSpec,
};

const HomeStack = () => (
  <Stack.Navigator screenOptions={stackScreenOptions}>
    <Stack.Screen name="Home" component={Dashboard} />
    <Stack.Screen name="ProductDetails" component={SuspenseProductDetails} />
    <Stack.Screen name="Products" component={SuspenseProducts} />
    <Stack.Screen name="Profile" component={SuspenseProfile} />
    <Stack.Screen name="EditProfile" component={SuspenseEditProfile} />
    <Stack.Screen name="MyOrders" component={SuspenseMyOrders} />
    <Stack.Screen name="ChatThread" component={SuspenseChatThread} />
    <Stack.Screen name="FriendSearch" component={SuspenseFriendSearch} />
    <Stack.Screen name="BodyMeasurements" component={SuspenseBodyMeasurements} />
    <Stack.Screen name="HelpCenter" component={SuspenseHelpCenter} />
    <Stack.Screen name="Wishlist" component={SuspenseWishlist} />
    <Stack.Screen name="CollectionDetails" component={SuspenseCollectionDetails} />
    <Stack.Screen name="SharedCollection" component={SuspenseSharedCollection} />
    <Stack.Screen name="AllReviews" component={SuspenseAllReviews} />
    <Stack.Screen name="VendorProfile" component={SuspenseVendorProfile} />
    <Stack.Screen name="JoinInfluencer" component={SuspenseJoinInfluencer} />
    <Stack.Screen name="ResellerRegistration" component={SuspenseResellerRegistration} />
    <Stack.Screen name="ResellerDashboard" component={SuspenseResellerDashboard} />
    <Stack.Screen name="CatalogShare" component={SuspenseCatalogShare} />
    <Stack.Screen name="Coupons" component={SuspenseCoupons} />
    <Stack.Screen name="Admin" component={SuspenseAdmin} />
    <Stack.Screen name="UserManagement" component={SuspenseUserManagement} />
    <Stack.Screen name="CategoryManagement" component={SuspenseCategoryManagement} />
    <Stack.Screen name="ProductManagement" component={SuspenseProductManagement} />
    <Stack.Screen name="ColorManagement" component={SuspenseColorManagement} />
    <Stack.Screen name="SettingsManagement" component={SuspenseSettingsManagement} />
    <Stack.Screen name="SupportTickets" component={SuspenseSupportTickets} />
    <Stack.Screen name="OrderManagement" component={SuspenseOrderManagement} />
  </Stack.Navigator>
);

const AdminStack = () => (
  <Stack.Navigator screenOptions={stackScreenOptions}>
    <Stack.Screen name="AdminMain" component={SuspenseAdmin} />
    <Stack.Screen name="UserManagement" component={SuspenseUserManagement} />
    <Stack.Screen name="CategoryManagement" component={SuspenseCategoryManagement} />
    <Stack.Screen name="ProductManagement" component={SuspenseProductManagement} />
    <Stack.Screen name="ColorManagement" component={SuspenseColorManagement} />
    <Stack.Screen name="SupportTickets" component={SuspenseSupportTickets} />
    <Stack.Screen name="FeedbackManagement" component={SuspenseFeedbackManagement} />
  </Stack.Navigator>
);

export default function TabLayout() {
  const { userData } = useUser();
  const isAdmin = userData?.role === 'admin';
  const { getCartCount } = useCart();
  const cartCount = getCartCount();
  const insets = useSafeAreaInsets();
  const { isLoginSheetVisible } = useLoginSheet();
  const hasSession = !!userData;

  const [showOnboarding, setShowOnboarding] = useState(false);
  const [onboardingPhone, setOnboardingPhone] = useState('');
  const [onboardingCountryCode, setOnboardingCountryCode] = useState('+91');
  const [onboardingReferral, setOnboardingReferral] = useState<AppliedReferral | null>(null);

  const handleNewUserOtpVerified = useCallback((phone: string, countryCode: string, appliedReferral: AppliedReferral | null) => {
    setOnboardingPhone(phone);
    setOnboardingCountryCode(countryCode);
    setOnboardingReferral(appliedReferral);
    setShowOnboarding(true);
  }, []);

  const handleOnboardingDismiss = useCallback(() => {
    setShowOnboarding(false);
    setOnboardingPhone('');
    setOnboardingCountryCode('+91');
    setOnboardingReferral(null);
  }, []);

  const baseTabBarStyle = {
    backgroundColor: colors.background,
    paddingTop: spacing.sm,
    paddingBottom: Math.max(insets.bottom, spacing.sm),
    height: Math.max(insets.bottom + 60, 70),
    borderTopWidth: 1,
    borderTopColor: '#EEEEEE',   // very light — matches flat card border
    // No shadow — flat boutique aesthetic
    elevation: 0,
    shadowOpacity: 0,
  } as const;

  return (
    <>
      <Tab.Navigator
        screenOptions={{
          tabBarActiveTintColor: colors.primary,
          tabBarInactiveTintColor: colors.textTertiary,
          tabBarStyle: { ...baseTabBarStyle, display: isLoginSheetVisible && !hasSession ? 'none' : 'flex' },
          tabBarLabelStyle: { fontSize: 9, fontWeight: typography.fontWeight.semibold, letterSpacing: 1.5, textTransform: 'uppercase', marginTop: spacing.xs },
          tabBarIconStyle: { marginBottom: 0 },
        }}
      >
        <Tab.Screen
          name="Home"
          component={HomeStack}
          options={{
            title: 'Home',
            headerShown: false,
            tabBarIcon: ({ focused }) => (
              <Feather name="home" size={22} color={focused ? colors.primary : colors.textTertiary} />
            ),
          }}
        />
        {isAdmin && (
          <Tab.Screen
            name="Admin"
            component={AdminStack}
            options={{
              title: 'Admin',
              headerShown: false,
              tabBarIcon: ({ focused }) => (
                <View style={{
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: focused ? colors.primary : colors.primarySurface,
                  borderRadius: 25,
                  width: 50,
                  height: 50,
                  marginBottom: 50,
                  ...shadows.light,
                }}>
                  <Ionicons name={focused ? 'shield-checkmark' : 'shield-checkmark-outline'} size={28} color={focused ? colors.textOnPrimary : colors.primary} />
                </View>
              ),
              tabBarLabel: () => (
                <Text style={{ color: colors.textPrimary, fontSize: typography.fontSize.sm, fontWeight: typography.fontWeight.semibold, marginTop: spacing.xs }}>
                  Admin
                </Text>
              ),
            }}
          />
        )}
        <Tab.Screen
          name="Trending"
          component={TrendingScreen}
          options={{
            title: 'Trending',
            headerShown: false,
            tabBarIcon: ({ focused }) => (
              <Feather name="trending-up" size={22} color={focused ? colors.primary : colors.textTertiary} />
            ),
          }}
        />
        {!isAdmin && (
          <Tab.Screen
            name="Cart"
            component={Cart}
            options={{
              title: 'Bag',
              headerShown: false,
              tabBarIcon: ({ focused }) => (
                <View style={{ alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
                  <Feather name="shopping-bag" size={22} color={focused ? colors.primary : colors.textTertiary} />
                  {cartCount > 0 && (
                    <View style={{
                      position: 'absolute',
                      top: -2,
                      right: -6,
                      backgroundColor: colors.primary,
                      borderRadius: 8,
                      minWidth: 16,
                      height: 16,
                      alignItems: 'center',
                      justifyContent: 'center',
                      paddingHorizontal: spacing.xs,
                    }}>
                      <Text style={{ color: colors.textOnPrimary, fontSize: 10, fontWeight: typography.fontWeight.bold }}>{cartCount}</Text>
                    </View>
                  )}
                </View>
              ),
            }}
          />
        )}
      </Tab.Navigator>

      <LoginBottomSheet hasSession={hasSession} onNewUserOtpVerified={handleNewUserOtpVerified} />
      <OnboardingSheet
        visible={showOnboarding && hasSession}
        phone={onboardingPhone}
        countryCode={onboardingCountryCode}
        appliedReferral={onboardingReferral}
        onDismiss={handleOnboardingDismiss}
      />
    </>
  );
}
