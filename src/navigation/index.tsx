import React, { Suspense, useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { colors } from '~/theme';
import { NavigationContainer, LinkingOptions } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import TabNavigator from './tab-navigator';
import { useAuth } from '../contexts/useAuth';
import { isFirstTimeUser } from '~/utils/introHelper';
import { useDeepLinkHandler } from '~/hooks/useDeepLinkHandler';
import { useUser } from '~/contexts/UserContext';

// Eagerly loaded: auth flow screens (needed immediately)
import Login from '~/screens/Login';
import Intro from '~/screens/Intro';
import UserOnboarding from '~/screens/UserOnboarding';

// Lazy loaded: screens navigated to after initial render
const PrivacyAndSecurity = React.lazy(() => import('~/screens/PrivacyAndSecurity'));
const PrivacyPolicy = React.lazy(() => import('~/screens/PrivacyPolicy'));
const TermsAndConditions = React.lazy(() => import('~/screens/TermsAndConditions'));
const RefundPolicy = React.lazy(() => import('~/screens/RefundPolicy'));
const MessageDetail = React.lazy(() => import('~/screens/MessageDetail'));
const Notifications = React.lazy(() => import('~/screens/Notification'));
const General = React.lazy(() => import('~/components/Profile/General'));
const Account = React.lazy(() => import('~/components/Profile/Account'));
const Reviews = React.lazy(() => import('~/components/Profile/Reviews'));
const YourEarnings = React.lazy(() => import('~/components/Profile/YourEarnings'));
const FaceSwapScreen = React.lazy(() => import('~/screens/FaceSwap'));
const PersonalizedProductResult = React.lazy(() => import('~/screens/PersonalizedProductResult'));
const Checkout = React.lazy(() => import('~/screens/Checkout'));
const AddressBook = React.lazy(() => import('~/screens/AddressBook'));
const AddAddress = React.lazy(() => import('~/screens/AddAddress'));
const VendorProfile = React.lazy(() => import('~/screens/VendorProfile'));
const InfluencerProfile = React.lazy(() => import('~/screens/InfluencerProfile'));
const VendorDashboard = React.lazy(() => import('~/screens/VendorDashboard'));
const ResellerRegistration = React.lazy(() => import('~/screens/ResellerRegistration'));
const ResellerDashboard = React.lazy(() => import('~/screens/ResellerDashboard'));
const CatalogShare = React.lazy(() => import('~/screens/CatalogShare'));
// Products and ProductDetails are in HomeStack (tab-navigator) — not needed here
const OrderDetails = React.lazy(() => import('~/screens/OrderDetails'));
const MessagesScreen = React.lazy(() => import('~/screens/Messages'));
const ChatThread = React.lazy(() => import('~/screens/ChatThread'));
const FriendSearch = React.lazy(() => import('~/screens/FriendSearch'));
const ProfilePictureUpload = React.lazy(() => import('~/screens/ProfilePictureUpload'));
const PushNotifications = React.lazy(() => import('~/screens/PushNotifications'));

// Auth flow lazy screens
const UserSizeSelection = React.lazy(() => import('~/screens/UserSizeSelection'));
const SkinToneSelection = React.lazy(() => import('~/screens/SkinToneSelection'));
const BodyWidthSelection = React.lazy(() => import('~/screens/BodyWidthSelection'));
const RegistrationSuccess = React.lazy(() => import('~/screens/RegistrationSuccess'));
const ForgotPassword = React.lazy(() => import('~/screens/ForgotPassword'));

const ScreenFallback = () => (
  <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff' }}>
    <ActivityIndicator size="large" color={colors.primary} />
  </View>
);

// Wrap lazy components for use with native stack navigator
function withSuspense<P extends object>(LazyComponent: React.LazyExoticComponent<React.ComponentType<P>>) {
  return function SuspenseWrapper(props: P) {
    return (
      <Suspense fallback={<ScreenFallback />}>
        <LazyComponent {...props} />
      </Suspense>
    );
  };
}

// Wrapped lazy screens
const LazyPrivacyAndSecurity = withSuspense(PrivacyAndSecurity);
const LazyPrivacyPolicy = withSuspense(PrivacyPolicy);
const LazyTermsAndConditions = withSuspense(TermsAndConditions);
const LazyRefundPolicy = withSuspense(RefundPolicy);
const LazyMessageDetail = withSuspense(MessageDetail);
const LazyNotifications = withSuspense(Notifications);
const LazyGeneral = withSuspense(General);
const LazyAccount = withSuspense(Account);
const LazyReviews = withSuspense(Reviews);
const LazyYourEarnings = withSuspense(YourEarnings);
const LazyFaceSwap = withSuspense(FaceSwapScreen);
const LazyPersonalizedProductResult = withSuspense(PersonalizedProductResult);
const LazyCheckout = withSuspense(Checkout);
const LazyAddressBook = withSuspense(AddressBook);
const LazyAddAddress = withSuspense(AddAddress);
const LazyVendorProfile = withSuspense(VendorProfile);
const LazyInfluencerProfile = withSuspense(InfluencerProfile);
const LazyVendorDashboard = withSuspense(VendorDashboard);
const LazyResellerRegistration = withSuspense(ResellerRegistration);
const LazyResellerDashboard = withSuspense(ResellerDashboard);
const LazyCatalogShare = withSuspense(CatalogShare);
const LazyOrderDetails = withSuspense(OrderDetails);
const LazyMessages = withSuspense(MessagesScreen);
const LazyChatThread = withSuspense(ChatThread);
const LazyFriendSearch = withSuspense(FriendSearch);
const LazyProfilePictureUpload = withSuspense(ProfilePictureUpload);
const LazyPushNotifications = withSuspense(PushNotifications);
const LazyUserSizeSelection = withSuspense(UserSizeSelection);
const LazySkinToneSelection = withSuspense(SkinToneSelection);
const LazyBodyWidthSelection = withSuspense(BodyWidthSelection);
const LazyRegistrationSuccess = withSuspense(RegistrationSuccess);
const LazyForgotPassword = withSuspense(ForgotPassword);

const Stack = createNativeStackNavigator();

const mainScreenOptions = {
  headerShown: false,
  animation: 'slide_from_right' as const,
  animationDuration: 250,
  gestureEnabled: true,
  fullScreenGestureEnabled: true,
};

const Navigation = () => (
  <Stack.Navigator initialRouteName="TabNavigator" screenOptions={mainScreenOptions}>
    <Stack.Screen name="TabNavigator" component={TabNavigator} />
    <Stack.Screen name="PrivacyAndSecurity" component={LazyPrivacyAndSecurity} />
    <Stack.Screen name="PrivacyPolicy" component={LazyPrivacyPolicy} />
    <Stack.Screen name="TermsAndConditions" component={LazyTermsAndConditions} />
    <Stack.Screen name="RefundPolicy" component={LazyRefundPolicy} />
    <Stack.Screen name="MessageDetail" component={LazyMessageDetail} />
    <Stack.Screen name="Notifications" component={LazyNotifications} />
    <Stack.Screen name="General" component={LazyGeneral} />
    <Stack.Screen name="Account" component={LazyAccount} />
    <Stack.Screen name="Reviews" component={LazyReviews} />
    <Stack.Screen name="YourEarnings" component={LazyYourEarnings} />
    <Stack.Screen name="FaceSwap" component={LazyFaceSwap} />
    <Stack.Screen name="PersonalizedProductResult" component={LazyPersonalizedProductResult} />
    <Stack.Screen name="Checkout" component={LazyCheckout} />
    <Stack.Screen name="AddressBook" component={LazyAddressBook} />
    <Stack.Screen name="AddAddress" component={LazyAddAddress} />
    <Stack.Screen name="VendorProfile" component={LazyVendorProfile} />
    <Stack.Screen name="InfluencerProfile" component={LazyInfluencerProfile} />
    <Stack.Screen name="VendorDashboard" component={LazyVendorDashboard} />
    <Stack.Screen name="ResellerRegistration" component={LazyResellerRegistration} />
    <Stack.Screen name="ResellerDashboard" component={LazyResellerDashboard} />
    <Stack.Screen name="CatalogShare" component={LazyCatalogShare} />
    {/* ProductDetails and Products are in HomeStack (tab-navigator) — not duplicated here */}
    <Stack.Screen name="OrderDetails" component={LazyOrderDetails} />
    <Stack.Screen name="Messages" component={LazyMessages} />
    <Stack.Screen name="ChatThread" component={LazyChatThread} />
    <Stack.Screen name="FriendSearch" component={LazyFriendSearch} />
    <Stack.Screen name="ProfilePictureUpload" component={LazyProfilePictureUpload} />
    <Stack.Screen name="PushNotifications" component={LazyPushNotifications} />
  </Stack.Navigator>
);

const AuthFlowScreen = () => {
  const { needsOnboarding } = useAuth();
  return needsOnboarding ? <UserOnboarding /> : <Login />;
};

const AuthNavigator = () => (
  <Stack.Navigator initialRouteName="AuthFlow" screenOptions={mainScreenOptions}>
    <Stack.Screen name="Intro" component={Intro} />
    <Stack.Screen name="AuthFlow" component={AuthFlowScreen} />
    <Stack.Screen name="Login" component={Login} />
    <Stack.Screen name="UserOnboarding" component={UserOnboarding} />
    <Stack.Screen name="ProfilePictureUpload" component={LazyProfilePictureUpload} />
    <Stack.Screen name="UserSizeSelection" component={LazyUserSizeSelection} />
    <Stack.Screen name="SkinToneSelection" component={LazySkinToneSelection} />
    <Stack.Screen name="BodyWidthSelection" component={LazyBodyWidthSelection} />
    <Stack.Screen name="RegistrationSuccess" component={LazyRegistrationSuccess} />
    <Stack.Screen name="ForgotPassword" component={LazyForgotPassword} />
    <Stack.Screen name="PrivacyPolicy" component={LazyPrivacyPolicy} />
    <Stack.Screen name="TermsAndConditions" component={LazyTermsAndConditions} />
    <Stack.Screen name="RefundPolicy" component={LazyRefundPolicy} />
  </Stack.Navigator>
);

const HandleNavigation = () => {
  const { user, loading } = useAuth();
  const { setUserData } = useUser();
  const [isFirstTime, setIsFirstTime] = useState<boolean | null>(null);

  useEffect(() => {
    isFirstTimeUser()
      .then(setIsFirstTime)
      .catch(() => setIsFirstTime(false));
  }, []);

  useEffect(() => {
    if (user) setUserData(user);
  }, [user, setUserData]);

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.primary }}>
        <ActivityIndicator size="large" color="#fff" />
      </View>
    );
  }

  return <Navigation key={user ? 'main-navigation' : 'guest-navigation'} />;
};

