// Custom hook for Firebase Cloud Messaging
import { useState, useEffect } from 'react';
import { requestNotificationPermission, onMessageListener, getFCMToken } from '../utils/firebase';

interface NotificationPayload {
  notification?: {
    title?: string;
    body?: string;
    icon?: string;
  };
  data?: any;
}

export const useFirebaseNotifications = () => {
  const [fcmToken, setFcmToken] = useState<string | null>(null);
  const [notification, setNotification] = useState<NotificationPayload | null>(null);
  const [isSupported, setIsSupported] = useState(true);

  useEffect(() => {
    // Check if FCM token already exists
    const existingToken = getFCMToken();
    if (existingToken) {
      setFcmToken(existingToken);
    }

    // Listen for foreground messages
    const setupListener = async () => {
      try {
        const payload = await onMessageListener();
        console.log('Foreground notification received:', payload);
        setNotification(payload as NotificationPayload);
        
        // Show browser notification for foreground messages
        if (payload && typeof payload === 'object') {
          const typedPayload = payload as NotificationPayload;
          if (typedPayload.notification) {
            new Notification(
              typedPayload.notification.title || 'CakeWait',
              {
                body: typedPayload.notification.body || '',
                icon: typedPayload.notification.icon || 'https://cdn-icons-png.flaticon.com/512/4213/4213652.png',
                badge: 'https://cdn-icons-png.flaticon.com/512/4213/4213652.png',
                vibrate: [200, 100, 200]
              }
            );
          }
        }
      } catch (error) {
        console.log('Error setting up message listener:', error);
        setIsSupported(false);
      }
    };

    setupListener();
  }, []);

  const requestPermission = async (): Promise<boolean> => {
    try {
      const token = await requestNotificationPermission();
      if (token) {
        setFcmToken(token);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error requesting notification permission:', error);
      setIsSupported(false);
      return false;
    }
  };

  return {
    fcmToken,
    notification,
    requestPermission,
    isSupported
  };
};
