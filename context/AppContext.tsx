import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { AppData, Objective, AppSettings } from '../types';
import { loadData, saveData } from '../utils/storage';
import {
  getTodayISO, getYesterdayISO, addDays,
  isActiveDay, countActiveDaysInRange, getObjectiveEndDate,
} from '../utils/dateUtils';

function generateId(): string {
  return `obj_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

function checkAndProcessOverdueDays(data: AppData): AppData {
  const today = getTodayISO();
  const yesterday = getYesterdayISO();
  let changed = false;

  const updatedObjectives = data.objectives.map((obj) => {
    if (obj.isCompleted || obj.isAbandoned) return obj;

    let updated = { ...obj };
    let objChanged = false;

    let cursor = obj.startDate;
    while (cursor < today) {
      // Only process active days
      if (isActiveDay(cursor, obj.activeDays)) {
        const isRecorded =
          updated.completedDays.includes(cursor) ||
          updated.failedDays.includes(cursor);

        if (!isRecorded) {
          if (cursor === yesterday) {
            if (!updated.pendingDays.includes(cursor)) {
              updated = { ...updated, pendingDays: [...updated.pendingDays, cursor] };
              objChanged = true;
            }
          } else {
            const pendingFiltered = updated.pendingDays.filter((d) => d !== cursor);
            const extension = updated.consecutiveSuccesses;
            updated = {
              ...updated,
              pendingDays: pendingFiltered,
              failedDays: [...updated.failedDays, cursor],
              currentDuration: updated.currentDuration + extension,
              consecutiveSuccesses: 0,
            };
            objChanged = true;
          }
        }
      }

      const d = new Date(cursor + 'T00:00:00');
      d.setDate(d.getDate() + 1);
      cursor = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    }

    const endDate = addDays(updated.startDate, updated.currentDuration);
    const totalActive = countActiveDaysInRange(updated.startDate, endDate, updated.activeDays);
    if (today > endDate && updated.failedDays.length === 0 && updated.completedDays.length >= totalActive) {
      updated = { ...updated, isCompleted: true };
      objChanged = true;
    }

    if (objChanged) changed = true;
    return updated;
  });

  if (!changed) return data;
  return { ...data, objectives: updatedObjectives };
}

function computeGlobalStreak(data: AppData): AppData {
  const today = getTodayISO();
  const yesterday = getYesterdayISO();
  const activeObjectives = data.objectives.filter((o) => !o.isCompleted && !o.isAbandoned);

  if (activeObjectives.length === 0) return data;

  // Only consider objectives that have today as an active day
  const dueTodayObjectives = activeObjectives.filter((o) => isActiveDay(today, o.activeDays));
  if (dueTodayObjectives.length === 0) return data;

  const allValidatedToday = dueTodayObjectives.every(
    (o) => o.completedDays.includes(today) || o.failedDays.includes(today)
  );
  if (!allValidatedToday) return data;

  const allSucceededToday = dueTodayObjectives.every((o) => o.completedDays.includes(today));

  if (!allSucceededToday) {
    if (data.lastStreakDate === today) return data;
    return { ...data, globalStreak: 0, lastStreakDate: today };
  }

  if (data.lastStreakDate === today) return data;
  const newStreak = data.lastStreakDate === yesterday ? data.globalStreak + 1 : 1;
  return { ...data, globalStreak: newStreak, lastStreakDate: today };
}

interface AppContextValue {
  data: AppData | null;
  isLoading: boolean;
  validateDay: (objectiveId: string, date: string, success: boolean) => Promise<void>;
  addObjective: (obj: Omit<Objective, 'id'>) => Promise<void>;
  deleteObjective: (id: string) => Promise<void>;
  updateSettings: (settings: AppSettings) => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    (async () => {
      let loaded = await loadData();
      loaded = checkAndProcessOverdueDays(loaded);
      loaded = computeGlobalStreak(loaded);
      await saveData(loaded);
      setData(loaded);
      setIsLoading(false);
    })();
  }, []);

  const updateData = useCallback(async (newData: AppData) => {
    const processed = computeGlobalStreak(newData);
    setData(processed);
    await saveData(processed);
  }, []);

  const validateDay = useCallback(
    async (objectiveId: string, date: string, success: boolean) => {
      if (!data) return;

      const updatedObjectives = data.objectives.map((obj) => {
        if (obj.id !== objectiveId) return obj;

        let updated = { ...obj, pendingDays: obj.pendingDays.filter((d) => d !== date) };

        if (success) {
          if (!updated.completedDays.includes(date)) {
            updated = {
              ...updated,
              completedDays: [...updated.completedDays, date],
              consecutiveSuccesses: updated.consecutiveSuccesses + 1,
            };
          }
        } else {
          if (!updated.failedDays.includes(date)) {
            const extension = updated.consecutiveSuccesses;
            updated = {
              ...updated,
              failedDays: [...updated.failedDays, date],
              currentDuration: updated.currentDuration + extension,
              consecutiveSuccesses: 0,
            };
          }
        }

        const today = getTodayISO();
        const endDate = addDays(updated.startDate, updated.currentDuration);
        const totalActive = countActiveDaysInRange(updated.startDate, endDate, updated.activeDays);
        if (today >= endDate && updated.failedDays.length === 0 && updated.completedDays.length >= totalActive) {
          updated = { ...updated, isCompleted: true };
        }

        return updated;
      });

      await updateData({ ...data, objectives: updatedObjectives });
    },
    [data, updateData]
  );

  const addObjective = useCallback(
    async (obj: Omit<Objective, 'id'>) => {
      if (!data) return;
      const newObj: Objective = { ...obj, id: generateId() };
      await updateData({ ...data, objectives: [...data.objectives, newObj] });
    },
    [data, updateData]
  );

  const deleteObjective = useCallback(
    async (id: string) => {
      if (!data) return;
      await updateData({ ...data, objectives: data.objectives.filter((o) => o.id !== id) });
    },
    [data, updateData]
  );

  const updateSettings = useCallback(
    async (settings: AppSettings) => {
      if (!data) return;
      await updateData({ ...data, settings });
    },
    [data, updateData]
  );

  return (
    <AppContext.Provider value={{ data, isLoading, validateDay, addObjective, deleteObjective, updateSettings }}>
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useAppContext must be used within AppProvider');
  return ctx;
}
