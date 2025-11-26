
import { Birthday } from '../types';

export const DB_NAME = 'BirthdayDB';
export const DB_VERSION = 1;

export const registerServiceWorker = () => {
    // NOTE: Service worker is now registered in index.html
    // This function is kept for compatibility but does nothing
    // The combined firebase-messaging-sw.js handles everything
    console.log('✅ Service Worker registration handled by firebase-messaging-sw.js');
};

export const syncToIndexedDB = (birthdays: Birthday[]) => {
    // Safety check for SSR/Non-browser environments
    if (typeof window === 'undefined' || !window.indexedDB) return;

    const request = indexedDB.open(DB_NAME, DB_VERSION);
    
    request.onerror = (event: any) => {
        console.error('IndexedDB error:', event.target.error);
    };
    
    request.onupgradeneeded = (event: any) => {
        const db = event.target.result;
        if (!db.objectStoreNames.contains('birthdays')) {
            db.createObjectStore('birthdays', { keyPath: 'id' });
        }
    };

    request.onsuccess = (event: any) => {
        const db = event.target.result;
        const transaction = db.transaction(['birthdays'], 'readwrite');
        const store = transaction.objectStore('birthdays');
        
        const clearRequest = store.clear();
        
        clearRequest.onsuccess = () => {
            birthdays.forEach(birthday => {
                store.add(birthday);
            });
        };
        
        transaction.oncomplete = () => {
            // Trigger SW update if available
            if (navigator.serviceWorker.controller) {
                navigator.serviceWorker.controller.postMessage({
                    action: 'checkBirthdays'
                });
            }
        };
    };
};
