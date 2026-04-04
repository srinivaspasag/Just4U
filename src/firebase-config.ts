// Copy this file to `firebase-config.ts` and replace the placeholder strings
// with the values from your Firebase project settings (Project settings ▸ General ▸ Your apps).
// Then either import the config where needed or map them into Expo env vars in `app.config.ts`.

export const firebaseConfig = {
    apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY || '',
    authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN || '',
    projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID || '',
    storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET || '',
    messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || '',
    appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID || '',
    measurementId: process.env.EXPO_PUBLIC_FIREBASE_MEASUREMENT_ID || '',
  };

/**
 * Example values (do NOT commit real keys):
 *
 * export const firebaseConfig = {
 *   apiKey: 'AIzaSyXXXXXXX-xxxxxxxxxxxxxxxxxxxx',
 *   authDomain: 'only2u-app.firebaseapp.com',
 *   projectId: 'only2u-app',
 *   storageBucket: 'only2u-app.appspot.com',
 *   messagingSenderId: '123456789012',
 *   appId: '1:123456789012:web:abcdef1234567890abcdef',
 * };
 */

