# 🏗️ Firebase Push Notifications Architecture

## System Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                         User's Browser                           │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │                    React Application                      │  │
│  │                       (App.tsx)                           │  │
│  ├──────────────────────────────────────────────────────────┤  │
│  │                                                            │  │
│  │  useFirebaseNotifications Hook                            │  │
│  │  ├─ Request Permission                                    │  │
│  │  ├─ Get FCM Token                                         │  │
│  │  ├─ Listen for Messages                                   │  │
│  │  └─ Display Notifications                                 │  │
│  │                                                            │  │
│  └──────────────────────────────────────────────────────────┘  │
│                          ↕                                       │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │                   Firebase SDK                            │  │
│  │                (utils/firebase.ts)                        │  │
│  ├──────────────────────────────────────────────────────────┤  │
│  │  • initializeApp()                                        │  │
│  │  • getMessaging()                                         │  │
│  │  • getToken(vapidKey)                                     │  │
│  │  • onMessage()                                            │  │
│  └──────────────────────────────────────────────────────────┘  │
│                          ↕                                       │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │              Service Workers (Background)                 │  │
│  ├──────────────────────────────────────────────────────────┤  │
│  │                                                            │  │
│  │  [1] firebase-messaging-sw.js                             │  │
│  │      • onBackgroundMessage()                              │  │
│  │      • showNotification()                                 │  │
│  │      • notificationclick handler                          │  │
│  │                                                            │  │
│  │  [2] service-worker.js (PWA)                              │  │
│  │      • checkBirthdaysAndNotify()                          │  │
│  │      • IndexedDB access                                   │  │
│  │      • Periodic sync                                      │  │
│  │                                                            │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                   │
└─────────────────────────────────────────────────────────────────┘
                            ↕
┌─────────────────────────────────────────────────────────────────┐
│                    Firebase Cloud Messaging                      │
│                         (FCM Server)                             │
├─────────────────────────────────────────────────────────────────┤
│  • Token Registration                                            │
│  • Message Routing                                               │
│  • Delivery Tracking                                             │
│  • Analytics                                                     │
└─────────────────────────────────────────────────────────────────┘
                            ↕
┌─────────────────────────────────────────────────────────────────┐
│                      Message Sources                             │
├─────────────────────────────────────────────────────────────────┤
│  • Firebase Console (Manual Testing)                            │
│  • Backend API (Your Server) - Optional                         │
│  • Cloud Functions (Scheduled) - Optional                       │
│  • test_notification.html (Local Testing)                       │
└─────────────────────────────────────────────────────────────────┘
```

## Data Flow Diagrams

### 1. Token Registration Flow

```
User Opens App
      ↓
Click Bell Icon / Enable in Settings
      ↓
Request Notification Permission
      ↓
User Clicks "Allow"
      ↓
App calls requestNotificationPermission()
      ↓
Firebase SDK: getToken(vapidKey)
      ↓
FCM Server validates & generates token
      ↓
Token returned to app (150+ chars)
      ↓
Token stored in localStorage
      ↓
Token displayed in Settings page
      ↓
[Ready to receive notifications!]
```

### 2. Foreground Notification Flow

```
Message sent to FCM Server
      ↓
FCM routes to registered token
      ↓
App is OPEN (foreground)
      ↓
onMessage() listener triggered
      ↓
useFirebaseNotifications hook receives payload
      ↓
Browser Notification API called
      ↓
Notification displayed to user
      ↓
User clicks notification
      ↓
App window focused
```

### 3. Background Notification Flow

```
Message sent to FCM Server
      ↓
FCM routes to registered token
      ↓
App is CLOSED (background)
      ↓
firebase-messaging-sw.js wakes up
      ↓
onBackgroundMessage() triggered
      ↓
Service worker calls showNotification()
      ↓
Notification displayed by browser
      ↓
User clicks notification
      ↓
notificationclick event
      ↓
Service worker opens/focuses app window
```

### 4. Birthday Notification Flow

```
Daily Check Triggered (9 AM / 6 PM / etc.)
      ↓
service-worker.js: checkBirthdaysAndNotify()
      ↓
Access IndexedDB for birthday data
      ↓
Calculate days until each birthday
      ↓
Match conditions (today=0, tomorrow=1, week=7)
      ↓
For each match:
  ├─ Create notification payload
  ├─ Call showNotification()
  └─ Display to user
      ↓
User sees birthday reminder
      ↓
User clicks notification
      ↓
App opens to birthday details
```

## Component Interactions

### React Components

```
App.tsx
  ├─ useFirebaseNotifications() hook
  │    ├─ useState: fcmToken
  │    ├─ useState: notification
  │    ├─ useEffect: onMessageListener
  │    └─ requestPermission()
  │
  ├─ FCMTokenDisplay component
  │    ├─ Props: token
  │    └─ Copy button
  │
  ├─ Settings View
  │    ├─ Notification toggle
  │    └─ Firebase status indicator
  │
  └─ Header
       └─ Bell icon (notification button)
