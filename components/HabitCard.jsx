import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../store/AppContext';
import { playChime } from '../utils/sound';
import { hapticMedium } from '../utils/haptics';
import { PURPLE, PURPLE_LIGHT, WHITE, GRAY_LIGHT, GRAY, TEXT } from '../constants/theme';

export default function HabitCard({ habit, onBecomeComplete }) {
  const router = useRouter();
  const { getCount, isComplete, increment, decrement, getStreak, awardXP } = useApp();

  const count  = getCount(habit.id);
  const done   = isComplete(habit);
  const streak = getStreak(habit);

  const scaleAnim = useRef(new Animated.Value(1)).current;
  const bgAnim    = useRef(new Animated.Value(done ? 1 : 0)).current;
  const prevDone  = useRef(done);

  useEffect(() => {
    Animated.timing(bgAnim, { toValue: done ? 1 : 0, duration: 350, useNativeDriver: false }).start();

    if (done && !prevDone.current) {
      const streakBonus = Math.min(getStreak(habit), 20);
      const base        = habit.type === 'volume' ? 15 : 10;
      const isLucky     = Math.random() < 0.2;
      const total       = base + streakBonus + (isLucky ? 20 : 0);
      awardXP(total);
      onBecomeComplete?.(total, isLucky);
    }
    prevDone.current = done;
  }, [done]);

  const bounce = () =>
    Animated.sequence([
      Animated.timing(scaleAnim, { toValue: 0.93, duration: 70, useNativeDriver: true }),
      Animated.spring(scaleAnim, { toValue: 1, friction: 3, tension: 220, useNativeDriver: true }),
    ]).start();

  const bgColor = bgAnim.interpolate({ inputRange: [0, 1], outputRange: [WHITE, PURPLE_LIGHT] });

  const goDetail = () => router.push(`/habit/${habit.id}`);

  if (habit.type === 'volume') {
    const pct = Math.min(count / habit.target, 1);
    return (
      <Animated.View style={[styles.card, { transform: [{ scale: scaleAnim }], backgroundColor: bgColor }]}>
        <TouchableOpacity style={styles.cardLeft} onPress={goDetail} activeOpacity={0.7}>
          <Text style={styles.emoji}>{habit.emoji}</Text>
          <View style={styles.body}>
            <Text style={[styles.name, done && styles.nameDone]}>{habit.name}</Text>
            <View style={styles.volBarTrack}>
              <View style={[styles.volBarFill, { width: `${pct * 100}%` }]} />
            </View>
            <Text style={styles.streak}>🔥 {streak} day streak</Text>
          </View>
        </TouchableOpacity>
        <View style={styles.volRight}>
          <Text style={[styles.volCount, done && styles.volCountDone]}>
            {count}<Text style={styles.volTarget}>/{habit.target}</Text>
          </Text>
          <View style={styles.stepRow}>
            <TouchableOpacity
              style={[styles.stepBtn, count === 0 && styles.stepBtnDisabled]}
              onPress={() => decrement(habit.id)}
              disabled={count === 0}
            >
              <Text style={[styles.stepText, count === 0 && styles.stepTextDisabled]}>−</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.stepBtn, styles.stepBtnAdd]}
              onPress={() => { bounce(); hapticMedium(); playChime(); increment(habit.id); }}
            >
              <Text style={styles.stepTextAdd}>+</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Animated.View>
    );
  }

  return (
    <Animated.View style={[styles.card, { transform: [{ scale: scaleAnim }], backgroundColor: bgColor }]}>
      <TouchableOpacity style={styles.cardLeft} onPress={goDetail} activeOpacity={0.7}>
        <Text style={styles.emoji}>{habit.emoji}</Text>
        <View style={styles.body}>
          <Text style={[styles.name, done && styles.nameDone]}>{habit.name}</Text>
          <Text style={styles.streak}>🔥 {streak} day streak</Text>
        </View>
        <Ionicons name="chevron-forward" size={14} color="#D1D5DB" style={{ marginRight: 8 }} />
      </TouchableOpacity>
      <TouchableOpacity
        style={[styles.check, done && styles.checkDone]}
        onPress={() => { bounce(); hapticMedium(); playChime(); increment(habit.id); }}
        activeOpacity={0.75}
      >
        {done && <Text style={styles.checkMark}>✓</Text>}
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row', alignItems: 'center',
    borderRadius: 18, marginBottom: 12,
    ...Platform.select({
      ios:     { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.07, shadowRadius: 10 },
      android: { elevation: 3 },
      web:     { boxShadow: '0 2px 12px rgba(0,0,0,0.07)' },
    }),
  },
  cardLeft: { flex: 1, flexDirection: 'row', alignItems: 'center', padding: 16 },
  emoji:    { fontSize: 30, marginRight: 14 },
  body:     { flex: 1 },
  name:     { fontSize: 16, fontWeight: '600', color: TEXT, marginBottom: 4 },
  nameDone: { color: PURPLE, textDecorationLine: 'line-through' },
  streak:   { fontSize: 12, color: GRAY },

  check: {
    width: 30, height: 30, borderRadius: 15, marginRight: 16,
    borderWidth: 2, borderColor: GRAY_LIGHT,
    alignItems: 'center', justifyContent: 'center',
  },
  checkDone:  { backgroundColor: PURPLE, borderColor: PURPLE },
  checkMark:  { color: '#fff', fontSize: 15, fontWeight: '700' },

  volBarTrack: { height: 4, backgroundColor: GRAY_LIGHT, borderRadius: 2, overflow: 'hidden', marginBottom: 4 },
  volBarFill:  { height: '100%', backgroundColor: PURPLE, borderRadius: 2 },
  volRight:    { alignItems: 'center', paddingRight: 16 },
  volCount:    { fontSize: 18, fontWeight: '700', color: TEXT, lineHeight: 22 },
  volCountDone:{ color: PURPLE },
  volTarget:   { fontSize: 13, fontWeight: '500', color: GRAY },
  stepRow:     { flexDirection: 'row', marginTop: 6, gap: 6 },
  stepBtn:     { width: 30, height: 30, borderRadius: 8, backgroundColor: '#F3F4F6', alignItems: 'center', justifyContent: 'center' },
  stepBtnAdd:  { backgroundColor: PURPLE },
  stepBtnDisabled: { opacity: 0.4 },
  stepText:    { fontSize: 18, color: TEXT, lineHeight: 22, fontWeight: '600' },
  stepTextDisabled: { color: GRAY },
  stepTextAdd: { fontSize: 18, color: '#fff', lineHeight: 22, fontWeight: '600' },
});
