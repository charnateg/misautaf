import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppData, AppSettings } from '../types';

const STORAGE_KEY = '@misotaf_data';

export function getDefaultData(): AppData {
  return {
    objectives: [],
    globalStreak: 0,
    lastStreakDate: null,
    settings: {
      language: 'fr',
      notificationsEnabled: false,
      morningTime: '08:00',
      eveningTime: '20:00',
    } as AppSettings,
  };
}

export async function loadData(): Promise<AppData> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultData();
    const parsed = JSON.parse(raw) as AppData;
    const defaults = getDefaultData();
    // Migrate objectives: replace old frequency field with activeDays
    const objectives = (parsed.objectives ?? []).map((obj: any) => {
      if (!obj.activeDays) {
        return { ...obj, activeDays: [0, 1, 2, 3, 4, 5, 6] };
      }
      return obj;
    });
    return {
      ...defaults,
      ...parsed,
      objectives,
      settings: {
        ...defaults.settings,
        ...(parsed.settings ?? {}),
      },
    };
  } catch {
    return getDefaultData();
  }
}

export async function saveData(data: AppData): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (e) {
    console.warn('Failed to save data:', e);
  }
}
