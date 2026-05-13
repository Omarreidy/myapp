import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Animated, SafeAreaView, Platform,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useApp } from '../../store/AppContext';
import { ACHIEVEMENT_DEFS } from '../../store/AppContext';
import HabitCard from '../../components/HabitCard';
import CelebrationModal from '../../components/CelebrationModal';
import AddHabitModal from '../../components/AddHabitModal';
import XPBar from '../../components/XPBar';
import InsightToast from '../../components/InsightToast';
import MilestoneToast from '../../components/MilestoneToast';
import { randomInsight } from '../../components/InsightToast';
import { formatDate } from '../../utils/date';
import { playComplete } from '../../utils/sound';
import { hapticSuccess } from '../../utils/haptics';
import { PURPLE, PURPLE_LIGHT, GREEN, WHITE, BG } from '../../constants/theme';

const DAILY_QUOTES = [
  { text: "We are what we repeatedly do. Excellence is not an act, but a habit.", author: "Aristotle" },
  { text: "You don't rise to your goals. You fall to the level of your systems.", author: "James Clear" },
  { text: "The secret of getting ahead is getting started.", author: "Mark Twain" },
  { text: "Small habits don't add up — they compound.", author: "James Clear" },
  { text: "Every action you take is a vote for the person you want to become.", author: "James Clear" },
  { text: "Motivation gets you going. Habit keeps you going.", author: "Jim Ryun" },
  { text: "Success is the product of daily habits, not once-in-a-lifetime transformations.", author: "" },
];

const getDailyQuote = () => {
  const start      = new Date(new Date().getFullYear(), 0, 0);
  const dayOfYear  = Math.floor((Date.now() - start) / 86400000);
  return DAILY_QUOTES[dayOfYear % DAILY_QUOTES.length];
};

const getHoursLeft = () => {
  const now  = new Date();
  const end  = new Date(now); end.setHours(23, 59, 59, 999);
  return Math.max(1, Math.ceil((end - now) / 3600000));
};

