
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const NOTIFICATION_STORAGE_KEY = '@maptrix_notifications';
const NOTIFICATION_CHANNEL_ID = 'maptrix_safety';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

// Initialize notification permissions and Android channel.
export const initializeNotifications = async () => {
  try {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync(
        NOTIFICATION_CHANNEL_ID,
        {
          name: 'MAPTRIX Safety Alerts',
          description: 'Tunnel and emergency safety notifications',
          importance: Notifications.AndroidImportance.HIGH,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#00D4FF',
        }
      );
    }

    const existing =
      await Notifications.getPermissionsAsync();

    let finalStatus = existing.status;

    if (finalStatus !== 'granted') {
      const requested =
        await Notifications.requestPermissionsAsync();

      finalStatus = requested.status;
    }

    return finalStatus === 'granted';
  } catch (error) {
    console.error(
      'Notification initialization error:',
      error
    );

    return false;
  }
};

// Read saved notification history.
export const getNotificationHistory = async () => {
  try {
    const stored = await AsyncStorage.getItem(
      NOTIFICATION_STORAGE_KEY
    );

    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.error('Notification history error:', error);
    return [];
  }
};

// Save notification history.
const saveNotificationHistory = async (notifications) => {
  await AsyncStorage.setItem(
    NOTIFICATION_STORAGE_KEY,
    JSON.stringify(notifications)
  );
};

// Send a local notification and save it in MAPTRIX history.
export const sendLocalNotification = async ({
  title,
  body,
  type = 'general',
  data = {},
}) => {
  try {
    const hasPermission =
      await initializeNotifications();

    if (!hasPermission) {
      console.warn('Notification permission not granted.');
      return null;
    }

    const notificationId =
      await Notifications.scheduleNotificationAsync({
        content: {
          title,
          body,
          sound: true,
          data: {
            type,
            ...data,
          },
        },
        trigger: null,
      });

    const history = await getNotificationHistory();

    const newNotification = {
      id: notificationId,
      title,
      body,
      type,
      data,
      timestamp: new Date().toISOString(),
      isRead: false,
    };

    await saveNotificationHistory([
      newNotification,
      ...history,
    ]);

    return newNotification;
  } catch (error) {
    console.error('Notification sending error:', error);
    return null;
  }
};

// Mark a notification as read.
export const markNotificationAsRead = async (id) => {
  try {
    const history = await getNotificationHistory();

    const updated = history.map((item) =>
      item.id === id
        ? { ...item, isRead: true }
        : item
    );

    await saveNotificationHistory(updated);

    return updated;
  } catch (error) {
    console.error('Mark notification error:', error);
    return [];
  }
};

// Mark all notifications as read.
export const markAllNotificationsAsRead = async () => {
  try {
    const history = await getNotificationHistory();

    const updated = history.map((item) => ({
      ...item,
      isRead: true,
    }));

    await saveNotificationHistory(updated);

    return updated;
  } catch (error) {
    console.error('Mark all notifications error:', error);
    return [];
  }
};

// Clear notification history.
export const clearNotificationHistory = async () => {
  try {
    await AsyncStorage.removeItem(
      NOTIFICATION_STORAGE_KEY
    );

    await Notifications.dismissAllNotificationsAsync();

    return true;
  } catch (error) {
    console.error('Clear notification error:', error);
    return false;
  }
};
