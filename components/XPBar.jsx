import React, { useRef, useEffect } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { useApp } from '../store/AppContext';

export default function XPBar() {
  const { xp, getCurrentLevel, getNextLevel, getXPProgress } = useApp();
  const level    = getCurrentLevel();
  const next     = getNextLevel();
  const progress = getXPProgress();
  const xpAnim   = useRef(new Animated.Value(progress)).current;

  useEffect(() => {
    Animated.timing(xpAnim, { toValue: progress, duration: 600, useNativeDriver: false }).start();
  }, [progress]);

  const barWidth = xpAnim.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] });

  return (
    <View style={styles.container}>
      <View style={styles.left}>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{level.emoji} Lv.{level.level}</Text>
        </View>
        <Text style={styles.levelName}>{level.name}</Text>
      </View>
      <View style={styles.barArea}>
        <View style={styles.track}>
          <Animated.View style={[styles.fill, { width: barWidth }]} />
        </View>
        <Text style={styles.xpLabel}>
          {next ? `${xp} / ${next.minXP} XP` : `${xp} XP · MAX`}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container:  { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 12 },
  left:       { flexDirection: 'row', alignItems: 'center', gap: 6 },
  badge:      { backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  badgeText:  { color: '#fff', fontSize: 12, fontWeight: '700' },
  levelName:  { color: '#DDD6FE', fontSize: 11, fontWeight: '600' },
  barArea:    { flex: 1 },
  track:      { height: 6, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 3, overflow: 'hidden', marginBottom: 3 },
  fill:       { height: '100%', backgroundColor: '#A3E635', borderRadius: 3 },
  xpLabel:    { color: '#C4B5FD', fontSize: 10, fontWeight: '500' },
});