```

### Service Worker Coordination

```
Main Thread
  ├─ Registers firebase-messaging-sw.js
  ├─ Registers service-worker.js
  └─ Both workers active simultaneously

firebase-messaging-sw.js (FCM)
  ├─ Handles: FCM background messages
  ├─ Scope: Push notifications from server
  └─ Priority: FCM-specific tasks

service-worker.js (PWA)
  ├─ Handles: Local birthday checks
  ├─ Scope: Offline support, caching
  └─ Priority: App functionality
```

## State Management

### Token Lifecycle

```
┌─────────────────────────────────────┐
│         No Token (Initial)          │
└─────────────────────────────────────┘
                 ↓
         [User grants permission]
                 ↓
┌─────────────────────────────────────┐
│      Token Generated by FCM         │
│   (Stored in localStorage)          │
└─────────────────────────────────────┘
                 ↓
         [Token used for messaging]
                 ↓
┌─────────────────────────────────────┐
│      Token Valid (Active)           │
│   (Can receive notifications)       │
└─────────────────────────────────────┘
                 ↓
      [Token expires or app reset]
                 ↓
┌─────────────────────────────────────┐
│     Token Refresh Required          │
│   (Auto-refresh or manual)          │
└─────────────────────────────────────┘
```

### Notification States

```
notificationsEnabled: boolean
  ├─ false → Bell icon inactive
  └─ true  → Bell icon active, green indicator

fcmToken: string | null
  ├─ null → Not registered with FCM
  └─ string → Registered, can receive messages

fcmSupported: boolean
  ├─ false → Show fallback message
  └─ true → Firebase features available
```

## File Dependencies

```
index.html
  └─ Registers firebase-messaging-sw.js

App.tsx
  ├─ Imports useFirebaseNotifications
  ├─ Imports FCMTokenDisplay
  └─ Imports storage utilities

useFirebaseNotifications.ts
  └─ Imports utils/firebase.ts

utils/firebase.ts
  ├─ Firebase SDK
  └─ VAPID Key (USER MUST ADD)

firebase-messaging-sw.js
  ├─ Firebase Scripts (CDN)
  └─ Firebase Config

service-worker.js
  ├─ IndexedDB access
  └─ Local notification logic
```

## Key Configurations

### Firebase Project
```
Project ID:  notefi-597b9
Auth Domain: notefi-597b9.firebaseapp.com
API Key:     AIzaSyDILW03eCodSO1-jkvqVugiiHLx88-1uwI
```

### Notification Settings
```
Today:     9:00 AM  (birthday day)
Tomorrow:  6:00 PM  (day before)
Week:      10:00 AM (7 days before)
```

### Service Worker Scopes
```
firebase-messaging-sw.js → ./  (root)
service-worker.js        → ./  (root)
```

## Security Considerations

### VAPID Key
- Public key for web push
- Must be kept in client code
- Different from Server Key (private)

### Server Key
- Private key for API calls
- NEVER expose in client code
- Use only in backend/testing tools

### Token Storage
- Stored in localStorage
- Cleared on app reset
- Not sensitive (public device identifier)

## Performance Considerations

### Service Worker Registration
```
✅ Registered once on app load
✅ Cached by browser
✅ Updates automatically
✅ No performance impact
```

### Token Generation
```
✅ Generated once per device
✅ Cached in localStorage
✅ Reused across sessions
✅ Minimal overhead
```

### Message Delivery
```
✅ Push-based (no polling)
✅ Instant delivery
✅ Battery efficient
✅ Background capable
```

## Browser Support

| Browser | Version | Support |
|---------|---------|---------|
| Chrome  | 50+     | ✅ Full |
| Firefox | 44+     | ✅ Full |
| Edge    | 17+     | ✅ Full |
| Safari  | 16.4+   | ✅ Full (macOS 13+, iOS 16.4+) |
| Opera   | 37+     | ✅ Full |

## Future Enhancements

### Phase 1 (Current)
- ✅ Basic FCM integration
- ✅ Foreground/background notifications
- ✅ Manual testing tools

### Phase 2 (Recommended)
- 🔄 Backend API integration
- 🔄 Token storage in database
- 🔄 Scheduled server-side checks

### Phase 3 (Advanced)
- 🔄 Rich notifications with images
- 🔄 Notification history
- 🔄 Custom action buttons
- 🔄 Analytics integration

---

**This architecture supports:**
- ✅ Instant push notifications
- ✅ Background message handling
- ✅ Offline capability
- ✅ Multiple device support
- ✅ Scalable infrastructure
