import React, { useEffect, useRef } from 'react';
import { Modal, View, Text, StyleSheet, TouchableOpacity, Animated, Platform } from 'react-native';
import { playCelebration } from '../utils/sound';
import { hapticSuccess } from '../utils/haptics';
import { PURPLE, PURPLE_LIGHT, PURPLE_DARK, WHITE, GOLD } from '../constants/theme';

const SPARKLES = ['✨', '⭐', '🌟', '💫', '✨', '🎉', '🌟', '⭐'];

export default function CelebrationModal({ visible, onDismiss, streak, challengeName }) {
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;
  const trophyBounce = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      playCelebration();
      hapticSuccess();
      Animated.parallel([
        Animated.spring(scaleAnim, { toValue: 1, friction: 4, tension: 180, useNativeDriver: true }),
        Animated.timing(opacityAnim, { toValue: 1, duration: 250, useNativeDriver: true }),
      ]).start(() => {
        Animated.loop(
          Animated.sequence([
            Animated.timing(trophyBounce, { toValue: -10, duration: 500, useNativeDriver: true }),
            Animated.timing(trophyBounce, { toValue: 0, duration: 500, useNativeDriver: true }),
          ]),
          { iterations: 3 }
        ).start();
      });
    } else {
      scaleAnim.setValue(0);
      opacityAnim.setValue(0);
      trophyBounce.setValue(0);
    }
  }, [visible]);

  return (
    <Modal visible={visible} transparent animationType="none">
      <Animated.View style={[styles.overlay, { opacity: opacityAnim }]}>
        <Animated.View style={[styles.card, { transform: [{ scale: scaleAnim }] }]}>
          <Animated.Text style={[styles.trophy, { transform: [{ translateY: trophyBounce }] }]}>
            🏆
          </Animated.Text>
          <Text style={styles.title}>All habits done!</Text>
          <Text style={styles.sub}>
            {streak > 1 ? `You're on a ${streak}-day streak. Unstoppable! 🔥` : 'Amazing work today! Keep it going!'}
          </Text>
          {challengeName ? (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>🎯 Challenge complete: {challengeName}</Text>
            </View>
          ) : null}
          <View style={styles.sparkleRow}>
            {SPARKLES.map((s, i) => (
              <Text key={i} style={styles.sparkle}>{s}</Text>
            ))}
          </View>
          <TouchableOpacity style={styles.btn} onPress={onDismiss} activeOpacity={0.85}>
            <Text style={styles.btnText}>Let's go! 🎉</Text>
          </TouchableOpacity>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(91,33,182,0.7)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  card: {
    backgroundColor: WHITE,
    borderRadius: 28,
    padding: 32,
    alignItems: 'center',
    width: '100%',
    maxWidth: 380,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.25, shadowRadius: 24 },
      android: { elevation: 16 },
      web: { boxShadow: '0 8px 40px rgba(0,0,0,0.25)' },
    }),
  },
  trophy: { fontSize: 72, marginBottom: 12 },
  title: { fontSize: 28, fontWeight: '800', color: PURPLE, marginBottom: 8, textAlign: 'center' },
  sub: { fontSize: 15, color: '#6B7280', textAlign: 'center', marginBottom: 16, lineHeight: 22 },
  badge: {
    backgroundColor: PURPLE_LIGHT,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 10,
    marginBottom: 16,
  },
  badgeText: { color: PURPLE, fontWeight: '700', fontSize: 14 },
  sparkleRow: { flexDirection: 'row', marginBottom: 24, gap: 4 },
  sparkle: { fontSize: 18 },
  btn: {
    backgroundColor: PURPLE,
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 40,
    width: '100%',
    alignItems: 'center',
  },
  btnText: { color: WHITE, fontSize: 17, fontWeight: '700' },
});
