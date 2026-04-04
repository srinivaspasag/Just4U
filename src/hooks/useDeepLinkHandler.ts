import { useEffect } from 'react';
import { Linking } from 'react-native';
import { supabase } from '~/utils/supabase';

export function useDeepLinkHandler() {
  useEffect(() => {
    const handleDeepLink = async (url: string) => {
      try {
        if (__DEV__) console.log('Deep link received:', url);

        const isAuthCallback =
          url.startsWith('just4u://auth/callback') ||
          url.includes('/auth/callback');

        if (isAuthCallback) {
          const hashIndex = url.indexOf('#');
          if (hashIndex !== -1) {
            const fragment = url.substring(hashIndex + 1);
            const params = new URLSearchParams(fragment);
            const access_token = params.get('access_token') || '';
            const refresh_token = params.get('refresh_token') || '';

            if (access_token && refresh_token) {
              if (__DEV__) console.log('Setting Supabase session from OAuth redirect...');
              const { data, error } = await supabase.auth.setSession({ access_token, refresh_token });
              if (error) {
                console.error('Error setting session from OAuth redirect:', error);
              } else if (__DEV__) {
                console.log('Supabase session established:', !!data.session);
              }
            }
          }
        }
      } catch (err) {
        console.error('Error handling deep link:', err);
      }
    };

    const subscription = Linking.addEventListener('url', ({ url }) => {
      handleDeepLink(url);
    });

    Linking.getInitialURL().then((url) => {
      if (url) handleDeepLink(url);
    });

    return () => {
      subscription.remove();
    };
  }, []);
}
