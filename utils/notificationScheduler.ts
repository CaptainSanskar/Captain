// Notification Scheduler Utility
// This file contains helper functions for scheduling and sending birthday notifications

import { Birthday } from '../types';
import { calculateDaysUntil } from './dateUtils';

// Store scheduled notification times
const NOTIFICATION_TIMES = {
  today: { hour: 9, minute: 0 },      // 9:00 AM on birthday
  tomorrow: { hour: 18, minute: 0 },  // 6:00 PM day before
  week: { hour: 10, minute: 0 }       // 10:00 AM, 7 days before
};

/**
 * Check if a birthday notification should be sent
 * @param birthday - Birthday object
 * @param type - Notification type (today, tomorrow, week)
 * @returns boolean - Whether notification should be sent
 */
export const shouldSendNotification = (
  birthday: Birthday,
  type: 'today' | 'tomorrow' | 'week'
): boolean => {
  if (!birthday.notificationEnabled) return false;
  
  const daysUntil = calculateDaysUntil(birthday.birthDate);
  
  switch (type) {
    case 'today':
      return daysUntil === 0;
    case 'tomorrow':
      return daysUntil === 1;
    case 'week':
      return daysUntil === 7;
    default:
      return false;
  }
};

/**
 * Get notification payload for a birthday
 * @param birthday - Birthday object
 * @param type - Notification type
 * @returns Notification payload
 */
export const getNotificationPayload = (
  birthday: Birthday,
  type: 'today' | 'tomorrow' | 'week'
) => {
  const payloads = {
    today: {
      title: '🎂 Birthday Today!',
      body: `It's ${birthday.name}'s birthday! Don't forget to wish them! 🎉`,
      icon: 'https://cdn-icons-png.flaticon.com/512/4213/4213652.png',
      tag: `birthday-today-${birthday.id}`,
    },
    tomorrow: {
      title: '⏰ Birthday Tomorrow',
      body: `${birthday.name}'s birthday is tomorrow! Get ready! 🎈`,
      icon: 'https://cdn-icons-png.flaticon.com/512/4213/4213652.png',
      tag: `birthday-tomorrow-${birthday.id}`,
    },
    week: {
      title: '📅 Birthday Next Week',
      body: `${birthday.name}'s birthday is in 7 days. Time to plan!`,
      icon: 'https://cdn-icons-png.flaticon.com/512/4213/4213652.png',
      tag: `birthday-week-${birthday.id}`,
    },
  };

  return {
    notification: payloads[type],
    data: {
      birthdayId: birthday.id,
      type,
      name: birthday.name,
      date: birthday.birthDate,
    },
  };
};

/**
 * Send notification via FCM (requires backend implementation)
 * This is a placeholder for backend integration
 */
export const sendFCMNotification = async (
  fcmToken: string,
  payload: any
): Promise<boolean> => {
  // This would typically be called from your backend
  // Example: POST to your backend API which then sends via FCM
  
  console.log('Sending FCM notification:', { fcmToken, payload });
  
  // Backend endpoint example:
  // const response = await fetch('YOUR_BACKEND_URL/send-notification', {
  //   method: 'POST',
  //   headers: { 'Content-Type': 'application/json' },
  //   body: JSON.stringify({ fcmToken, payload })
  // });
  
  // return response.ok;
  
  return true;
};

/**
 * Schedule local notifications (browser API)
 * Note: This uses the Notifications API, not FCM
 */
export const scheduleLocalNotification = (
  birthday: Birthday,
  type: 'today' | 'tomorrow' | 'week'
) => {
  if (!('Notification' in window) || Notification.permission !== 'granted') {
    console.warn('Notifications not available or permission not granted');
    return;
  }

  const payload = getNotificationPayload(birthday, type);
  
  // Show immediate notification
  const notification = new Notification(payload.notification.title, {
    body: payload.notification.body,
    icon: payload.notification.icon,
    badge: payload.notification.icon,
    tag: payload.notification.tag,
    vibrate: [200, 100, 200],
    requireInteraction: type === 'today', // Only require interaction for today's birthdays
    data: payload.data,
  });

  notification.onclick = () => {
    window.focus();
    notification.close();
  };
};

/**
 * Check all birthdays and send appropriate notifications
 */
export const checkAndNotifyBirthdays = (
  birthdays: Birthday[],
  fcmToken: string | null
) => {
  birthdays.forEach((birthday) => {
    // Check for today's birthdays
    if (shouldSendNotification(birthday, 'today')) {
      scheduleLocalNotification(birthday, 'today');
      if (fcmToken) {
        const payload = getNotificationPayload(birthday, 'today');
        sendFCMNotification(fcmToken, payload);
      }
    }

    // Check for tomorrow's birthdays
    if (shouldSendNotification(birthday, 'tomorrow')) {
      scheduleLocalNotification(birthday, 'tomorrow');
      if (fcmToken) {
        const payload = getNotificationPayload(birthday, 'tomorrow');
        sendFCMNotification(fcmToken, payload);
      }
    }

    // Check for birthdays in 7 days
    if (shouldSendNotification(birthday, 'week')) {
      scheduleLocalNotification(birthday, 'week');
      if (fcmToken) {
        const payload = getNotificationPayload(birthday, 'week');
        sendFCMNotification(fcmToken, payload);
      }
    }
  });
};

/**
 * Get last notification check time
 */
export const getLastNotificationCheck = (): Date | null => {
  const lastCheck = localStorage.getItem('last_notification_check');
  return lastCheck ? new Date(lastCheck) : null;
};

/**
 * Set last notification check time
 */
export const setLastNotificationCheck = () => {
  localStorage.setItem('last_notification_check', new Date().toISOString());
};

/**
 * Check if notification check is needed (once per day)
 */
export const shouldCheckNotifications = (): boolean => {
  const lastCheck = getLastNotificationCheck();
  if (!lastCheck) return true;

  const now = new Date();
  const hoursSinceLastCheck = (now.getTime() - lastCheck.getTime()) / (1000 * 60 * 60);
  
  // Check at least once every 24 hours
  return hoursSinceLastCheck >= 24;
};
