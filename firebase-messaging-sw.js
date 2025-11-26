// Combined Service Worker - Firebase + PWA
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

// PWA Constants
const CACHE_NAME = 'cakewait-v1';
const DB_NAME = 'BirthdayDB';
const DB_VERSION = 1;

// ============== FIREBASE CLOUD MESSAGING ==============

// Handle background messages from Firebase
messaging.onBackgroundMessage((payload) => {
  console.log('[SW] Received background FCM message:', payload);
  
  const notificationTitle = payload.notification?.title || 'CakeWait Notification';
  const notificationOptions = {
    body: payload.notification?.body || 'You have a new notification',
    icon: payload.notification?.icon || './logo4.png',
    badge: './logo4.png',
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

// ============== PWA SERVICE WORKER ==============

// Install Service Worker
self.addEventListener('install', function(event) {
  console.log('[SW] Installing...');
  self.skipWaiting(); // Activate immediately
  
  event.waitUntil(
    caches.open(CACHE_NAME).then(function(cache) {
      return cache.addAll([
        './',
        './index.html',
        './manifest.json',
        './logo4.png'
      ]).catch(err => console.log('[SW] Cache addAll error (non-critical):', err));
    })
  );
});

// Activate Service Worker
self.addEventListener('activate', function(event) {
  console.log('[SW] Activated');
  event.waitUntil(self.clients.claim());
  // Start checking birthdays immediately
  checkBirthdaysAndNotify();
});

// Periodic Background Sync
self.addEventListener('periodicsync', function(event) {
  console.log('[SW] Periodic sync triggered:', event.tag);
  if (event.tag === 'check-birthdays') {
    event.waitUntil(checkBirthdaysAndNotify());
  }
});

// Background Sync (fallback)
self.addEventListener('sync', function(event) {
  console.log('[SW] Background sync triggered:', event.tag);
  if (event.tag === 'check-birthdays') {
    event.waitUntil(checkBirthdaysAndNotify());
  }
});

// ============== BIRTHDAY NOTIFICATIONS ==============

async function checkBirthdaysAndNotify() {
  try {
    const birthdays = await getAllBirthdaysFromDB();
    
    if (!birthdays || birthdays.length === 0) {
      console.log('[SW] No birthdays to check');
      return;
    }
    
    const today = new Date();
    const todayMonth = today.getMonth();
    const todayDate = today.getDate();
    
    for (const birthday of birthdays) {
      const parts = birthday.birthDate.split('-').map(Number);
      const birthMonth = parts[1] - 1; // Month is 0-indexed
      const birthDay = parts[2];
      
      const daysUntil = calculateDaysUntil(birthday.birthDate);
      
      // Birthday is TODAY
      if (birthMonth === todayMonth && birthDay === todayDate) {
        await sendNotification(
          '🎂 Birthday Today!',
          `It's ${birthday.name}'s birthday! Don't forget to wish them! 🎉`,
          { birthdayId: birthday.id, type: 'today' }
        );
      }
      // Birthday is TOMORROW
      else if (daysUntil === 1) {
        await sendNotification(
          '⏰ Birthday Tomorrow',
          `${birthday.name}'s birthday is tomorrow! Get ready! 🎈`,
          { birthdayId: birthday.id, type: 'tomorrow' }
        );
      }
      // Birthday is in 7 DAYS
      else if (daysUntil === 7) {
        await sendNotification(
          '📅 Birthday Next Week',
          `${birthday.name}'s birthday is in 7 days`,
          { birthdayId: birthday.id, type: 'week' }
        );
      }
    }
  } catch (error) {
    console.error('[SW] Error checking birthdays:', error);
  }
}

function sendNotification(title, body, data) {
  return self.registration.showNotification(title, {
    body: body,
    icon: './logo4.png',
    badge: './logo4.png',
    vibrate: [200, 100, 200, 100, 200],
    requireInteraction: true,
    tag: `birthday-${data.birthdayId}`,
    data: data,
    actions: [
      { action: 'open', title: 'Open App' },
      { action: 'dismiss', title: 'Dismiss' }
    ]
  });
}

function getAllBirthdaysFromDB() {
  return new Promise(function(resolve, reject) {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onerror = function() { reject(request.error); };
    request.onsuccess = function(event) {
      const db = event.target.result;
      if (!db.objectStoreNames.contains('birthdays')) {
        resolve([]);
        return;
      }
      const transaction = db.transaction(['birthdays'], 'readonly');
      const store = transaction.objectStore('birthdays');
      const getAllRequest = store.getAll();
      getAllRequest.onsuccess = function() { resolve(getAllRequest.result); };
      getAllRequest.onerror = function() { reject(getAllRequest.error); };
    };
  });
}

function calculateDaysUntil(birthDateString) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const parts = birthDateString.split('-').map(Number);
  const birth = new Date(parts[0], parts[1] - 1, parts[2]);
  
  let nextBirthday = new Date(today.getFullYear(), birth.getMonth(), birth.getDate());
  
  if (nextBirthday < today) {
    nextBirthday.setFullYear(today.getFullYear() + 1);
  }
  
  const diffTime = nextBirthday.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
}

// ============== NOTIFICATION CLICK HANDLER ==============

self.addEventListener('notificationclick', function(event) {
  console.log('[SW] Notification clicked:', event);
  event.notification.close();
  
  if (event.action === 'open' || event.action === '' || !event.action) {
    event.waitUntil(
      clients.matchAll({ type: 'window', includeUncontrolled: true })
        .then(function(clientList) {
          for (const client of clientList) {
            if (client.url.includes(self.location.origin) && 'focus' in client) {
              return client.focus();
            }
          }
          if (clients.openWindow) {
            return clients.openWindow('./');
          }
        })
    );
  }
});

// ============== MESSAGE HANDLER ==============

self.addEventListener('message', function(event) {
  console.log('[SW] Message received:', event.data);
  if (event.data.action === 'checkBirthdays') {
    event.waitUntil(checkBirthdaysAndNotify());
  }
});
