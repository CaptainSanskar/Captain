# Firebase Push Notifications Setup Guide

## Overview
This guide will help you complete the Firebase Cloud Messaging (FCM) integration for push notifications in your CakeWait birthday tracker app.

## What's Already Done ✅

1. **Firebase SDK Installed** - `firebase` package added to project
2. **Firebase Configuration** - Your Firebase project config is set up in `utils/firebase.ts`
3. **Service Worker** - `firebase-messaging-sw.js` handles background notifications
4. **React Hook** - `useFirebaseNotifications` hook for managing FCM in React
5. **UI Integration** - Notification toggle and FCM token display in Settings
6. **App Integration** - Firebase notifications integrated into `App.tsx`

## What You Need to Do 🔧

### Step 1: Get Your VAPID Key

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project: **notefi-597b9**
3. Click on the **Settings gear icon** → **Project settings**
4. Navigate to the **Cloud Messaging** tab
5. Scroll down to **Web configuration**
6. Under **Web Push certificates**, you'll see your **Key pair** (VAPID key)
7. If you don't have one, click **Generate key pair**
8. Copy the key (it looks like: `BKxxx...xxx`)

### Step 2: Update VAPID Key in Code

Open `utils/firebase.ts` and replace the placeholder:

```typescript
const token = await getToken(messaging, {
  vapidKey: "YOUR_VAPID_KEY_HERE" // Replace with your actual VAPID key
});
```

With your actual key:

```typescript
const token = await getToken(messaging, {
  vapidKey: "BKxxx...xxx" // Your actual VAPID key
});
```

### Step 3: Enable Cloud Messaging API

1. In Firebase Console, go to **Cloud Messaging** tab
2. Make sure **Firebase Cloud Messaging API (V1)** is enabled
3. If not enabled, click the **Enable** button

## How to Test 🧪

### Test 1: Request Permission

1. Run your app: `npm run dev`
2. Click the **Bell icon** in the header or go to **Settings**
3. Toggle **Push Notifications** ON
4. Browser should show permission dialog
5. Click **Allow**
6. You should see "Firebase Connected ✓" in Settings
7. Your FCM token will appear at the bottom of Settings page

### Test 2: Send Test Notification from Firebase Console

1. Copy your FCM token from the Settings page
2. Go to Firebase Console → **Cloud Messaging** → **Send your first message**
3. Enter a notification title and body
4. Click **Send test message**
5. Paste your FCM token
6. Click the **+** button, then **Test**
7. You should receive the notification!

### Test 3: Send via API (Advanced)

Create a test script or use Postman:

```javascript
// Send to specific device
const sendNotification = async (fcmToken) => {
  const response = await fetch('https://fcm.googleapis.com/fcm/send', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'key=YOUR_SERVER_KEY' // From Firebase Console
    },
    body: JSON.stringify({
      to: fcmToken,
      notification: {
        title: '🎂 Birthday Today!',
        body: "It's John's birthday! Don't forget to wish them!",
        icon: 'https://cdn-icons-png.flaticon.com/512/4213/4213652.png',
      },
      data: {
        birthdayId: '123',
        type: 'today'
      }
    })
  });
  
  return response.json();
};
```

## Notification Behavior 📱

### Foreground (App Open)
- Custom hook receives message
- Browser notification shown automatically
- Logged in console
- Can add custom UI handling in `App.tsx`

### Background (App Closed)
- Service worker receives message
- Notification shown via `firebase-messaging-sw.js`
- Clicking notification opens/focuses app
- Vibration pattern applied

## Troubleshooting 🔍

### Issue: "Messaging is not supported"
**Solution**: Make sure you're using HTTPS or localhost (FCM doesn't work on HTTP)

### Issue: "No VAPID key provided"
**Solution**: Add your VAPID key in `utils/firebase.ts` (Step 2 above)

### Issue: "Service Worker registration failed"
**Solution**: 
- Make sure `firebase-messaging-sw.js` is in the public root
- Check browser console for specific errors
- Try clearing service workers in DevTools → Application → Service Workers

### Issue: Token is null
**Solution**:
- Ensure notification permission is granted
- Check if VAPID key is correct
- Verify Firebase project settings

### Issue: Not receiving notifications
**Solution**:
- Check if Cloud Messaging API is enabled in Firebase
- Verify FCM token is valid
- Check browser notification settings
- Test with Firebase Console first

## Production Deployment 🚀

### Important Notes:
1. **HTTPS Required**: FCM only works on HTTPS in production (localhost works for dev)
2. **Service Worker Path**: Ensure `firebase-messaging-sw.js` is accessible at root
3. **Token Storage**: Consider storing tokens in your backend for scheduled notifications
4. **Token Refresh**: Tokens can expire, implement refresh logic if needed

### Backend Integration (Optional)
To send scheduled birthday notifications:

1. Store FCM tokens in your database (Supabase)
2. Set up a backend service (Cloud Functions, Node.js server)
3. Schedule daily checks for birthdays
4. Send notifications to relevant users' tokens

Example Cloud Function:
```javascript
// Firebase Cloud Function
exports.checkBirthdays = functions.pubsub
  .schedule('every day 09:00')
  .onRun(async (context) => {
    // Query users with birthdays today
    // Get their FCM tokens
    // Send notifications
  });
```

## File Structure 📁

```
your-app/
├── utils/
│   └── firebase.ts              # Firebase config & messaging setup
├── hooks/
│   └── useFirebaseNotifications.ts  # React hook for FCM
├── components/
│   └── FCMTokenDisplay.tsx      # Display FCM token in Settings
├── firebase-messaging-sw.js     # Background notification handler
├── service-worker.js            # Existing PWA service worker
└── App.tsx                      # Main app with FCM integration
```

## Next Steps 🎯

1. ✅ Add your VAPID key (Step 2)
2. ✅ Test notifications (Steps above)
3. 🔄 (Optional) Set up backend for scheduled notifications
4. 🔄 (Optional) Add notification preferences per birthday
5. 🔄 (Optional) Implement notification history

## Resources 📚

- [Firebase Cloud Messaging Docs](https://firebase.google.com/docs/cloud-messaging)
- [Web Push Notifications](https://web.dev/push-notifications-overview/)
- [Service Workers](https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API)

## Support 💬

If you encounter issues:
1. Check browser console for errors
2. Verify all steps in this guide
3. Test with Firebase Console first
4. Check Firebase project settings

---

**Happy Birthday Tracking! 🎂🎉**
