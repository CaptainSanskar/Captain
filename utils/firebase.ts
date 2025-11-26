// Firebase Configuration and Messaging Setup
import { initializeApp } from "firebase/app";
import { getMessaging, getToken, onMessage, isSupported } from "firebase/messaging";

const firebaseConfig = {
  apiKey: "AIzaSyDILW03eCodSO1-jkvqVugiiHLx88-1uwI",
  authDomain: "notefi-597b9.firebaseapp.com",
  projectId: "notefi-597b9",
  storageBucket: "notefi-597b9.firebasestorage.app",
  messagingSenderId: "204066819232",
  appId: "1:204066819232:web:16cc70316fb7716cca8dc5",
  measurementId: "G-V5SS70MFY7"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Cloud Messaging
let messaging: any = null;

// Check if messaging is supported (not in all browsers)
const initializeMessaging = async () => {
  try {
    const supported = await isSupported();
    if (supported) {
      messaging = getMessaging(app);
      return messaging;
    } else {
      console.warn("Firebase Messaging is not supported in this browser");
      return null;
    }
  } catch (error) {
    console.error("Error initializing Firebase Messaging:", error);
    return null;
  }
};

// Request notification permission and get FCM token
export const requestNotificationPermission = async (): Promise<string | null> => {
  try {
    // Initialize messaging if not already done
    if (!messaging) {
      await initializeMessaging();
    }

    if (!messaging) {
      console.warn("Messaging not available");
      return null;
    }

    // Request permission
    const permission = await Notification.requestPermission();
    
    if (permission === "granted") {
      console.log("Notification permission granted.");
      
      // Get FCM token
      const token = await getToken(messaging, {
        vapidKey: "BAtwcl058bCnhJrd6iLv2_HvwFfHRN5K_KQZ9HMXxlC0ZIA8uaphVgSwZtmkL5L0LVU_3tlKVVhfdERDpporu9w"
      });
      
      if (token) {
        console.log("FCM Token:", token);
        // Store token in localStorage for later use
        localStorage.setItem("fcm_token", token);
        return token;
      } else {
        console.log("No registration token available.");
        return null;
      }
    } else {
      console.log("Notification permission denied.");
      return null;
    }
  } catch (error) {
    console.error("Error getting notification permission:", error);
    return null;
  }
};

// Listen for foreground messages
export const onMessageListener = () =>
  new Promise((resolve) => {
    if (!messaging) {
      initializeMessaging().then((msg) => {
        if (msg) {
          onMessage(msg, (payload) => {
            console.log("Message received in foreground:", payload);
            resolve(payload);
          });
        }
      });
    } else {
      onMessage(messaging, (payload) => {
        console.log("Message received in foreground:", payload);
        resolve(payload);
      });
    }
  });

// Get stored FCM token
export const getFCMToken = (): string | null => {
  return localStorage.getItem("fcm_token");
};

// Initialize Firebase on module load
initializeMessaging();

export { app, messaging };
