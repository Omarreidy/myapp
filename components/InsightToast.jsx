import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Platform } from 'react-native';

export const INSIGHTS = [
  { emoji: '🧠', text: 'Dopamine released! Your brain marks this as worth repeating.' },
  { emoji: '🔗', text: 'The chain effect: each completion makes the next one easier.' },
  { emoji: '⚡', text: 'Neural pathways strengthen every time you repeat a behavior.' },
  { emoji: '🎯', text: 'Identity shift: you\'re becoming the person who does this.' },
  { emoji: '📈', text: 'Compound effect: small habits create extraordinary results over time.' },
  { emoji: '🏆', text: 'Streak psychology: your brain works hard to protect what it\'s built.' },
  { emoji: '🌊', text: 'Momentum is real. One good habit makes the next one easier.' },
  { emoji: '⏰', text: 'It takes ~66 days to automate a habit. You\'re building it now.' },
  { emoji: '💡', text: 'Cue → Routine → Reward. You\'re reinforcing the reward signal!' },
  { emoji: '🌱', text: 'Small wins compound. You\'re 1% better than yesterday.' },
];

export const randomInsight = () => INSIGHTS[Math.floor(Math.random() * INSIGHTS.length)];

export default function InsightToast({ insight, xp, isLucky }) {
  const slideAnim   = useRef(new Animated.Value(-80)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!insight) return;
    slideAnim.setValue(-80);
    opacityAnim.setValue(0);
    Animated.parallel([
      Animated.spring(slideAnim, { toValue: 0, friction: 6, tension: 160, useNativeDriver: true }),
      Animated.timing(opacityAnim, { toValue: 1, duration: 200, useNativeDriver: true }),
    ]).start();
  }, [insight]);

  if (!insight) return null;

  return (
    <Animated.View
      style={[
        styles.toast,
        isLucky && styles.toastLucky,
        { transform: [{ translateY: slideAnim }], opacity: opacityAnim },
      ]}
    >
      <Text style={styles.emoji}>{isLucky ? '🎲' : insight.emoji}</Text>
      <View style={styles.body}>
        <Text style={styles.text} numberOfLines={2}>
          {isLucky ? `Lucky bonus! Extra XP earned this time.` : insight.text}
        </Text>
      </View>
      <View style={[styles.xpBadge, isLucky && styles.xpBadgeLucky]}>
        <Text style={styles.xpText}>+{xp} XP</Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  toast: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: '#1F2937', borderRadius: 14,
    paddingHorizontal: 14, paddingVertical: 12,
    marginHorizontal: 16, marginTop: 8,
    ...Platform.select({ web: { boxShadow: '0 4px 16px rgba(0,0,0,0.15)' } }),
  },
  toastLucky: { backgroundColor: '#78350F' },
  emoji:  { fontSize: 20 },
  body:   { flex: 1 },
  text:   { color: '#F9FAFB', fontSize: 12, lineHeight: 17, fontWeight: '500' },
  xpBadge: {
    backgroundColor: '#7C3AED', borderRadius: 8,
    paddingHorizontal: 8, paddingVertical: 4,
  },
  xpBadgeLucky: { backgroundColor: '#D97706' },
  xpText: { color: '#fff', fontSize: 12, fontWeight: '800' },
});
