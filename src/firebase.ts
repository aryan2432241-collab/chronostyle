
import { initializeApp } from "firebase/app";
import { getAuth, Auth, GoogleAuthProvider } from "firebase/auth";
import { initializeFirestore, Firestore, setLogLevel } from "firebase/firestore";
import { getMessaging, Messaging, isSupported } from "firebase/messaging";
import { ENV } from './config/env';

const firebaseConfig = {
  apiKey: ENV.FIREBASE.API_KEY,
  authDomain: ENV.FIREBASE.AUTH_DOMAIN,
  projectId: ENV.FIREBASE.PROJECT_ID,
  storageBucket: ENV.FIREBASE.STORAGE_BUCKET,
  messagingSenderId: ENV.FIREBASE.MESSAGING_SENDER_ID,
  appId: ENV.FIREBASE.APP_ID
};

let auth: Auth | undefined;
let db: Firestore;
let messaging: Messaging | undefined;
let googleProvider: GoogleAuthProvider | undefined;

// Only initialize if we have a valid API key to avoid "auth/invalid-api-key" error
if (firebaseConfig.apiKey && firebaseConfig.apiKey !== 'undefined' && !firebaseConfig.apiKey.includes('placeholder')) {
  try {
    const app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    db = initializeFirestore(app, { experimentalForceLongPolling: true });
    setLogLevel('silent');
    googleProvider = new GoogleAuthProvider();
    
    // Initialize Messaging (FCM) - Only supported in browser environments
    isSupported().then(supported => {
      if (supported) {
        messaging = getMessaging(app);
        console.log("🔥 Firebase Messaging Initialized");
      }
    });

    console.log("🔥 Firebase Client Initialized");
  } catch (e) {
    console.error("Firebase Init Error:", e);
  }
} else {
  console.warn("⚠️ Firebase Auth/DB disabled. Missing or invalid VITE_FIREBASE_API_KEY in .env");
}

export { auth, db, googleProvider, messaging };
