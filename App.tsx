import 'react-native-reanimated';
import React from 'react';
import { LogBox, Platform } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useFonts } from 'expo-font';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import * as SplashScreen from 'expo-splash-screen';

// Load editorial fonts on web via Google Fonts.
// Do NOT use !important or the * selector — that overrides icon font families.
if (Platform.OS === 'web' && typeof document !== 'undefined') {
  // ── Google Fonts link ────────────────────────────────────────────────────
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = [
    'https://fonts.googleapis.com/css2?',
    'family=Inter:wght@300;400;500;600;700;800;900&',
    'family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,600&',
    'family=Tenor+Sans&',
    'display=swap',
  ].join('');
  document.head.appendChild(link);

  // ── Targeted CSS — applies Inter to UI text, Cormorant to serif headings.
  //    We scope to [data-testid] and class selectors so icon <span> elements
  //    that rely on font-family for glyph rendering are NOT affected.
  const style = document.createElement('style');
  style.textContent = `
    /* Base: apply Inter to all regular React Native text nodes */
    body, #root, [class*="rn-"] {
      font-family: Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
    }

    /* Serif headings — applied via the .serif-heading class */
    .serif-heading {
      font-family: 'Cormorant Garamond', Georgia, 'Times New Roman', serif !important;
      letter-spacing: 0.5px;
    }

    /* Ensure icon fonts are never overridden */
    [class*="Ionicons"],
    [class*="MaterialCommunityIcons"],
    [class*="Feather"],
    [class*="AntDesign"],
    [class*="FontAwesome"] {
      font-family: inherit !important;
    }

    /* Search input — remove browser default outline */
    input:focus { outline: none; }

    /* Smooth hover transitions globally for web */
    a, button, [role="button"] {
      transition: opacity 0.15s ease;
    }
  `;
  document.head.appendChild(style);
}

// Silence verbose console output in production builds (keep error for debugging)
if (!__DEV__) {
  const noop = () => {};
  console.log = noop;
  console.warn = noop;
  console.info = noop;
  console.debug = noop;
}

import { Provider as AuthProvider } from './src/contexts/useAuth';
import { UserProvider } from './src/contexts/UserContext';
import { CartProvider } from './src/contexts/CartContext';
import { WishlistProvider } from './src/contexts/WishlistContext';
import { PreviewProvider } from './src/contexts/PreviewContext';
import { NotificationsProvider } from './src/contexts/NotificationsContext';
import { VendorProvider } from './src/contexts/VendorContext';
import { InfluencerProvider } from './src/contexts/InfluencerContext';
import { LoginSheetProvider } from './src/contexts/LoginSheetContext';
import { ChatProvider } from './src/contexts/ChatContext';
import RootStack from './src/navigation';
import Toast from 'react-native-toast-message';
import { toastConfig } from './src/utils/toastConfig';
import MaintenanceMode from './src/components/MaintenanceMode';
import './src/utils/i18n';

// Keep splash screen visible while loading
SplashScreen.preventAutoHideAsync();

// Ignore specific warnings
LogBox.ignoreLogs([
  '[Reanimated] Reading from value during component render',
  'Warning: Cannot update a component',
  'Reading from',
  'a shared value while React is rendering',
  'Reanimated',
  'Text strings must be rendered within a <Text> component',
  'Warning: useInsertionEffect must not schedule updates',
]);

export default function App() {
  // On web, only load the custom font — icon fonts are handled by CSS @font-face.
  // On native, load all fonts so the splash screen covers the loading period.
  const [fontsLoaded, fontError] = useFonts(
    Platform.OS === 'web'
      ? { 'Riccione-Serial-Bold': require('./src/assets/fonts/Riccione-Serial Bold.ttf') }
      : {
          'Riccione-Serial-Bold': require('./src/assets/fonts/Riccione-Serial Bold.ttf'),
          ...Ionicons.font,
          ...MaterialCommunityIcons.font,
        }
  );

  React.useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError]);

  // On native: wait for fonts (hidden by the native splash screen).
  // On web: NEVER return null — there is no splash screen, so returning null = blank page.
  if (!fontsLoaded && !fontError && Platform.OS !== 'web') {
    return null;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <MaintenanceMode>
          <AuthProvider>
            <LoginSheetProvider>
              <UserProvider>
                <ChatProvider>
                  <CartProvider>
                    <WishlistProvider>
                      <NotificationsProvider>
                        <VendorProvider>
                          <InfluencerProvider>
                            <PreviewProvider>
                              <RootStack />
                              <Toast config={toastConfig} />
                            </PreviewProvider>
                          </InfluencerProvider>
                        </VendorProvider>
                      </NotificationsProvider>
                    </WishlistProvider>
                  </CartProvider>
                </ChatProvider>
              </UserProvider>
            </LoginSheetProvider>
          </AuthProvider>
        </MaintenanceMode>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
