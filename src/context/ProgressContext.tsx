import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';

export type WorkoutRecord = {
  date: string;
  exercisesCompleted: number;
  totalTime: number;
  skipped: number;
};

export type WeeklyProgressDay = {
  date: string;
  isCompleted: boolean;
};

type WeeklyProgress = {
  days: WeeklyProgressDay[];
  completedCount: number;
};

type ProgressContextValue = {
  currentStreak: number;
  totalWorkouts: number;
  totalMinutes: number;
  workoutHistory: WorkoutRecord[];
  addWorkout: (record: WorkoutRecord) => void;
  getWeeklyProgress: (referenceDate?: Date) => WeeklyProgress;
  resetProgress: () => void;
};

const ProgressContext = createContext<ProgressContextValue | undefined>(undefined);

const getDateKey = (date: Date) => {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, '0');
  const day = `${date.getDate()}`.padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const getStartOfDay = (date: Date) => {
  const start = new Date(date);
  start.setHours(0, 0, 0, 0);
  return start;
};

const getStreakFromHistory = (history: WorkoutRecord[]) => {
  if (history.length === 0) {
    return 0;
  }

  const dates = Array.from(
    new Set(history.map((record) => record.date))
  ).sort()
    .reverse();

  let streak = 0;
  let cursor = getStartOfDay(new Date());

  for (const dateKey of dates) {
    const expectedKey = getDateKey(cursor);
    if (dateKey !== expectedKey) {
      break;
    }
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  return streak;
};

export const ProgressProvider: React.FC<React.PropsWithChildren> = ({ children }) => {
  const [workoutHistory, setWorkoutHistory] = useState<WorkoutRecord[]>([]);
  const [currentStreak, setCurrentStreak] = useState(0);
  const [totalWorkouts, setTotalWorkouts] = useState(0);
  const [totalMinutes, setTotalMinutes] = useState(0);

  const addWorkout = useCallback((record: WorkoutRecord) => {
    setWorkoutHistory((prev) => {
      const next = [record, ...prev];
      setCurrentStreak(getStreakFromHistory(next));
      return next;
    });
    setTotalWorkouts((prev) => prev + 1);
    setTotalMinutes((prev) => prev + record.totalTime / 60);
  }, []);

  const getWeeklyProgress = useCallback(
    (referenceDate?: Date): WeeklyProgress => {
      const reference = getStartOfDay(referenceDate ?? new Date());
      const dayIndex = (reference.getDay() + 6) % 7;
      const start = new Date(reference);
      start.setDate(reference.getDate() - dayIndex);

      const completedDates = new Set(workoutHistory.map((record) => record.date));
      const days: WeeklyProgressDay[] = Array.from({ length: 7 }, (_, index) => {
        const day = new Date(start);
        day.setDate(start.getDate() + index);
        const dateKey = getDateKey(day);
        return {
          date: dateKey,
          isCompleted: completedDates.has(dateKey),
        };
      });

      const completedCount = days.filter((day) => day.isCompleted).length;

      return { days, completedCount };
    },
    [workoutHistory]
  );

  const resetProgress = useCallback(() => {
    setWorkoutHistory([]);
    setCurrentStreak(0);
    setTotalWorkouts(0);
    setTotalMinutes(0);
  }, []);

  const value = useMemo(
    () => ({
      currentStreak,
      totalWorkouts,
      totalMinutes,
      workoutHistory,
      addWorkout,
      getWeeklyProgress,
      resetProgress,
    }),
    [currentStreak, totalWorkouts, totalMinutes, workoutHistory, addWorkout, getWeeklyProgress, resetProgress]
  );

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
};

export const useProgress = () => {
  const context = useContext(ProgressContext);
  if (!context) {
    throw new Error('useProgress must be used within a ProgressProvider');
  }
  return context;
};
