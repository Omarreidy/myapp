import React, { useState } from 'react';
import {
  Modal, View, Text, StyleSheet, TouchableOpacity,
  TextInput, ScrollView, Switch, Platform,
} from 'react-native';
import { useApp } from '../store/AppContext';
import { EMOJIS, PURPLE, PURPLE_LIGHT, WHITE, GRAY_LIGHT, GRAY, TEXT, TEXT_LIGHT } from '../constants/theme';

export default function AddHabitModal({ visible, onClose }) {
  const { addHabit } = useApp();
  const [name, setName] = useState('');
  const [emoji, setEmoji] = useState('🎯');
  const [isVolume, setIsVolume] = useState(false);
  const [target, setTarget] = useState('4');

  const handleSave = () => {
    if (!name.trim()) return;
    addHabit(name, emoji, isVolume ? 'volume' : 'binary', isVolume ? target : 1);
    setName('');
    setEmoji('🎯');
    setIsVolume(false);
    setTarget('4');
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <View style={styles.handle} />
          <Text style={styles.title}>New Habit</Text>

          <TextInput
            style={styles.input}
            placeholder="What's your habit?"
            placeholderTextColor="#aaa"
            value={name}
            onChangeText={setName}
            autoFocus
            maxLength={50}
          />

          <Text style={styles.label}>Pick an emoji</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.emojiScroll}>
            <View style={styles.emojiRow}>
              {EMOJIS.map((e) => (
                <TouchableOpacity
                  key={e}
                  style={[styles.emojiBtn, emoji === e && styles.emojiBtnActive]}
                  onPress={() => setEmoji(e)}
                >
                  <Text style={styles.emojiText}>{e}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>

          <View style={styles.toggleRow}>
            <View style={styles.toggleLeft}>
              <Text style={styles.toggleTitle}>Volume habit</Text>
              <Text style={styles.toggleSub}>Track a count per day (e.g., 8 glasses of water)</Text>
            </View>
            <Switch
              value={isVolume}
              onValueChange={setIsVolume}
              trackColor={{ false: GRAY_LIGHT, true: PURPLE }}
              thumbColor={WHITE}
            />
          </View>

          {isVolume && (
            <View style={styles.targetRow}>
              <Text style={styles.label}>Daily target</Text>
              <View style={styles.targetControls}>
                <TouchableOpacity
                  style={styles.targetBtn}
                  onPress={() => setTarget((t) => String(Math.max(1, parseInt(t) - 1)))}
                >
                  <Text style={styles.targetBtnText}>−</Text>
                </TouchableOpacity>
                <TextInput
                  style={styles.targetInput}
                  value={target}
                  onChangeText={(v) => setTarget(v.replace(/[^0-9]/g, ''))}
                  keyboardType="numeric"
                  maxLength={3}
                />
                <TouchableOpacity
                  style={styles.targetBtn}
                  onPress={() => setTarget((t) => String(Math.min(99, parseInt(t) + 1)))}
                >
                  <Text style={styles.targetBtnText}>+</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          <TouchableOpacity
            style={[styles.saveBtn, !name.trim() && styles.saveBtnDisabled]}
            onPress={handleSave}
            disabled={!name.trim()}
          >
            <Text style={styles.saveBtnText}>Save Habit</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.cancelBtn} onPress={onClose}>
            <Text style={styles.cancelText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: WHITE,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 24,
    paddingBottom: Platform.OS === 'ios' ? 44 : 32,
    maxHeight: '90%',
  },
  handle: {
    width: 40, height: 4, borderRadius: 2,
    backgroundColor: GRAY_LIGHT, alignSelf: 'center', marginBottom: 20,
  },
  title: { fontSize: 22, fontWeight: '800', color: TEXT, marginBottom: 20 },
  input: {
    borderWidth: 1.5, borderColor: GRAY_LIGHT, borderRadius: 14,
    paddingHorizontal: 16, paddingVertical: 13, fontSize: 15,
    color: TEXT, marginBottom: 20,
  },
  label: { fontSize: 13, fontWeight: '600', color: GRAY, marginBottom: 10 },
  emojiScroll: { marginBottom: 20 },
  emojiRow: { flexDirection: 'row', gap: 8 },
  emojiBtn: {
    width: 46, height: 46, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: '#F3F4F6',
  },
  emojiBtnActive: { backgroundColor: '#EDE9FE', borderWidth: 2, borderColor: PURPLE },
  emojiText: { fontSize: 22 },
  toggleRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#F9FAFB', borderRadius: 14,
    padding: 16, marginBottom: 16, gap: 12,
  },
  toggleLeft: { flex: 1 },
  toggleTitle: { fontSize: 15, fontWeight: '600', color: TEXT, marginBottom: 2 },
  toggleSub: { fontSize: 12, color: GRAY, lineHeight: 17 },
  targetRow: { marginBottom: 20 },
  targetControls: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  targetBtn: {
    width: 40, height: 40, borderRadius: 10,
    backgroundColor: '#F3F4F6', alignItems: 'center', justifyContent: 'center',
  },
  targetBtnText: { fontSize: 22, fontWeight: '600', color: TEXT },
  targetInput: {
    borderWidth: 1.5, borderColor: GRAY_LIGHT, borderRadius: 10,
    width: 60, textAlign: 'center', fontSize: 18,
    fontWeight: '700', color: PURPLE, paddingVertical: 8,
  },
  saveBtn: {
    backgroundColor: PURPLE, borderRadius: 14,
    paddingVertical: 16, alignItems: 'center', marginBottom: 10,
  },
  saveBtnDisabled: { opacity: 0.45 },
  saveBtnText: { color: WHITE, fontSize: 16, fontWeight: '700' },
  cancelBtn: { alignItems: 'center', paddingVertical: 10 },
  cancelText: { color: GRAY, fontSize: 14 },
});
