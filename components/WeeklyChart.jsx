import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { PURPLE, PURPLE_LIGHT, GREEN, GRAY_LIGHT, GRAY, TEXT } from '../constants/theme';

export default function WeeklyChart({ data }) {
  const today = new Date().toISOString().split('T')[0];

  return (
    <View style={styles.container}>
      <View style={styles.bars}>
        {data.map((d, i) => {
          const isToday = d.key === today;
          const pct = d.pct;
          const full = pct >= 1;
          return (
            <View key={i} style={styles.barCol}>
              <Text style={styles.barValue}>
                {d.total > 0 ? `${Math.round(pct * 100)}%` : '—'}
              </Text>
              <View style={styles.barTrack}>
                <View
                  style={[
                    styles.barFill,
                    { height: `${Math.max(pct * 100, 4)}%` },
                    full && styles.barFillFull,
                    isToday && !full && styles.barFillToday,
                  ]}
                />
              </View>
              <Text style={[styles.barLabel, isToday && styles.barLabelToday]}>
                {d.label}
              </Text>
              {isToday && <View style={styles.todayDot} />}
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { paddingTop: 8 },
  bars: { flexDirection: 'row', alignItems: 'flex-end', height: 140, gap: 8 },
  barCol: { flex: 1, alignItems: 'center', height: '100%', justifyContent: 'flex-end' },
  barValue: { fontSize: 10, color: GRAY, marginBottom: 4, fontWeight: '500' },
  barTrack: {
    width: '100%', flex: 1, backgroundColor: GRAY_LIGHT,
    borderRadius: 8, overflow: 'hidden', justifyContent: 'flex-end',
    maxHeight: 90,
  },
  barFill: { width: '100%', backgroundColor: PURPLE, borderRadius: 8 },
  barFillFull: { backgroundColor: GREEN },
  barFillToday: { backgroundColor: '#A78BFA' },
  barLabel: { fontSize: 11, color: GRAY, marginTop: 6, fontWeight: '500' },
  barLabelToday: { color: PURPLE, fontWeight: '700' },
  todayDot: {
    width: 5, height: 5, borderRadius: 3,
    backgroundColor: PURPLE, marginTop: 2,
  },
});
