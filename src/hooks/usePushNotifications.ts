import { useState } from 'react';

// No-op stub for frontend-only mode (in-app notifications run via localStore).
export const usePushNotifications = () => {
  const [token] = useState<string | null>(null);
  const permission: NotificationPermission =
    typeof Notification !== 'undefined' ? Notification.permission : 'default';

  const requestPermission = async () => {
    // Handled in-app without external push server
  };

  return { requestPermission, token, permission };
};
