# 🔔 Firebase Push Notifications - Quick Start

## What's New?

Your CakeWait app now supports **Firebase Cloud Messaging (FCM)** for push notifications! 🎉

## Quick Setup (2 Minutes)

### 1. Get Your VAPID Key
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select project: **notefi-597b9**
3. **Settings** → **Cloud Messaging** → **Web Push certificates**
4. Copy the key (looks like: `BKxxx...`)

### 2. Update Code
Open `utils/firebase.ts` line 42 and paste your key:
```typescript
vapidKey: "BKxxx...your-key-here...xxx"
```

### 3. Test It!
```bash
npm run dev
```
- Click bell icon in app
- Allow notifications
- Copy FCM token from Settings
- Send test from Firebase Console

## That's It! 🚀

**Need more details?** See [FIREBASE_SETUP_GUIDE.md](./FIREBASE_SETUP_GUIDE.md)

## Features

✅ Birthday today notifications (9 AM)  
✅ Tomorrow reminders (6 PM)  
✅ One-week advance notices  
✅ Background notifications  
✅ Works when app is closed  
✅ Click to open app  

## Files Added

- `utils/firebase.ts` - Firebase config
- `hooks/useFirebaseNotifications.ts` - React hook
- `firebase-messaging-sw.js` - Service worker
- `components/FCMTokenDisplay.tsx` - Token display
- `test_notification.html` - Testing tool

## Support

📖 [Complete Setup Guide](./FIREBASE_SETUP_GUIDE.md)  
📊 [Integration Summary](./FIREBASE_INTEGRATION_SUMMARY.md)  
🔥 [Firebase Console](https://console.firebase.google.com/project/notefi-597b9)

---

**Happy Birthday Tracking!** 🎂
