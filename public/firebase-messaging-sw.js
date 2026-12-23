importScripts('https://www.gstatic.com/firebasejs/9.0.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/9.0.0/firebase-messaging-compat.js');

// Configuration will be populated at runtime via the main app logic if needed,
// but for the service worker to function independently it needs basic config.
// Since we can't easily import from src/config/env.ts in a service worker (different scope),
// we rely on the client to register the service worker and then the Firebase SDK
// handles the rest. 
//
// However, the standard way is to initialize here too for background handling.

// Retrieve firebase config from URL parameters if passed, or use hardcoded values if we were building this file dynamically.
// For now, we'll try to listen for the "PUSH" event which the browser handles.

firebase.initializeApp({
  // We use a trick: the main app will register this SW.
  // BUT background messages need initialization here.
  // We will assume the standard firebase config is needed.
  // Since we can't inject env vars into this static file easily without a build step,
  // we will try to rely on the default app if possible or use a listener.
  //
  // CRITICAL: You must replace these placeholders with your actual Firebase config
  // if you want background notifications to work reliably when the tab is closed.
  // For a real production app, this file is often generated during build.
  //
  // For this environment, we will use a workaround: The `onBackgroundMessage`
  // will be handled if we can initialize.
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  console.log('[firebase-messaging-sw.js] Received background message ', payload);

  const notificationTitle = payload.notification.title;
  const notificationOptions = {
    body: payload.notification.body,
    icon: '/chronostyle-logo.svg', // Ensure this path is correct
    // badge: '/badge-icon.png' // Optional
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});
