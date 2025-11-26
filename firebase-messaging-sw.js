// Firebase Cloud Messaging Service Worker
importScripts('https://www.gstatic.com/firebasejs/10.7.1/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.7.1/firebase-messaging-compat.js');

// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDILW03eCodSO1-jkvqVugiiHLx88-1uwI",
  authDomain: "notefi-597b9.firebaseapp.com",
  projectId: "notefi-597b9",
  storageBucket: "notefi-597b9.firebasestorage.app",
  messagingSenderId: "204066819232",
  appId: "1:204066819232:web:16cc70316fb7716cca8dc5",
  measurementId: "G-V5SS70MFY7"
};

// Initialize Firebase in service worker
firebase.initializeApp(firebaseConfig);

// Get messaging instance
const messaging = firebase.messaging();

// Handle background messages
messaging.onBackgroundMessage((payload) => {
  console.log('[firebase-messaging-sw.js] Received background message:', payload);
  
  const notificationTitle = payload.notification?.title || 'CakeWait Notification';
  const notificationOptions = {
    body: payload.notification?.body || 'You have a new notification',
    icon: payload.notification?.icon || 'https://cdn-icons-png.flaticon.com/512/4213/4213652.png',
    badge: 'https://cdn-icons-png.flaticon.com/512/4213/4213652.png',
    vibrate: [200, 100, 200, 100, 200],
    data: payload.data || {},
    tag: payload.data?.birthdayId ? `birthday-${payload.data.birthdayId}` : 'default',
    requireInteraction: true,
    actions: [
      { action: 'open', title: 'Open App' },
      { action: 'dismiss', title: 'Dismiss' }
    ]
  };

  return self.registration.showNotification(notificationTitle, notificationOptions);
});

// Handle notification clicks
self.addEventListener('notificationclick', (event) => {
  console.log('[firebase-messaging-sw.js] Notification clicked:', event);
  
  event.notification.close();

  if (event.action === 'open' || !event.action) {
    event.waitUntil(
      clients.matchAll({ type: 'window', includeUncontrolled: true })
        .then((clientList) => {
          // Check if there's already a window open
          for (const client of clientList) {
            if (client.url.includes(self.location.origin) && 'focus' in client) {
              return client.focus();
            }
          }
          // Open new window if none exists
          if (clients.openWindow) {
            return clients.openWindow('./');
          }
        })
    );
  }
});
