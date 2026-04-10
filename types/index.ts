export interface Objective {
  id: string;
  title: string;
  activeDays: number[]; // 0=Sun, 1=Mon, 2=Tue, 3=Wed, 4=Thu, 5=Fri, 6=Sat
  startDate: string; // ISO date string YYYY-MM-DD
  originalDuration: number; // in calendar days
  currentDuration: number; // in calendar days, increases on failure
  completedDays: string[]; // ISO date strings of successful days
  failedDays: string[]; // ISO date strings of failed days
  pendingDays: string[]; // days awaiting validation (within grace period)
  isCompleted: boolean;
  isAbandoned: boolean;
  consecutiveSuccesses: number;
}

export interface AppSettings {
  language: 'fr' | 'en';
  notificationsEnabled: boolean;
  morningTime: string; // "HH:mm" e.g. "08:00"
  eveningTime: string; // "HH:mm" e.g. "20:00"
}

export interface AppData {
  objectives: Objective[];
  globalStreak: number;
  lastStreakDate: string | null;
  settings: AppSettings;
}
