import { useState, useEffect, useCallback } from 'react';
import { AppData, Objective, AppSettings } from '../types';
import { loadData, saveData } from '../utils/storage';
import { getTodayISO, getYesterdayISO, addDays, getObjectiveEndDate } from '../utils/dateUtils';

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

    // Build list of days since start that should have been validated
    // For each day that is older than yesterday (> D+1 grace) and not in any list → auto-fail
    const startDate = obj.startDate;
    const endDate = getObjectiveEndDate(obj);

    // Iterate through dates from startDate to yesterday (exclusive of today)
    let cursor = startDate;
    while (cursor < today) {
      const isRecorded =
        updated.completedDays.includes(cursor) ||
        updated.failedDays.includes(cursor);

      if (!isRecorded) {
        // Grace period: yesterday can still be validated today
        if (cursor === yesterday) {
          // Add to pending if not already there
          if (!updated.pendingDays.includes(cursor)) {
            updated = { ...updated, pendingDays: [...updated.pendingDays, cursor] };
            objChanged = true;
          }
        } else {
          // Older than yesterday and not validated → auto-fail
          if (!updated.pendingDays.includes(cursor)) {
            // Auto-fail: extend duration
            const extension = updated.consecutiveSuccesses;
            updated = {
              ...updated,
              failedDays: [...updated.failedDays, cursor],
              currentDuration: updated.currentDuration + extension,
              consecutiveSuccesses: 0,
            };
            objChanged = true;
          } else {
            // Was in pending but grace period expired → auto-fail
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

      // Advance cursor
      const d = new Date(cursor + 'T00:00:00');
      d.setDate(d.getDate() + 1);
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      cursor = `${y}-${m}-${day}`;
    }

    // Check if objective is completed (all required days done)
    const newEndDate = addDays(updated.startDate, updated.currentDuration);
    if (today > newEndDate && updated.failedDays.length === 0) {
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
  const activeObjectives = data.objectives.filter((o) => !o.isCompleted && !o.isAbandoned);

  if (activeObjectives.length === 0) return data;

  const allValidatedToday = activeObjectives.every(
    (o) => o.completedDays.includes(today) || o.failedDays.includes(today)
  );

  if (!allValidatedToday) return data;

  const allSucceededToday = activeObjectives.every((o) => o.completedDays.includes(today));

  if (!allSucceededToday) {
    // At least one failed today → reset streak
    if (data.lastStreakDate === today) return data; // already processed
    return { ...data, globalStreak: 0, lastStreakDate: today };
  }

  // All succeeded today
  if (data.lastStreakDate === today) return data; // already updated

  const yesterday = getYesterdayISO();
  const newStreak =
    data.lastStreakDate === yesterday ? data.globalStreak + 1 : 1;

  return { ...data, globalStreak: newStreak, lastStreakDate: today };
}

export function useAppData() {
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

        let updated = { ...obj };

        // Remove from pending if it was there
        updated = { ...updated, pendingDays: updated.pendingDays.filter((d) => d !== date) };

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

        // Check completion
        const today = getTodayISO();
        const endDate = addDays(updated.startDate, updated.currentDuration);
        if (today >= endDate && updated.failedDays.length === 0 && updated.completedDays.length >= updated.currentDuration) {
          updated = { ...updated, isCompleted: true };
        }

        return updated;
      });

      const newData: AppData = { ...data, objectives: updatedObjectives };
      await updateData(newData);
    },
    [data, updateData]
  );

  const addObjective = useCallback(
    async (obj: Omit<Objective, 'id'>) => {
      if (!data) return;
      const newObj: Objective = { ...obj, id: generateId() };
      const newData: AppData = {
        ...data,
        objectives: [...data.objectives, newObj],
      };
      await updateData(newData);
    },
    [data, updateData]
  );

  const deleteObjective = useCallback(
    async (id: string) => {
      if (!data) return;
      const newData: AppData = {
        ...data,
        objectives: data.objectives.filter((o) => o.id !== id),
      };
      await updateData(newData);
    },
    [data, updateData]
  );

  const updateSettings = useCallback(
    async (settings: AppSettings) => {
      if (!data) return;
      const newData: AppData = { ...data, settings };
      await updateData(newData);
    },
    [data, updateData]
  );

  return {
    data,
    isLoading,
    updateData,
    validateDay,
    addObjective,
    deleteObjective,
    updateSettings,
  };
}