export default function TodayScreen() {
  const {
    habits, completions, challenges,
    getTodayProgress, allDoneToday, getStreak,
    getChallengeProgress, markChallengeComplete,
    earnedAchievements, unlockAchievement, getCurrentLevel,
  } = useApp();

  const [showCelebration,          setShowCelebration]          = useState(false);
  const [showAdd,                  setShowAdd]                  = useState(false);
  const [justCompletedChallenge,   setJustCompletedChallenge]   = useState(null);
  const [currentInsight,           setCurrentInsight]           = useState(null);
  const [newAchievement,           setNewAchievement]           = useState(null);
  const insightTimer   = useRef(null);
  const milestoneTimer = useRef(null);
  const prevAllDone    = useRef(false);
  const progressAnim   = useRef(new Animated.Value(0)).current;

  const progress = getTodayProgress();
  const quote    = getDailyQuote();
  const hoursLeft = getHoursLeft();

  useEffect(() => {
    Animated.timing(progressAnim, { toValue: progress.pct, duration: 500, useNativeDriver: false }).start();
  }, [progress.pct]);

  // Detect all-done transition
  useEffect(() => {
    const allDone = allDoneToday();
    if (allDone && !prevAllDone.current) {
      playComplete();
      hapticSuccess();
      challenges
        .filter((c) => c.startDate && !c.completedAt)
        .forEach((c) => {
          if (getChallengeProgress(c) >= c.durationDays) {
            markChallengeComplete(c.id);
            setJustCompletedChallenge(c);
          }
        });
      setShowCelebration(true);
    }
    prevAllDone.current = allDone;
  }, [completions]);

  // Check achievements whenever things change
  useEffect(() => {
    const checks = [
      { id: 'first_complete', earned: Object.values(completions).some((day) => Object.values(day).some((v) => v > 0)) },
      { id: 'perfect_day',    earned: allDoneToday() },
      { id: 'five_habits',    earned: habits.length >= 5 },
      { id: 'streak_3',       earned: habits.some((h) => getStreak(h) >= 3) },
      { id: 'streak_7',       earned: habits.some((h) => getStreak(h) >= 7) },
      { id: 'streak_30',      earned: habits.some((h) => getStreak(h) >= 30) },
      { id: 'level_3',        earned: getCurrentLevel().level >= 3 },
    ];
    checks.forEach(({ id, earned }) => {
      if (earned && !earnedAchievements.includes(id)) {
        unlockAchievement(id);
        const def = ACHIEVEMENT_DEFS.find((a) => a.id === id);
        if (def) showMilestone(def);
      }
    });
  }, [completions, habits]);

  const showMilestone = (achievement) => {
    setNewAchievement(achievement);
    clearTimeout(milestoneTimer.current);
    milestoneTimer.current = setTimeout(() => setNewAchievement(null), 4000);
  };

  const handleHabitComplete = (xpEarned, isLucky) => {
    const insight = randomInsight();
    setCurrentInsight({ ...insight, xp: xpEarned, isLucky });
    clearTimeout(insightTimer.current);
    insightTimer.current = setTimeout(() => setCurrentInsight(null), 3500);
  };

  const progressWidth = progressAnim.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] });
  const bestStreak    = habits.length > 0 ? Math.max(...habits.map((h) => getStreak(h)), 0) : 0;

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="light" />

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.dateLabel}>{formatDate()}</Text>
            <Text style={styles.title}>My Habits</Text>
          </View>
          {progress.pct < 1 && progress.total > 0 && (
            <View style={styles.urgency}>
              <Text style={styles.urgencyText}>⏰ {hoursLeft}h left</Text>
            </View>
          )}
        </View>
        <Text style={styles.subtitle}>
          {progress.done} of {progress.total} completed today
        </Text>
        <View style={styles.progressTrack}>
          <Animated.View style={[styles.progressFill, { width: progressWidth }]} />
        </View>
        <XPBar />
      </View>

      {/* Daily quote */}
      <View style={styles.quoteBar}>
        <Text style={styles.quoteText} numberOfLines={2}>
          "{quote.text}"{quote.author ? ` — ${quote.author}` : ''}
        </Text>
      </View>

      {/* Insight toast (slides down below quote) */}
      {currentInsight && (
        <InsightToast
          insight={currentInsight}
          xp={currentInsight.xp}
          isLucky={currentInsight.isLucky}
        />
      )}

      {/* Habit list */}
      <ScrollView style={styles.list} contentContainerStyle={styles.listContent} showsVerticalScrollIndicator={false}>
        {habits.map((habit) => (
          <HabitCard
            key={habit.id}
            habit={habit}
            onBecomeComplete={handleHabitComplete}
          />
        ))}

        {habits.length === 0 && (
          <View style={styles.empty}>
            <Text style={styles.emptyEmoji}>🌱</Text>
            <Text style={styles.emptyText}>Add your first habit below to get started!</Text>
          </View>
        )}

        {/* Inline add card */}
        <TouchableOpacity style={styles.addCard} onPress={() => setShowAdd(true)} activeOpacity={0.7}>
          <View style={styles.addIcon}>
            <Text style={styles.addPlus}>+</Text>
          </View>
          <Text style={styles.addLabel}>Add a new habit</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Achievement milestone toast */}
      <MilestoneToast achievement={newAchievement} />

      <AddHabitModal visible={showAdd} onClose={() => setShowAdd(false)} />

      <CelebrationModal
        visible={showCelebration}
        onDismiss={() => { setShowCelebration(false); setJustCompletedChallenge(null); }}
        streak={bestStreak}
        challengeName={justCompletedChallenge?.name}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:   { flex: 1, backgroundColor: PURPLE },
  header: {
    backgroundColor: PURPLE,
    paddingHorizontal: 24,
    paddingTop: Platform.OS === 'android' ? 40 : 8,
    paddingBottom: 20,
  },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 4 },
  dateLabel: { color: '#C4B5FD', fontSize: 13, fontWeight: '600', marginBottom: 2 },
  title:     { color: WHITE, fontSize: 30, fontWeight: '800' },
  urgency: {
    backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: 10,
    paddingHorizontal: 10, paddingVertical: 5, marginTop: 4,
  },
  urgencyText: { color: '#FDE68A', fontSize: 12, fontWeight: '700' },
  subtitle:    { color: '#DDD6FE', fontSize: 14, marginBottom: 14 },
  progressTrack: { height: 9, backgroundColor: 'rgba(255,255,255,0.25)', borderRadius: 5, overflow: 'hidden' },
  progressFill:  { height: '100%', backgroundColor: GREEN, borderRadius: 5 },

  quoteBar: {
    backgroundColor: '#4C1D95', paddingHorizontal: 20, paddingVertical: 10,
  },
  quoteText: { color: '#DDD6FE', fontSize: 12, fontStyle: 'italic', lineHeight: 17, textAlign: 'center' },

  list:        { flex: 1, backgroundColor: BG },
  listContent: { padding: 16, paddingBottom: 24 },

  empty:      { alignItems: 'center', marginTop: 40, marginBottom: 8 },
  emptyEmoji: { fontSize: 52, marginBottom: 14 },
  emptyText:  { color: '#9CA3AF', fontSize: 15, textAlign: 'center', lineHeight: 22 },

  addCard: {
    flexDirection: 'row', alignItems: 'center',
    borderRadius: 18, padding: 16,
    borderWidth: 2, borderColor: PURPLE_LIGHT, borderStyle: 'dashed',
    backgroundColor: WHITE,
    ...Platform.select({ web: { cursor: 'pointer' } }),
  },
  addIcon:  { width: 44, height: 44, borderRadius: 22, backgroundColor: PURPLE_LIGHT, alignItems: 'center', justifyContent: 'center', marginRight: 14 },
  addPlus:  { fontSize: 24, color: PURPLE, fontWeight: '300', lineHeight: 28 },
  addLabel: { fontSize: 16, fontWeight: '600', color: PURPLE },
});
