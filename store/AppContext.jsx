import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { todayKey, keyFromDate } from '../utils/date';

const AppContext = createContext(null);

export const LEVELS = [
  { level: 1, name: 'Seedling',  emoji: '🌱', minXP: 0 },
  { level: 2, name: 'Sprout',    emoji: '🌿', minXP: 150 },
  { level: 3, name: 'Sapling',   emoji: '🌳', minXP: 400 },
  { level: 4, name: 'Builder',   emoji: '🏗️',  minXP: 800 },
  { level: 5, name: 'Achiever',  emoji: '🎯', minXP: 1500 },
  { level: 6, name: 'Champion',  emoji: '🏆', minXP: 2500 },
  { level: 7, name: 'Master',    emoji: '👑', minXP: 4000 },
  { level: 8, name: 'Legend',    emoji: '⭐', minXP: 6000 },
];

export const ACHIEVEMENT_DEFS = [
  { id: 'first_complete', name: 'First Step',    emoji: '👣', desc: 'Completed your first habit' },
  { id: 'streak_3',       name: 'Hat Trick',     emoji: '🎩', desc: '3-day streak on any habit' },
  { id: 'streak_7',       name: 'Week Warrior',  emoji: '⚔️', desc: '7-day streak on any habit' },
  { id: 'streak_30',      name: 'Iron Will',     emoji: '🦾', desc: '30-day streak on any habit' },
  { id: 'perfect_day',    name: 'Perfect Day',   emoji: '🌟', desc: 'Completed every habit in one day' },
  { id: 'five_habits',    name: 'Habit Builder', emoji: '🏗️', desc: 'Created 5 or more habits' },
  { id: 'level_3',        name: 'Rising Star',   emoji: '🌠', desc: 'Reached Sapling level' },
];

const INITIAL_HABITS = [
  { id: '1', name: 'Morning workout', emoji: '🏋️', type: 'binary', target: 1, createdAt: new Date().toISOString() },
  { id: '2', name: 'Read for 20 min', emoji: '📚', type: 'binary', target: 1, createdAt: new Date().toISOString() },
  { id: '3', name: 'Drink water',     emoji: '💧', type: 'volume', target: 8, createdAt: new Date().toISOString() },
  { id: '4', name: 'Meditate',        emoji: '🧘', type: 'binary', target: 1, createdAt: new Date().toISOString() },
];

const INITIAL_CHALLENGES = [
  { id: 'kickstart',    name: '3-Day Kickstart', description: 'Complete all your habits for 3 consecutive days', emoji: '🚀', durationDays: 3,  startDate: null, completedAt: null },
  { id: 'week_warrior', name: 'Week Warrior',    description: 'Complete all habits for 7 days straight',        emoji: '⚔️', durationDays: 7,  startDate: null, completedAt: null },
  { id: 'month_master', name: 'Month Master',    description: '30 days of unbroken habit chains',               emoji: '👑', durationDays: 30, startDate: null, completedAt: null },
];

