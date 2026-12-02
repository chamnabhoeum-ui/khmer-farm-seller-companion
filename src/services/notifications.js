import * as Notifications from 'expo-notifications';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Show the notification even while the app is open
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

export const LOW_STOCK = 5;

async function ensurePermission() {
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  const asked = await Notifications.requestPermissionsAsync();
  return asked.granted;
}

export async function notifyLowStock(title, body) {
  if (!(await getNotificationsEnabled())) return;
  if (!(await ensurePermission())) return;
  await Notifications.scheduleNotificationAsync({
    content: { title, body },
    trigger: null, // null means show right now
  });
}

export async function getNotificationsEnabled() {
  try {
    const v = await AsyncStorage.getItem('notificationsEnabled');
    return v !== 'false';
  } catch (e) {
    return true;
  }
}

export async function setNotificationsEnabled(on) {
  try {
    await AsyncStorage.setItem('notificationsEnabled', String(on));
  } catch (e) {}
  if (on) await ensurePermission();
}