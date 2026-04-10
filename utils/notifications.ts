import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import Constants, { ExecutionEnvironment } from 'expo-constants';
import { AppSettings } from '../types';
import { t } from './i18n';

export const isExpoGo =
  Constants.executionEnvironment === ExecutionEnvironment.StoreClient;

export async function requestPermissions(): Promise<boolean> {
  if (isExpoGo) return false;
  try {
    const { status: existing } = await Notifications.getPermissionsAsync();
    if (existing === 'granted') return true;
    const { status } = await Notifications.requestPermissionsAsync();
    return status === 'granted';
  } catch {
    return false;
  }
}

function parseTime(time: string): { hour: number; minute: number } {
  const [h, m] = time.split(':').map(Number);
  return { hour: h ?? 8, minute: m ?? 0 };
}

export async function scheduleMorningNotification(time: string, lang: 'fr' | 'en'): Promise<void> {
  if (isExpoGo) return;
  const { hour, minute } = parseTime(time);
  try {
    await Notifications.cancelScheduledNotificationAsync('morning-reminder').catch(() => {});
    await Notifications.scheduleNotificationAsync({
      identifier: 'morning-reminder',
      content: {
        title: '🔥 Misotaf',
        body: lang === 'fr'
          ? "Bonne journée ! N'oubliez pas vos objectifs. 💪"
          : "Good morning! Don't forget your objectives. 💪",
        sound: true,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour,
        minute,
      },
    });
  } catch (e) {
    console.warn('scheduleMorningNotification failed:', e);
  }
}

export async function scheduleEveningNotification(time: string, lang: 'fr' | 'en'): Promise<void> {
  if (isExpoGo) return;
  const { hour, minute } = parseTime(time);
  try {
    await Notifications.cancelScheduledNotificationAsync('evening-reminder').catch(() => {});
    await Notifications.scheduleNotificationAsync({
      identifier: 'evening-reminder',
      content: {
        title: '🌙 Misotaf',
        body: lang === 'fr'
          ? "N'oubliez pas de valider vos objectifs du jour !"
          : "Don't forget to validate today's objectives!",
        sound: true,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour,
        minute,
      },
    });
  } catch (e) {
    console.warn('scheduleEveningNotification failed:', e);
  }
}

export async function cancelAllNotifications(): Promise<void> {
  if (isExpoGo) return;
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
  } catch { /* ignore */ }
}

export async function setupNotifications(settings: AppSettings): Promise<void> {
  if (isExpoGo) return;
  await cancelAllNotifications();
  if (!settings.notificationsEnabled) return;

  const granted = await requestPermissions();
  if (!granted) return;

  if (Platform.OS === 'android') {
    try {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'default',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#4ecdc4',
      });
    } catch { /* ignore */ }
  }

  await scheduleMorningNotification(settings.morningTime, settings.language);
  await scheduleEveningNotification(settings.eveningTime, settings.language);
}
