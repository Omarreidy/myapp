import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  SafeAreaView,
  Platform,
} from 'react-native';

const INITIAL_HABITS = [
  { id: '1', name: 'Morning workout', emoji: '🏋️', streak: 5 },
  { id: '2', name: 'Read for 20 min', emoji: '📚', streak: 12 },
  { id: '3', name: 'Drink 8 glasses of water', emoji: '💧', streak: 3 },
  { id: '4', name: 'Meditate', emoji: '🧘', streak: 7 },
  { id: '5', name: 'No social media before noon', emoji: '📵', streak: 2 },
];

const EMOJIS = ['🏋️', '📚', '💧', '🧘', '📵', '🍎', '🚶', '😴', '✍️', '🎯', '🌿', '💊'];

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export default function App() {
  const today = new Date();
  const [habits, setHabits] = useState(INITIAL_HABITS);
  const [completed, setCompleted] = useState(new Set());
  const [modalVisible, setModalVisible] = useState(false);
  const [newName, setNewName] = useState('');
  const [newEmoji, setNewEmoji] = useState('🎯');

  const toggleHabit = (id) => {
    setCompleted((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const addHabit = () => {
    if (!newName.trim()) return;
    const id = Date.now().toString();
    setHabits((prev) => [...prev, { id, name: newName.trim(), emoji: newEmoji, streak: 0 }]);
    setNewName('');
    setNewEmoji('🎯');
    setModalVisible(false);
  };

  const deleteHabit = (id) => {
    setHabits((prev) => prev.filter((h) => h.id !== id));
    setCompleted((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  };

  const doneCount = habits.filter((h) => completed.has(h.id)).length;
  const progress = habits.length > 0 ? doneCount / habits.length : 0;

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="light" />

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.dateLabel}>
          {DAYS[today.getDay()]}, {MONTHS[today.getMonth()]} {today.getDate()}
        </Text>
        <Text style={styles.headerTitle}>My Habits</Text>
        <Text style={styles.headerSub}>
          {doneCount} of {habits.length} completed today
        </Text>

        {/* Progress bar */}
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
        </View>
      </View>

      {/* Habit list */}
      <ScrollView style={styles.list} contentContainerStyle={styles.listContent}>
        {habits.map((habit) => {
          const done = completed.has(habit.id);
          return (
            <TouchableOpacity
              key={habit.id}
              style={[styles.card, done && styles.cardDone]}
              onPress={() => toggleHabit(habit.id)}
              activeOpacity={0.7}
            >
              <Text style={styles.cardEmoji}>{habit.emoji}</Text>
              <View style={styles.cardBody}>
                <Text style={[styles.cardName, done && styles.cardNameDone]}>{habit.name}</Text>
                <Text style={styles.cardStreak}>🔥 {habit.streak + (done ? 1 : 0)} day streak</Text>
              </View>
              <View style={[styles.check, done && styles.checkDone]}>
                {done && <Text style={styles.checkMark}>✓</Text>}
              </View>
              <TouchableOpacity
                style={styles.deleteBtn}
                onPress={() => deleteHabit(habit.id)}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Text style={styles.deleteText}>×</Text>
              </TouchableOpacity>
            </TouchableOpacity>
          );
        })}

        {habits.length === 0 && (
          <View style={styles.empty}>
            <Text style={styles.emptyEmoji}>🌱</Text>
            <Text style={styles.emptyText}>No habits yet. Add one below!</Text>
          </View>
        )}
      </ScrollView>

      {/* Add button */}
      <TouchableOpacity style={styles.fab} onPress={() => setModalVisible(true)}>
        <Text style={styles.fabText}>+ Add Habit</Text>
      </TouchableOpacity>

      {/* Add habit modal */}
      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={styles.overlay}>
          <View style={styles.sheet}>
            <Text style={styles.sheetTitle}>New Habit</Text>

            <TextInput
              style={styles.input}
              placeholder="Habit name…"
              placeholderTextColor="#aaa"
              value={newName}
              onChangeText={setNewName}
              autoFocus
            />

            <Text style={styles.emojiLabel}>Pick an emoji</Text>
            <View style={styles.emojiGrid}>
              {EMOJIS.map((e) => (
                <TouchableOpacity
                  key={e}
                  style={[styles.emojiBtn, newEmoji === e && styles.emojiBtnActive]}
                  onPress={() => setNewEmoji(e)}
                >
                  <Text style={styles.emojiOption}>{e}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity style={styles.saveBtn} onPress={addHabit}>
              <Text style={styles.saveBtnText}>Save Habit</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.cancelBtn} onPress={() => setModalVisible(false)}>
              <Text style={styles.cancelBtnText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const PURPLE = '#7C3AED';
const PURPLE_LIGHT = '#EDE9FE';

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: PURPLE },

  header: {
    backgroundColor: PURPLE,
    paddingHorizontal: 24,
    paddingTop: Platform.OS === 'android' ? 40 : 8,
    paddingBottom: 24,
  },
  dateLabel: { color: '#C4B5FD', fontSize: 13, fontWeight: '500', marginBottom: 4 },
  headerTitle: { color: '#fff', fontSize: 28, fontWeight: '800', marginBottom: 2 },
  headerSub: { color: '#DDD6FE', fontSize: 14, marginBottom: 16 },

  progressTrack: {
    height: 8,
    backgroundColor: 'rgba(255,255,255,0.25)',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#A3E635',
    borderRadius: 4,
  },

  list: { flex: 1, backgroundColor: '#F5F3FF' },
  listContent: { padding: 16, paddingBottom: 100 },

  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  cardDone: { backgroundColor: PURPLE_LIGHT },
  cardEmoji: { fontSize: 28, marginRight: 14 },
  cardBody: { flex: 1 },
  cardName: { fontSize: 16, fontWeight: '600', color: '#1F2937', marginBottom: 2 },
  cardNameDone: { color: PURPLE, textDecorationLine: 'line-through' },
  cardStreak: { fontSize: 12, color: '#6B7280' },

  check: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: '#D1D5DB',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },
  checkDone: { backgroundColor: PURPLE, borderColor: PURPLE },
  checkMark: { color: '#fff', fontSize: 14, fontWeight: '700' },

  deleteBtn: { marginLeft: 10, padding: 2 },
  deleteText: { fontSize: 22, color: '#D1D5DB', lineHeight: 24 },

  empty: { alignItems: 'center', marginTop: 60 },
  emptyEmoji: { fontSize: 48, marginBottom: 12 },
  emptyText: { color: '#9CA3AF', fontSize: 15 },

  fab: {
    position: 'absolute',
    bottom: 32,
    left: 24,
    right: 24,
    backgroundColor: PURPLE,
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
    shadowColor: PURPLE,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  fabText: { color: '#fff', fontSize: 16, fontWeight: '700' },

  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: 40,
  },
  sheetTitle: { fontSize: 20, fontWeight: '800', color: '#1F2937', marginBottom: 16 },
  input: {
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: '#111',
    marginBottom: 20,
  },
  emojiLabel: { fontSize: 13, fontWeight: '600', color: '#6B7280', marginBottom: 10 },
  emojiGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 24 },
  emojiBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F3F4F6',
  },
  emojiBtnActive: { backgroundColor: PURPLE_LIGHT, borderWidth: 2, borderColor: PURPLE },
  emojiOption: { fontSize: 22 },

  saveBtn: {
    backgroundColor: PURPLE,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginBottom: 10,
  },
  saveBtnText: { color: '#fff', fontSize: 15, fontWeight: '700' },
  cancelBtn: { alignItems: 'center', paddingVertical: 10 },
  cancelBtnText: { color: '#9CA3AF', fontSize: 14 },
});
