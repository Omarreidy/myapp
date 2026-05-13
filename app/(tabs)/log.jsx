import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView, Platform,
} from 'react-native';
import { useApp } from '../../store/AppContext';
import { PURPLE, PURPLE_LIGHT, BG, WHITE, GRAY, GRAY_LIGHT, GRAY_LIGHTER, TEXT, TEXT_LIGHT, GREEN } from '../../constants/theme';

const DAYS_SHOWN = 30;

export default function LogScreen() {
  const { habits, getHabitHistory, getCount } = useApp();
  const [selectedId, setSelectedId] = useState(habits[0]?.id || null);

  const selected = habits.find((h) => h.id === selectedId);
  const history = selected ? getHabitHistory(selectedId, DAYS_SHOWN) : [];

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.title}>Log</Text>
        <Text style={styles.sub}>30-day history per habit</Text>
      </View>

      {/* Habit selector */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.selectorScroll}
        contentContainerStyle={styles.selectorContent}
      >
        {habits.map((h) => (
          <TouchableOpacity
            key={h.id}
            style={[styles.chip, selectedId === h.id && styles.chipActive]}
            onPress={() => setSelectedId(h.id)}
          >
            <Text style={styles.chipEmoji}>{h.emoji}</Text>
            <Text style={[styles.chipLabel, selectedId === h.id && styles.chipLabelActive]}>
              {h.name}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView style={styles.content} contentContainerStyle={styles.contentInner} showsVerticalScrollIndicator={false}>
        {selected ? (
          <>
            {/* Habit info */}
            <View style={styles.infoCard}>
              <Text style={styles.infoEmoji}>{selected.emoji}</Text>
              <View style={styles.infoBody}>
                <Text style={styles.infoName}>{selected.name}</Text>
                <Text style={styles.infoType}>
                  {selected.type === 'volume'
                    ? `Volume · Target: ${selected.target}/day`
                    : 'Daily binary habit'}
                </Text>
              </View>
            </View>

            {/* Summary stats */}
            <View style={styles.statsRow}>
              {(() => {
                const completedDays = history.filter((d) => d.done).length;
                const pct = Math.round((completedDays / DAYS_SHOWN) * 100);
                return (
                  <>
                    <View style={styles.statBox}>
                      <Text style={styles.statNum}>{completedDays}</Text>
                      <Text style={styles.statLabel}>Days done</Text>
                    </View>
                    <View style={styles.statBox}>
                      <Text style={styles.statNum}>{pct}%</Text>
                      <Text style={styles.statLabel}>Completion</Text>
                    </View>
                    <View style={styles.statBox}>
                      <Text style={styles.statNum}>{DAYS_SHOWN - completedDays}</Text>
                      <Text style={styles.statLabel}>Missed</Text>
                    </View>
                  </>
                );
              })()}
            </View>

            {/* Calendar grid */}
            <Text style={styles.sectionTitle}>Last 30 Days</Text>
            <View style={styles.grid}>
              {history.map((day, i) => {
                const label = new Date(day.key + 'T12:00:00');
                const dayNum = label.getDate();
                const isToday = day.key === new Date().toISOString().split('T')[0];
                return (
                  <View
                    key={i}
                    style={[
                      styles.cell,
                      day.done && styles.cellDone,
                      isToday && styles.cellToday,
                      !day.done && day.key < new Date().toISOString().split('T')[0] && styles.cellMissed,
                    ]}
                  >
                    <Text style={[styles.cellNum, day.done && styles.cellNumDone]}>
                      {dayNum}
                    </Text>
                    {selected.type === 'volume' && day.count > 0 && (
                      <Text style={[styles.cellCount, day.done && styles.cellCountDone]}>
                        {day.count}
                      </Text>
                    )}
                  </View>
                );
              })}
            </View>

            {/* Legend */}
            <View style={styles.legend}>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: GREEN }]} />
                <Text style={styles.legendLabel}>Done</Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: '#FEE2E2' }]} />
                <Text style={styles.legendLabel}>Missed</Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: PURPLE_LIGHT, borderWidth: 2, borderColor: PURPLE }]} />
                <Text style={styles.legendLabel}>Today</Text>
              </View>
            </View>
          </>
        ) : (
          <View style={styles.empty}>
            <Text style={styles.emptyEmoji}>📋</Text>
            <Text style={styles.emptyText}>Add habits to see your log</Text>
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

  selectorScroll: { backgroundColor: WHITE, maxHeight: 64 },
  selectorContent: { paddingHorizontal: 16, paddingVertical: 12, gap: 8, flexDirection: 'row' },
  chip: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 14, paddingVertical: 8,
    borderRadius: 20, backgroundColor: GRAY_LIGHTER, borderWidth: 1.5, borderColor: 'transparent',
  },
  chipActive: { backgroundColor: PURPLE_LIGHT, borderColor: PURPLE },
  chipEmoji: { fontSize: 16 },
  chipLabel: { fontSize: 13, fontWeight: '600', color: GRAY },
  chipLabelActive: { color: PURPLE },

  content: { flex: 1 },
  contentInner: { padding: 16, paddingBottom: 40 },

  infoCard: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: WHITE, borderRadius: 16, padding: 16,
    marginBottom: 12, gap: 14,
    ...Platform.select({ web: { boxShadow: '0 2px 8px rgba(0,0,0,0.06)' } }),
  },
  infoEmoji: { fontSize: 36 },
  infoBody: { flex: 1 },
  infoName: { fontSize: 17, fontWeight: '700', color: TEXT, marginBottom: 3 },
  infoType: { fontSize: 13, color: GRAY },

  statsRow: {
    flexDirection: 'row', gap: 10, marginBottom: 20,
  },
  statBox: {
    flex: 1, backgroundColor: WHITE, borderRadius: 14,
    padding: 14, alignItems: 'center',
    ...Platform.select({ web: { boxShadow: '0 2px 8px rgba(0,0,0,0.06)' } }),
  },
  statNum: { fontSize: 24, fontWeight: '800', color: PURPLE, marginBottom: 2 },
  statLabel: { fontSize: 11, color: GRAY, fontWeight: '500' },

  sectionTitle: { fontSize: 15, fontWeight: '700', color: TEXT, marginBottom: 12 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 16 },
  cell: {
    width: 38, height: 38, borderRadius: 8,
    backgroundColor: GRAY_LIGHTER, alignItems: 'center', justifyContent: 'center',
  },
  cellDone: { backgroundColor: GREEN },
  cellMissed: { backgroundColor: '#FEE2E2' },
  cellToday: { backgroundColor: PURPLE_LIGHT, borderWidth: 2, borderColor: PURPLE },
  cellNum: { fontSize: 11, fontWeight: '600', color: GRAY },
  cellNumDone: { color: '#166534' },
  cellCount: { fontSize: 8, color: '#166534', fontWeight: '700' },
  cellCountDone: { color: '#166534' },

  legend: { flexDirection: 'row', gap: 16, marginBottom: 8 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendDot: { width: 12, height: 12, borderRadius: 3 },
  legendLabel: { fontSize: 12, color: GRAY },

  empty: { alignItems: 'center', marginTop: 80 },
  emptyEmoji: { fontSize: 48, marginBottom: 12 },
  emptyText: { fontSize: 15, color: TEXT_LIGHT },
});
