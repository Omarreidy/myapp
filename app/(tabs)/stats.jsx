import React from 'react';
import {
  View, Text, StyleSheet, ScrollView, SafeAreaView, Platform,
} from 'react-native';
import { useApp } from '../../store/AppContext';
import WeeklyChart from '../../components/WeeklyChart';
import { PURPLE, PURPLE_LIGHT, BG, WHITE, GRAY, TEXT, TEXT_LIGHT, GREEN, ORANGE, GOLD } from '../../constants/theme';

export default function StatsScreen() {
  const { habits, getStreak, getWeeklyData, getHabitHistory } = useApp();
  const weeklyData = getWeeklyData();

  const weekTotal = weeklyData.reduce((sum, d) => sum + d.done, 0);
  const weekMax = weeklyData.reduce((sum, d) => sum + d.total, 0);
  const weekPct = weekMax > 0 ? Math.round((weekTotal / weekMax) * 100) : 0;

  const streaks = habits.map((h) => ({ ...h, streak: getStreak(h) })).sort((a, b) => b.streak - a.streak);
  const bestStreak = streaks[0]?.streak ?? 0;

  const totalCompletions = habits.reduce((sum, h) => {
    const hist = getHabitHistory(h.id, 30);
    return sum + hist.filter((d) => d.done).length;
  }, 0);

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.title}>Stats</Text>
        <Text style={styles.sub}>Track your consistency</Text>
      </View>

      <ScrollView style={styles.content} contentContainerStyle={styles.contentInner} showsVerticalScrollIndicator={false}>

        {/* Summary cards */}
        <View style={styles.summaryRow}>
          <View style={[styles.summaryCard, styles.summaryCardPurple]}>
            <Text style={styles.summaryEmoji}>📅</Text>
            <Text style={styles.summaryNum}>{weekPct}%</Text>
            <Text style={styles.summaryLabel}>This week</Text>
          </View>
          <View style={[styles.summaryCard, styles.summaryCardGold]}>
            <Text style={styles.summaryEmoji}>🔥</Text>
            <Text style={[styles.summaryNum, styles.summaryNumGold]}>{bestStreak}</Text>
            <Text style={styles.summaryLabel}>Best streak</Text>
          </View>
          <View style={[styles.summaryCard, styles.summaryCardGreen]}>
            <Text style={styles.summaryEmoji}>✅</Text>
            <Text style={[styles.summaryNum, styles.summaryNumGreen]}>{totalCompletions}</Text>
            <Text style={styles.summaryLabel}>Done (30d)</Text>
          </View>
        </View>

        {/* Weekly chart */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>7-Day Completion</Text>
          {habits.length > 0 ? (
            <WeeklyChart data={weeklyData} />
          ) : (
            <Text style={styles.empty}>Add habits to see your chart</Text>
          )}
        </View>

        {/* Streaks */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Habit Streaks</Text>
          {streaks.length === 0 && (
            <Text style={styles.empty}>No habits yet</Text>
          )}
          {streaks.map((h) => (
            <View key={h.id} style={styles.streakRow}>
              <Text style={styles.streakEmoji}>{h.emoji}</Text>
              <View style={styles.streakBody}>
                <Text style={styles.streakName}>{h.name}</Text>
                <View style={styles.streakBarTrack}>
                  <View
                    style={[
                      styles.streakBarFill,
                      { width: `${Math.min((h.streak / Math.max(bestStreak, 1)) * 100, 100)}%` },
                      h.streak === bestStreak && bestStreak > 0 && styles.streakBarBest,
                    ]}
                  />
                </View>
              </View>
              <View style={styles.streakBadge}>
                <Text style={styles.streakBadgeText}>🔥 {h.streak}d</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Motivational footer */}
        {weekPct >= 80 && (
          <View style={styles.motivCard}>
            <Text style={styles.motivEmoji}>🌟</Text>
            <Text style={styles.motivText}>You're crushing it this week! {weekPct}% completion rate.</Text>
          </View>
        )}
        {weekPct > 0 && weekPct < 80 && (
          <View style={[styles.motivCard, styles.motivCardOrange]}>
            <Text style={styles.motivEmoji}>💪</Text>
            <Text style={styles.motivText}>Keep pushing — consistency builds momentum. You've got this!</Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: BG },
  header: {
    backgroundColor: PURPLE, paddingHorizontal: 24,
    paddingTop: Platform.OS === 'android' ? 44 : 16, paddingBottom: 20,
  },
  title: { color: WHITE, fontSize: 28, fontWeight: '800', marginBottom: 2 },
  sub: { color: '#DDD6FE', fontSize: 14 },

  content: { flex: 1 },
  contentInner: { padding: 16, paddingBottom: 40 },

  summaryRow: { flexDirection: 'row', gap: 10, marginBottom: 16 },
  summaryCard: {
    flex: 1, borderRadius: 16, padding: 14, alignItems: 'center',
    ...Platform.select({ web: { boxShadow: '0 2px 8px rgba(0,0,0,0.07)' } }),
  },
  summaryCardPurple: { backgroundColor: PURPLE_LIGHT },
  summaryCardGold: { backgroundColor: '#FEF9C3' },
  summaryCardGreen: { backgroundColor: '#DCFCE7' },
  summaryEmoji: { fontSize: 22, marginBottom: 4 },
  summaryNum: { fontSize: 22, fontWeight: '800', color: PURPLE, marginBottom: 2 },
  summaryNumGold: { color: '#854D0E' },
  summaryNumGreen: { color: '#166534' },
  summaryLabel: { fontSize: 10, fontWeight: '600', color: GRAY, textTransform: 'uppercase', letterSpacing: 0.5 },

  card: {
    backgroundColor: WHITE, borderRadius: 18, padding: 18,
    marginBottom: 16,
    ...Platform.select({ web: { boxShadow: '0 2px 12px rgba(0,0,0,0.07)' } }),
  },
  cardTitle: { fontSize: 16, fontWeight: '700', color: TEXT, marginBottom: 14 },
  empty: { color: TEXT_LIGHT, fontSize: 14, textAlign: 'center', paddingVertical: 20 },

  streakRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 14, gap: 10 },
  streakEmoji: { fontSize: 24 },
  streakBody: { flex: 1 },
  streakName: { fontSize: 13, fontWeight: '600', color: TEXT, marginBottom: 6 },
  streakBarTrack: { height: 6, backgroundColor: '#F3F4F6', borderRadius: 3, overflow: 'hidden' },
  streakBarFill: { height: '100%', backgroundColor: PURPLE, borderRadius: 3 },
  streakBarBest: { backgroundColor: GOLD },
  streakBadge: { backgroundColor: '#FFF7ED', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4 },
  streakBadgeText: { fontSize: 12, fontWeight: '700', color: '#C2410C' },

  motivCard: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: PURPLE_LIGHT, borderRadius: 14, padding: 16, marginBottom: 16,
  },
  motivCardOrange: { backgroundColor: '#FFF7ED' },
  motivEmoji: { fontSize: 28 },
  motivText: { flex: 1, fontSize: 14, color: TEXT, lineHeight: 20, fontWeight: '500' },
});
