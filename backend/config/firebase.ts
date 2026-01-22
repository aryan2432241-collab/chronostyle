
import admin from 'firebase-admin';
import { ENV } from './env.js';
import { logger } from '../utils/logger.js';

// Construct service account from env vars
const getServiceAccount = () => {
  return {
    projectId: ENV.FIREBASE.PROJECT_ID,
    clientEmail: ENV.FIREBASE.CLIENT_EMAIL,
    privateKey: ENV.FIREBASE.PRIVATE_KEY,
  };
};

let db: admin.firestore.Firestore;
let auth: admin.auth.Auth;

const mockDb = {
  collection: () => ({
    doc: () => ({
      get: async () => ({ exists: false, data: () => undefined }),
      set: async () => logger.warn("DB Write Ignored (Mock)"),
      update: async () => logger.warn("DB Update Ignored (Mock)"),
      delete: async () => logger.warn("DB Delete Ignored (Mock)"),
    }),
    where: () => ({ limit: () => ({ get: async () => ({ empty: true, docs: [] }) }) }),
    orderBy: () => ({ get: async () => ({ docs: [] }) }),
    add: async () => ({ id: 'mock-id' }),
    get: async () => ({ empty: true, docs: [], forEach: () => {} }),
  }),
  runTransaction: async (fn: any) => { logger.warn("Transaction Ignored (Mock)"); return null; }
} as unknown as admin.firestore.Firestore;

const mockAuth = {
  verifyIdToken: async () => { throw new Error("Auth Not Configured"); },
  getUser: async () => ({ uid: 'mock', email: 'mock@test.com' }),
} as unknown as admin.auth.Auth;

if (!admin.apps.length) {
  try {
    const serviceAccount = getServiceAccount();
    
    // Strict check for required fields before attempting init
    // NOTE: Temporarily disabling Real DB due to Quota Limits (RESOURCE_EXHAUSTED)
    const enableRealDB = true; // Set to true to use real Firebase

    if (enableRealDB && serviceAccount.projectId?.length > 2 && serviceAccount.clientEmail?.length > 2 && serviceAccount.privateKey?.length > 10) {
      logger.info(`[Firebase Config] Credential Check Passed: ${serviceAccount.projectId}`);
      admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
        storageBucket: `${serviceAccount.projectId}.appspot.com` 
      });
      logger.info("🔥 Firebase Admin Initialized Successfully");
      db = admin.firestore();
      auth = admin.auth();
    } else {
      logger.warn("⚠️ [Firebase] Using Mock DB (Quota Exceeded or Missing Credentials).");
      db = mockDb;
      auth = mockAuth;
    }
  } catch (error) {
    console.error("❌ Firebase Admin Init Error:", error);
    db = mockDb;
    auth = mockAuth;
  }
} else {
    // If app already exists (hot reload)
    db = admin.firestore();
    auth = admin.auth();
}

export { db, auth };