export type RootStackParamList = {
  TabNavigator: undefined;
  [key: string]: any;
};

export default function RootStack() {
  const linking: LinkingOptions<RootStackParamList> = {
    prefixes: ['just4u://', 'https://just4u.app', 'https://*.just4u.app'],
    config: {
      screens: {
        TabNavigator: {
          screens: {
            Home: {
              screens: {
                Home: 'home',
                SharedCollection: 'shared-collection/:shareToken',
                ProductDetails: {
                  path: 'product/:productId',
                  stringify: {
                    productId: String,
                    product: () => '',
                  },
                  parse: {
                    productId: String,
                  },
                },
                Products: {
                  path: 'products/:categoryId?',
                  stringify: {
                    category: (c: any) => c?.id || '',
                    categoryId: String,
                  },
                  parse: {
                    categoryId: String,
                  },
                },
                CollectionDetails: 'collection/:collectionId',
              },
            },
          },
        },
      },
    },
  };

  useDeepLinkHandler();

  return (
    <NavigationContainer
      linking={linking}
      fallback={<ScreenFallback />}
      onReady={() => { if (__DEV__) console.log('Navigation is ready'); }}
      onStateChange={(state) => { if (__DEV__) console.log('Navigation state changed:', state?.routes?.[0]?.name); }}
    >
      <HandleNavigation />
    </NavigationContainer>
  );
}
