import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface GamificationState {
  xp: number;
  level: number;
  streak: number;
  lastActiveDate: string;
  completedLessons: Record<string, boolean>; // "courseId_lessonId" -> true
  startedCourses: string[]; // course IDs
}

interface GamificationContextType extends GamificationState {
  addXp: (amount: number) => void;
  completeLesson: (courseId: string, lessonId: string) => void;
  isLessonCompleted: (courseId: string, lessonId: string) => boolean;
  getCourseProgress: (courseId: string, totalLessons: number) => number;
  getCompletedLessonsCount: (courseId: string) => number;
  getNextLesson: (courseId: string, allLessonIds: string[]) => string | null;
  startCourse: (courseId: string) => void;
  isCourseStarted: (courseId: string) => boolean;
  xpForNextLevel: number;
  xpInCurrentLevel: number;
}

const GamificationContext = createContext<GamificationContextType | null>(null);

const XP_PER_LEVEL = 200;
const XP_PER_LESSON = 50;
const XP_QUIZ_BONUS = 100;

function calculateLevel(xp: number): number {
  return 1 + Math.floor(xp / XP_PER_LEVEL);
}

function getToday(): string {
  return new Date().toISOString().split('T')[0];
}

function calculateStreak(lastDate: string, currentStreak: number): number {
  const today = getToday();
  if (lastDate === today) return currentStreak;
  
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = yesterday.toISOString().split('T')[0];
  
  if (lastDate === yesterdayStr) return currentStreak + 1;
  
  // Streak broken
  return 1;
}

const STORAGE_KEY = '@hackvision-gamification';

export function GamificationProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<GamificationState>({
    xp: 0,
    level: 1,
    streak: 0,
    lastActiveDate: '',
    completedLessons: {},
    startedCourses: [],
  });

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then(saved => {
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          const today = getToday();
          if (parsed.lastActiveDate && parsed.lastActiveDate !== today) {
            const yesterday = new Date();
            yesterday.setDate(yesterday.getDate() - 1);
            const yesterdayStr = yesterday.toISOString().split('T')[0];
            // Streak handling logic...
          }
          setState(parsed);
        } catch (e) {}
      }
    });
  }, []);

  useEffect(() => {
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const addXp = (amount: number) => {
    setState(prev => {
      const newXp = prev.xp + amount;
      const newLevel = calculateLevel(newXp);
      const today = getToday();
      const newStreak = prev.lastActiveDate ? calculateStreak(prev.lastActiveDate, prev.streak) : 1;
      
      return {
        ...prev,
        xp: newXp,
        level: newLevel,
        streak: newStreak,
        lastActiveDate: today,
      };
    });
  };

  const completeLesson = (courseId: string, lessonId: string) => {
    const key = `${courseId}_${lessonId}`;
    if (state.completedLessons[key]) return; // Already completed
    
    setState(prev => {
      const newXp = prev.xp + XP_PER_LESSON;
      const newLevel = calculateLevel(newXp);
      const today = getToday();
      const newStreak = prev.lastActiveDate ? calculateStreak(prev.lastActiveDate, prev.streak) : 1;
      
      return {
        ...prev,
        xp: newXp,
        level: newLevel,
        streak: newStreak,
        lastActiveDate: today,
        completedLessons: { ...prev.completedLessons, [key]: true },
        startedCourses: prev.startedCourses.includes(courseId)
          ? prev.startedCourses
          : [...prev.startedCourses, courseId],
      };
    });
  };

  const isLessonCompleted = (courseId: string, lessonId: string): boolean => {
    return !!state.completedLessons[`${courseId}_${lessonId}`];
  };

  const getCourseProgress = (courseId: string, totalLessons: number): number => {
    if (totalLessons === 0) return 0;
    const completed = getCompletedLessonsCount(courseId);
    return Math.round((completed / totalLessons) * 100);
  };

  const getCompletedLessonsCount = (courseId: string): number => {
    return Object.keys(state.completedLessons).filter(k => k.startsWith(`${courseId}_`)).length;
  };

  const getNextLesson = (courseId: string, allLessonIds: string[]): string | null => {
    for (const lid of allLessonIds) {
      if (!state.completedLessons[`${courseId}_${lid}`]) return lid;
    }
    return null; // All completed
  };

  const startCourse = (courseId: string) => {
    if (!state.startedCourses.includes(courseId)) {
      setState(prev => ({
        ...prev,
        startedCourses: [...prev.startedCourses, courseId],
      }));
    }
  };

  const isCourseStarted = (courseId: string): boolean => {
    return state.startedCourses.includes(courseId);
  };

  const xpInCurrentLevel = state.xp % XP_PER_LEVEL;
  const xpForNextLevel = XP_PER_LEVEL;

  return (
    <GamificationContext.Provider value={{
      ...state,
      addXp,
      completeLesson,
      isLessonCompleted,
      getCourseProgress,
      getCompletedLessonsCount,
      getNextLesson,
      startCourse,
      isCourseStarted,
      xpForNextLevel,
      xpInCurrentLevel,
    }}>
      {children}
    </GamificationContext.Provider>
  );
}

export function useGamification() {
  const ctx = useContext(GamificationContext);
  if (!ctx) throw new Error('useGamification must be used within GamificationProvider');
  return ctx;
}

export { XP_PER_LESSON, XP_QUIZ_BONUS };
