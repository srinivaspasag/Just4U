import {
  FirebaseOptions,
  getApp,
  getApps,
  initializeApp,
} from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import {
  initializeFirestore,
  type Firestore,
  CACHE_SIZE_UNLIMITED,
  persistentLocalCache,
} from 'firebase/firestore';

const firebaseConfig: FirebaseOptions = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY || '',
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN || '',
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID || '',
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || '',
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID || '',
  measurementId: process.env.EXPO_PUBLIC_FIREBASE_MEASUREMENT_ID || '',
};



const ensureConfigValue = (key: keyof FirebaseOptions) => {
  const value = firebaseConfig[key];
  if (!value) {
    console.warn(`[Firebase] Missing configuration for ${key}. Set EXPO_PUBLIC_FIREBASE_* env vars.`);
  }
  return value;
};



// Validate required config values at runtime (non-blocking in dev)
ensureConfigValue('apiKey');
ensureConfigValue('projectId');
ensureConfigValue('appId');

const createFirebaseApp = () => {
  if (getApps().length > 0) {
    return getApp();
  }
  return initializeApp(firebaseConfig);
};

const app = createFirebaseApp();
const auth: Auth = getAuth(app);

const firestore: Firestore = initializeFirestore(app, {
  cache: persistentLocalCache({
    cacheSizeBytes: CACHE_SIZE_UNLIMITED,
  }),
  experimentalForceLongPolling: true,
});

export { app as firebaseApp, auth as firebaseAuth, firestore as firebaseDb };

