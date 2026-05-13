import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Platform } from 'react-native';

export default function MilestoneToast({ achievement }) {
  const slideAnim   = useRef(new Animated.Value(100)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!achievement) return;
    slideAnim.setValue(100);
    opacityAnim.setValue(0);
    Animated.parallel([
      Animated.spring(slideAnim,   { toValue: 0, friction: 6, tension: 160, useNativeDriver: true }),
      Animated.timing(opacityAnim, { toValue: 1, duration: 250, useNativeDriver: true }),
    ]).start();
  }, [achievement]);

  if (!achievement) return null;

  return (
    <Animated.View
      style={[
        styles.toast,
        { transform: [{ translateY: slideAnim }], opacity: opacityAnim },
      ]}
    >
      <Text style={styles.emoji}>{achievement.emoji}</Text>
      <View style={styles.body}>
        <Text style={styles.label}>Achievement Unlocked!</Text>
        <Text style={styles.name}>{achievement.name}</Text>
        <Text style={styles.desc}>{achievement.desc}</Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  toast: {
    position: 'absolute', bottom: 80, left: 16, right: 16,
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: '#fff', borderRadius: 18, padding: 16,
    borderLeftWidth: 4, borderLeftColor: '#7C3AED',
    ...Platform.select({ web: { boxShadow: '0 8px 24px rgba(124,58,237,0.25)' } }),
  },
  emoji: { fontSize: 32 },
  body:  { flex: 1 },
  label: { fontSize: 10, fontWeight: '700', color: '#7C3AED', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 2 },
  name:  { fontSize: 15, fontWeight: '800', color: '#1F2937', marginBottom: 2 },
  desc:  { fontSize: 12, color: '#6B7280' },
});
