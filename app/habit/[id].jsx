import React, { useState, useRef } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  SafeAreaView, Platform, TextInput, Alert, Animated,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../../store/AppContext';
import { playChime } from '../../utils/sound';
import { hapticMedium } from '../../utils/haptics';
import { keyFromDate } from '../../utils/date';
import { PURPLE, PURPLE_LIGHT, BG, WHITE, GRAY, GRAY_LIGHT, GRAY_LIGHTER, TEXT, TEXT_LIGHT, GREEN } from '../../constants/theme';

const CHAIN_DAYS = 35;

function ChainDot({ done, isToday, isFuture }) {
  let bg = GRAY_LIGHTER;
  if (done)     bg = GREEN;
  if (isToday && done)  bg = PURPLE;
  if (!done && !isFuture && !isToday) bg = '#FEE2E2';

  return (
    <View style={[
      styles.dot,
      { backgroundColor: bg },
      isToday && styles.dotToday,
    ]}>
      {done && !isToday && <Text style={styles.dotCheck}>✓</Text>}
      {isToday && <Text style={[styles.dotCheck, { color: done ? WHITE : PURPLE }]}>•</Text>}
    </View>
  );
}

export default function HabitDetailScreen() {
  const { id }   = useLocalSearchParams();
  const router   = useRouter();
  const {
    habits, isComplete, increment, getStreak, getBestStreak,
    getHabitHistory, habitNotes, setHabitNote, deleteHabit,
    awardXP, updateHabit,
  } = useApp();

  const habit = habits.find((h) => h.id === id);
  const [editingNote, setEditingNote] = useState(false);
  const [noteDraft,   setNoteDraft]   = useState(habitNotes[id] || '');
  const [editingName, setEditingName] = useState(false);
  const [nameDraft,   setNameDraft]   = useState(habit?.name || '');

  const checkAnim = useRef(new Animated.Value(1)).current;

  if (!habit) {
    return (
      <SafeAreaView style={styles.safe}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={22} color={WHITE} />
        </TouchableOpacity>
        <View style={styles.notFound}>
          <Text style={styles.notFoundText}>Habit not found</Text>
        </View>
      </SafeAreaView>
    );
  }

  const todayKey   = new Date().toISOString().split('T')[0];
  const doneToday  = isComplete(habit);
  const streak     = getStreak(habit);
  const best       = getBestStreak(habit);
  const history    = getHabitHistory(id, CHAIN_DAYS);
  const completion = Math.round((history.filter((d) => d.done).length / CHAIN_DAYS) * 100);

  const handleComplete = () => {
    Animated.sequence([
      Animated.timing(checkAnim, { toValue: 0.85, duration: 80, useNativeDriver: true }),
      Animated.spring(checkAnim, { toValue: 1, friction: 3, tension: 200, useNativeDriver: true }),
    ]).start();
    hapticMedium();
    playChime();
    increment(habit.id);
    awardXP(10);
  };

  const handleDelete = () => {
    Alert.alert(
      `Delete "${habit.name}"?`,
      'All history for this habit will be lost.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => { deleteHabit(id); router.back(); } },
      ]
    );
  };

  const saveNote = () => {
    setHabitNote(id, noteDraft);
    setEditingNote(false);
  };

  const saveName = () => {
    if (nameDraft.trim()) updateHabit(id, { name: nameDraft.trim() });
    setEditingName(false);
  };

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={22} color={WHITE} />
        </TouchableOpacity>
        <Text style={styles.headerEmoji}>{habit.emoji}</Text>
        {editingName ? (
          <TextInput
            style={styles.nameInput}
            value={nameDraft}
            onChangeText={setNameDraft}
            onBlur={saveName}
            onSubmitEditing={saveName}
            autoFocus
            selectTextOnFocus
          />
        ) : (
          <TouchableOpacity onPress={() => setEditingName(true)}>
            <Text style={styles.headerName}>{habit.name}</Text>
          </TouchableOpacity>
        )}
        <Text style={styles.headerType}>
          {habit.type === 'volume' ? `Volume · ${habit.target}× per day` : 'Daily habit'} · tap name to edit
        </Text>
      </View>

      <ScrollView style={styles.content} contentContainerStyle={styles.contentInner} showsVerticalScrollIndicator={false}>

        {/* Stats row */}
        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <Text style={styles.statNum}>{streak}</Text>
            <Text style={styles.statLabel}>Current{'\n'}streak 🔥</Text>
          </View>
          <View style={[styles.statBox, styles.statBoxMid]}>
            <Text style={[styles.statNum, styles.statNumBest]}>{best}</Text>
            <Text style={styles.statLabel}>Best{'\n'}streak 🏆</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statNum}>{completion}%</Text>
            <Text style={styles.statLabel}>Done last{'\n'}35 days</Text>
          </View>
        </View>

        {/* Complete today button */}
        <Animated.View style={{ transform: [{ scale: checkAnim }] }}>
          <TouchableOpacity
            style={[styles.completeBtn, doneToday && styles.completeBtnDone]}
            onPress={handleComplete}
            activeOpacity={0.8}
          >
            <Text style={styles.completeBtnText}>
              {doneToday
                ? (habit.type === 'volume' ? `✓ ${getHabitHistory(id, 1)[0]?.count}/${habit.target} logged today` : '✓ Done today!')
                : (habit.type === 'volume' ? `Log progress (${getHabitHistory(id, 1)[0]?.count}/${habit.target})` : 'Mark as done today')}
            </Text>
          </TouchableOpacity>
        </Animated.View>

        {/* Chain calendar */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>🔗 Your Chain</Text>
          <Text style={styles.cardSub}>Don't break it — every link matters.</Text>
          <View style={styles.chain}>
            {history.map((day, i) => {
              const d       = new Date(day.key + 'T12:00:00');
              const isToday = day.key === todayKey;
              const isFuture = day.key > todayKey;
              return (
                <View key={i} style={styles.chainCell}>
                  <ChainDot done={day.done} isToday={isToday} isFuture={isFuture} />
                  {i % 7 === 0 && (
                    <Text style={styles.chainLabel}>
                      {['Su','Mo','Tu','We','Th','Fr','Sa'][d.getDay()]}
                    </Text>
                  )}
                </View>
              );
            })}
          </View>
          <View style={styles.chainLegend}>
            <View style={styles.legendItem}><View style={[styles.legendDot, { backgroundColor: GREEN }]} /><Text style={styles.legendText}>Done</Text></View>
            <View style={styles.legendItem}><View style={[styles.legendDot, { backgroundColor: PURPLE }]} /><Text style={styles.legendText}>Today done</Text></View>
            <View style={styles.legendItem}><View style={[styles.legendDot, { backgroundColor: '#FEE2E2' }]} /><Text style={styles.legendText}>Missed</Text></View>
          </View>
        </View>

        {/* My Why */}
        <View style={styles.card}>
          <View style={styles.cardTitleRow}>
            <Text style={styles.cardTitle}>💭 My Why</Text>
            {!editingNote && (
              <TouchableOpacity onPress={() => setEditingNote(true)}>
                <Text style={styles.editLink}>{habitNotes[id] ? 'Edit' : 'Add'}</Text>
              </TouchableOpacity>
            )}
          </View>
          <Text style={styles.cardSub}>Identity anchoring: write the reason this habit matters to you.</Text>
          {editingNote ? (
            <View>
              <TextInput
                style={styles.noteInput}
                value={noteDraft}
                onChangeText={setNoteDraft}
                placeholder="e.g. I do this because I want to be the kind of person who..."
                placeholderTextColor={TEXT_LIGHT}
                multiline
                autoFocus
              />
              <View style={styles.noteActions}>
                <TouchableOpacity style={styles.noteSaveBtn} onPress={saveNote}>
                  <Text style={styles.noteSaveTxt}>Save</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => { setNoteDraft(habitNotes[id] || ''); setEditingNote(false); }}>
                  <Text style={styles.noteCancelTxt}>Cancel</Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            <TouchableOpacity onPress={() => setEditingNote(true)}>
              <Text style={[styles.noteText, !habitNotes[id] && styles.notePlaceholder]}>
                {habitNotes[id] || 'Tap to write your reason…'}
              </Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Psychology tip */}
        <View style={[styles.card, styles.tipCard]}>
          <Text style={styles.tipEmoji}>🧠</Text>
          <Text style={styles.tipText}>
            Research shows that people who write down <Text style={styles.tipBold}>why</Text> they want a habit are 2-3× more likely to stick with it. Identity-based habits outlast motivation-based ones.
          </Text>
        </View>

        {/* Delete */}
        <TouchableOpacity style={styles.deleteBtn} onPress={handleDelete}>
          <Ionicons name="trash-outline" size={16} color="#DC2626" />
          <Text style={styles.deleteTxt}>Delete this habit</Text>
        </TouchableOpacity>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: PURPLE },

  header: {
    backgroundColor: PURPLE,
    paddingTop: Platform.OS === 'android' ? 44 : 12,
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
  backBtn: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 16,
    alignSelf: 'flex-start',
  },
  headerEmoji: { fontSize: 52, marginBottom: 8 },
  headerName:  { color: WHITE, fontSize: 26, fontWeight: '800', marginBottom: 4 },
  nameInput: {
    color: WHITE, fontSize: 24, fontWeight: '800', marginBottom: 4,
    borderBottomWidth: 2, borderBottomColor: 'rgba(255,255,255,0.5)',
    paddingBottom: 2,
  },
  headerType: { color: '#C4B5FD', fontSize: 12, fontWeight: '500' },

  content:      { flex: 1, backgroundColor: BG },
  contentInner: { padding: 16, paddingBottom: 40 },

  statsRow:   { flexDirection: 'row', gap: 10, marginBottom: 16 },
  statBox:    { flex: 1, backgroundColor: WHITE, borderRadius: 16, padding: 14, alignItems: 'center', ...Platform.select({ web: { boxShadow: '0 2px 8px rgba(0,0,0,0.07)' } }) },
  statBoxMid: { backgroundColor: PURPLE_LIGHT },
  statNum:    { fontSize: 26, fontWeight: '800', color: PURPLE, marginBottom: 4 },
  statNumBest:{ color: '#D97706' },
  statLabel:  { fontSize: 11, color: GRAY, fontWeight: '500', textAlign: 'center', lineHeight: 16 },

  completeBtn: {
    backgroundColor: PURPLE, borderRadius: 16,
    paddingVertical: 16, alignItems: 'center', marginBottom: 16,
    ...Platform.select({ web: { boxShadow: '0 4px 16px rgba(124,58,237,0.35)', cursor: 'pointer' } }),
  },
  completeBtnDone:  { backgroundColor: '#166534' },
  completeBtnText:  { color: WHITE, fontSize: 16, fontWeight: '700' },

  card: {
    backgroundColor: WHITE, borderRadius: 18, padding: 18, marginBottom: 14,
    ...Platform.select({ web: { boxShadow: '0 2px 10px rgba(0,0,0,0.07)' } }),
  },
  cardTitleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  cardTitle:    { fontSize: 15, fontWeight: '700', color: TEXT, marginBottom: 4 },
  cardSub:      { fontSize: 12, color: TEXT_LIGHT, marginBottom: 14, lineHeight: 17 },
  editLink:     { fontSize: 13, color: PURPLE, fontWeight: '600' },

  chain:      { flexDirection: 'row', flexWrap: 'wrap', gap: 5, marginBottom: 14 },
  chainCell:  { alignItems: 'center' },
  dot: {
    width: 32, height: 32, borderRadius: 16,
    alignItems: 'center', justifyContent: 'center',
  },
  dotToday: { borderWidth: 2.5, borderColor: PURPLE },
  dotCheck: { color: WHITE, fontSize: 13, fontWeight: '700' },
  chainLabel: { fontSize: 8, color: GRAY, marginTop: 2 },
  chainLegend: { flexDirection: 'row', gap: 14 },
  legendItem:  { flexDirection: 'row', alignItems: 'center', gap: 5 },
  legendDot:   { width: 10, height: 10, borderRadius: 5 },
  legendText:  { fontSize: 11, color: GRAY },

  noteInput: {
    borderWidth: 1.5, borderColor: GRAY_LIGHT, borderRadius: 12,
    padding: 12, fontSize: 14, color: TEXT, lineHeight: 20,
    minHeight: 80, marginBottom: 10, textAlignVertical: 'top',
  },
  noteText:        { fontSize: 14, color: TEXT, lineHeight: 22 },
  notePlaceholder: { color: TEXT_LIGHT, fontStyle: 'italic' },
  noteActions:     { flexDirection: 'row', alignItems: 'center', gap: 14 },
  noteSaveBtn:     { backgroundColor: PURPLE, borderRadius: 10, paddingHorizontal: 20, paddingVertical: 9 },
  noteSaveTxt:     { color: WHITE, fontWeight: '700', fontSize: 14 },
  noteCancelTxt:   { color: GRAY, fontSize: 14 },

  tipCard: { backgroundColor: PURPLE_LIGHT, flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  tipEmoji: { fontSize: 24 },
  tipText:  { flex: 1, fontSize: 13, color: '#4C1D95', lineHeight: 20 },
  tipBold:  { fontWeight: '700' },

  deleteBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 8, paddingVertical: 14, marginTop: 4,
  },
  deleteTxt: { color: '#DC2626', fontSize: 14, fontWeight: '600' },

  notFound:     { flex: 1, alignItems: 'center', justifyContent: 'center' },
  notFoundText: { color: WHITE, fontSize: 16 },
});
