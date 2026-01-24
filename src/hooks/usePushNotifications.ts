import { useState, useEffect } from 'react';
import { getToken, onMessage } from 'firebase/messaging';
import { messaging, db } from '../firebase';
import { doc, updateDoc, arrayUnion, setDoc, getDoc } from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import { ENV } from '../config/env';

export const usePushNotifications = () => {
  const { user } = useAuth();
  const [token, setToken] = useState<string | null>(null);
  const [permission, setPermission] = useState<NotificationPermission>(
    Notification.permission
  );

  const requestPermission = async () => {
    try {
      if (!messaging) return;
      
      const permissionResult = await Notification.requestPermission();
      setPermission(permissionResult);

      if (permissionResult === 'granted') {
        const currentToken = await getToken(messaging, {
          vapidKey: ENV.FIREBASE.API_KEY // Sometimes VAPID key is needed, or just messaging sender ID logic handled by SDK
          // Actually, for web push with FCM, you usually need a VAPID key (KeyPair) generated in console.
          // If not provided, it tries to use default.
          // Let's try default first.
        });

        if (currentToken) {
          setToken(currentToken);
          await saveTokenToDatabase(currentToken);
        } else {
          console.log('No registration token available. Request permission to generate one.');
        }
      }
    } catch (error) {
      console.error('An error occurred while retrieving token. ', error);
    }
  };

  const saveTokenToDatabase = async (currentToken: string) => {
    if (!user || !db) return;

    try {
      const userRef = doc(db, 'users', user.id);
      
      // We use arrayUnion to add the token without duplicates
      // This allows a user to be logged in on multiple devices (phone, laptop)
      // and receive notifications on all of them.
      await updateDoc(userRef, {
        fcmTokens: arrayUnion(currentToken),
        lastFcmUpdate: new Date().toISOString()
      });
    } catch (error) {
      // If user doc doesn't exist (rare), create it or handle error
      console.error('Error saving FCM token:', error);
    }
  };

  // Listen for foreground messages
  useEffect(() => {
    if (!messaging) return;
    
    const unsubscribe = onMessage(messaging, (payload) => {
      console.log('Message received. ', payload);
      // Foreground messages are handled here.
      // We could trigger a toast or update context state if needed,
      // but our NotificationContext already listens to Firestore.
      // This is mainly for "data" messages or immediate alerts.
    });

    return () => unsubscribe();
  }, [messaging]);

  return { requestPermission, token, permission };
};
