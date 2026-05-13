import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  SafeAreaView, Platform, Alert,
} from 'react-native';
import { useApp } from '../../store/AppContext';
import { PURPLE, PURPLE_LIGHT, BG, WHITE, GRAY, GRAY_LIGHT, TEXT, TEXT_LIGHT, GREEN } from '../../constants/theme';

function ChallengeCard({ challenge, progress, onStart }) {
  const active = challenge.startDate && !challenge.completedAt;
  const completed = !!challenge.completedAt;
  const pct = Math.min(progress / challenge.durationDays, 1);

  return (
    <View style={[styles.card, completed && styles.cardCompleted]}>
      <View style={styles.cardTop}>
        <Text style={styles.cardEmoji}>{challenge.emoji}</Text>
        <View style={styles.cardMeta}>
          <Text style={styles.cardName}>{challenge.name}</Text>
          <Text style={styles.cardDesc}>{challenge.description}</Text>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{challenge.durationDays} days</Text>
          </View>
        </View>
        {completed && <Text style={styles.completedBadge}>✓ Done</Text>}
      </View>

      {active && (
        <>
          <View style={styles.progressRow}>
            <Text style={styles.progressLabel}>
              {progress} / {challenge.durationDays} days complete
            </Text>
            <Text style={styles.progressPct}>{Math.round(pct * 100)}%</Text>
          </View>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${pct * 100}%` }]} />
          </View>
          {progress >= challenge.durationDays && (
            <Text style={styles.completeMsg}>🎉 Challenge complete! Reward earned.</Text>
          )}
        </>
      )}

      {completed && (
        <Text style={styles.completedDate}>
          Completed {new Date(challenge.completedAt).toLocaleDateString()}
        </Text>
      )}

      {!active && !completed && (
        <TouchableOpacity style={styles.startBtn} onPress={onStart} activeOpacity={0.85}>
          <Text style={styles.startBtnText}>Start Challenge</Text>
        </TouchableOpacity>
      )}

      {active && progress < challenge.durationDays && (
        <Text style={styles.activeTag}>🔥 In progress — keep going!</Text>
      )}
    </View>
  );
}

export default function ChallengesScreen() {
  const { challenges, startChallenge, getChallengeProgress, habits } = useApp();

  const handleStart = (challenge) => {
    if (habits.length === 0) {
      Alert.alert('No habits', 'Add some habits before starting a challenge!');
      return;
    }
    startChallenge(challenge.id);
  };

  const active = challenges.filter((c) => c.startDate && !c.completedAt);
  const available = challenges.filter((c) => !c.startDate && !c.completedAt);
  const completed = challenges.filter((c) => !!c.completedAt);

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.title}>Challenges</Text>
        <Text style={styles.sub}>Push yourself further</Text>
      </View>

      <ScrollView style={styles.content} contentContainerStyle={styles.contentInner} showsVerticalScrollIndicator={false}>

        {active.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>Active</Text>
            {active.map((c) => (
              <ChallengeCard
                key={c.id}
                challenge={c}
                progress={getChallengeProgress(c)}
                onStart={() => handleStart(c)}
              />
            ))}
          </>
        )}

        {available.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>Available</Text>
            {available.map((c) => (
              <ChallengeCard
                key={c.id}
                challenge={c}
                progress={0}
                onStart={() => handleStart(c)}
              />
            ))}
          </>
        )}

        {completed.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>Completed 🏆</Text>
            {completed.map((c) => (
              <ChallengeCard
                key={c.id}
                challenge={c}
                progress={getChallengeProgress(c)}
                onStart={() => {}}
              />
            ))}
          </>
        )}

        {habits.length === 0 && (
          <View style={styles.empty}>
            <Text style={styles.emptyEmoji}>🎯</Text>
            <Text style={styles.emptyText}>Add habits first, then start a challenge!</Text>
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

  sectionTitle: { fontSize: 15, fontWeight: '700', color: TEXT, marginBottom: 10, marginTop: 4 },

  card: {
    backgroundColor: WHITE, borderRadius: 18, padding: 18, marginBottom: 14,
    ...Platform.select({ web: { boxShadow: '0 2px 12px rgba(0,0,0,0.07)' } }),
  },
  cardCompleted: { backgroundColor: '#F0FDF4' },
  cardTop: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 12, gap: 12 },
  cardEmoji: { fontSize: 36 },
  cardMeta: { flex: 1 },
  cardName: { fontSize: 17, fontWeight: '700', color: TEXT, marginBottom: 3 },
  cardDesc: { fontSize: 13, color: GRAY, lineHeight: 18, marginBottom: 8 },
  badge: {
    backgroundColor: PURPLE_LIGHT, borderRadius: 8,
    paddingHorizontal: 10, paddingVertical: 4, alignSelf: 'flex-start',
  },
  badgeText: { fontSize: 12, fontWeight: '700', color: PURPLE },
  completedBadge: {
    fontSize: 13, fontWeight: '700', color: '#166534',
    backgroundColor: '#DCFCE7', borderRadius: 8,
    paddingHorizontal: 10, paddingVertical: 4, alignSelf: 'flex-start',
  },

  progressRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  progressLabel: { fontSize: 13, color: GRAY, fontWeight: '500' },
  progressPct: { fontSize: 13, color: PURPLE, fontWeight: '700' },
  progressTrack: {
    height: 8, backgroundColor: GRAY_LIGHT, borderRadius: 4,
    overflow: 'hidden', marginBottom: 10,
  },
  progressFill: { height: '100%', backgroundColor: PURPLE, borderRadius: 4 },
  completeMsg: { fontSize: 14, fontWeight: '600', color: '#166534', marginTop: 4 },

  completedDate: { fontSize: 13, color: '#166534', fontWeight: '500' },
  activeTag: { fontSize: 13, color: PURPLE, fontWeight: '600', marginTop: 4 },

  startBtn: {
    backgroundColor: PURPLE, borderRadius: 12,
    paddingVertical: 13, alignItems: 'center', marginTop: 4,
  },
  startBtnText: { color: WHITE, fontSize: 15, fontWeight: '700' },

  empty: { alignItems: 'center', marginTop: 60 },
  emptyEmoji: { fontSize: 52, marginBottom: 14 },
  emptyText: { fontSize: 15, color: TEXT_LIGHT, textAlign: 'center' },
});