export const AppProvider = ({ children }) => {
  const [habits, setHabits]                       = useState(INITIAL_HABITS);
  const [completions, setCompletions]             = useState({});
  const [challenges, setChallenges]               = useState(INITIAL_CHALLENGES);
  const [settings, setSettingsState]              = useState({ morningTime: '08:00', eveningTime: '20:00' });
  const [xp, setXp]                               = useState(0);
  const [earnedAchievements, setEarnedAchievements] = useState([]);
  const [habitNotes, setHabitNotesState]          = useState({});
  const [loaded, setLoaded]                       = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const [h, c, ch, s, x, a, n] = await Promise.all([
          AsyncStorage.getItem('habits_v2'),
          AsyncStorage.getItem('completions_v2'),
          AsyncStorage.getItem('challenges_v2'),
          AsyncStorage.getItem('settings_v2'),
          AsyncStorage.getItem('xp_v2'),
          AsyncStorage.getItem('achievements_v2'),
          AsyncStorage.getItem('habitNotes_v2'),
        ]);
        if (h) setHabits(JSON.parse(h));
        if (c) setCompletions(JSON.parse(c));
        if (ch) {
          const saved = JSON.parse(ch);
          setChallenges(INITIAL_CHALLENGES.map((ic) => saved.find((sc) => sc.id === ic.id) || ic));
        }
        if (s) setSettingsState(JSON.parse(s));
        if (x) setXp(parseInt(x) || 0);
        if (a) setEarnedAchievements(JSON.parse(a));
        if (n) setHabitNotesState(JSON.parse(n));
      } catch (_) {}
      setLoaded(true);
    })();
  }, []);

  useEffect(() => { if (loaded) AsyncStorage.setItem('habits_v2',       JSON.stringify(habits));              }, [habits,              loaded]);
  useEffect(() => { if (loaded) AsyncStorage.setItem('completions_v2',  JSON.stringify(completions));         }, [completions,         loaded]);
  useEffect(() => { if (loaded) AsyncStorage.setItem('challenges_v2',   JSON.stringify(challenges));          }, [challenges,          loaded]);
  useEffect(() => { if (loaded) AsyncStorage.setItem('settings_v2',     JSON.stringify(settings));            }, [settings,            loaded]);
  useEffect(() => { if (loaded) AsyncStorage.setItem('xp_v2',           String(xp));                         }, [xp,                  loaded]);
  useEffect(() => { if (loaded) AsyncStorage.setItem('achievements_v2', JSON.stringify(earnedAchievements));  }, [earnedAchievements,  loaded]);
  useEffect(() => { if (loaded) AsyncStorage.setItem('habitNotes_v2',   JSON.stringify(habitNotes));          }, [habitNotes,          loaded]);

  const getCount   = (habitId, key = todayKey()) => completions[key]?.[habitId] ?? 0;
  const isComplete = (habit,  key = todayKey()) => getCount(habit.id, key) >= habit.target;

  const increment = (habitId) => {
    const key = todayKey();
    setCompletions((prev) => {
      const day   = { ...(prev[key] || {}) };
      const habit = habits.find((h) => h.id === habitId);
      if (!habit) return prev;
      const cur = day[habitId] ?? 0;
      day[habitId] = habit.type === 'binary'
        ? (cur >= 1 ? 0 : 1)
        : Math.min(cur + 1, habit.target * 2);
      return { ...prev, [key]: day };
    });
  };

  const decrement = (habitId) => {
    const key = todayKey();
    setCompletions((prev) => {
      const day = { ...(prev[key] || {}) };
      day[habitId] = Math.max((day[habitId] ?? 0) - 1, 0);
      return { ...prev, [key]: day };
    });
  };

  const getStreak = (habit) => {
    let streak = 0;
    const d = new Date();
    if (!isComplete(habit, todayKey())) d.setDate(d.getDate() - 1);
    while (streak < 365) {
      if (isComplete(habit, keyFromDate(d))) { streak++; d.setDate(d.getDate() - 1); }
      else break;
    }
    return streak;
  };

  const getBestStreak = (habit) => {
    let best = 0, cur = 0;
    for (let i = 89; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      if (isComplete(habit, keyFromDate(d))) { cur++; best = Math.max(best, cur); }
      else cur = 0;
    }
    return best;
  };

  const addHabit = (name, emoji, type, target) => {
    const id = Date.now().toString();
    setHabits((prev) => [
      ...prev,
      { id, name: name.trim(), emoji, type, target: type === 'binary' ? 1 : Math.max(1, parseInt(target) || 1), createdAt: new Date().toISOString() },
    ]);
    return id;
  };

  const deleteHabit = (id) => setHabits((prev) => prev.filter((h) => h.id !== id));

  const updateHabit = (id, updates) =>
    setHabits((prev) => prev.map((h) => (h.id === id ? { ...h, ...updates } : h)));

  const getTodayProgress = () => {
    const done = habits.filter((h) => isComplete(h)).length;
    return { done, total: habits.length, pct: habits.length > 0 ? done / habits.length : 0 };
  };

  const allDoneToday = () => habits.length > 0 && habits.every((h) => isComplete(h));

  const startChallenge = (id) =>
    setChallenges((prev) => prev.map((c) => (c.id === id ? { ...c, startDate: todayKey(), completedAt: null } : c)));

  const getChallengeProgress = (challenge) => {
    if (!challenge.startDate) return 0;
    let count = 0;
    for (let i = 0; i < challenge.durationDays; i++) {
      const d = new Date(challenge.startDate + 'T12:00:00');
      d.setDate(d.getDate() + i);
      if (habits.every((h) => isComplete(h, keyFromDate(d)))) count++;
    }
    return count;
  };

  const markChallengeComplete = (id) =>
    setChallenges((prev) => prev.map((c) => (c.id === id ? { ...c, completedAt: new Date().toISOString() } : c)));

  const getWeeklyData = () =>
    Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      const key  = keyFromDate(d);
      const done = habits.filter((h) => isComplete(h, key)).length;
      return { key, pct: habits.length > 0 ? done / habits.length : 0, done, total: habits.length, label: ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'][d.getDay()] };
    });

  const getHabitHistory = (habitId, days = 30) => {
    const habit = habits.find((h) => h.id === habitId);
    return Array.from({ length: days }, (_, i) => {
      const d   = new Date();
      d.setDate(d.getDate() - (days - 1 - i));
      const key = keyFromDate(d);
      const count = getCount(habitId, key);
      return { key, count, done: habit ? count >= habit.target : false };
    });
  };

  // XP & levels
  const getCurrentLevel = () => {
    for (let i = LEVELS.length - 1; i >= 0; i--) {
      if (xp >= LEVELS[i].minXP) return LEVELS[i];
    }
    return LEVELS[0];
  };

  const getNextLevel = () => {
    const curr = getCurrentLevel();
    return LEVELS.find((l) => l.level === curr.level + 1) || null;
  };

  const getXPProgress = () => {
    const curr = getCurrentLevel();
    const next = getNextLevel();
    if (!next) return 1;
    return Math.min((xp - curr.minXP) / (next.minXP - curr.minXP), 1);
  };

  const awardXP = (amount) => setXp((prev) => prev + amount);

  // Achievements
  const unlockAchievement = (id) =>
    setEarnedAchievements((prev) => (prev.includes(id) ? prev : [...prev, id]));

  // Habit notes ("My Why")
  const setHabitNote = (habitId, note) =>
    setHabitNotesState((prev) => ({ ...prev, [habitId]: note }));

  const setSettings = (updates) => setSettingsState((prev) => ({ ...prev, ...updates }));

  const clearAllData = async () => {
    setHabits(INITIAL_HABITS);
    setCompletions({});
    setChallenges(INITIAL_CHALLENGES);
    setXp(0);
    setEarnedAchievements([]);
    setHabitNotesState({});
    await Promise.all([
      'habits_v2', 'completions_v2', 'challenges_v2',
      'xp_v2', 'achievements_v2', 'habitNotes_v2',
    ].map((k) => AsyncStorage.removeItem(k)));
  };

  if (!loaded) return null;

  return (
    <AppContext.Provider value={{
      habits, completions, challenges, settings,
      xp, earnedAchievements, habitNotes,
      getCount, isComplete, increment, decrement,
      getStreak, getBestStreak, addHabit, deleteHabit, updateHabit,
      getTodayProgress, allDoneToday,
      startChallenge, getChallengeProgress, markChallengeComplete,
      getWeeklyData, getHabitHistory,
      getCurrentLevel, getNextLevel, getXPProgress, awardXP,
      unlockAchievement,
      setHabitNote,
      setSettings, clearAllData,
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
