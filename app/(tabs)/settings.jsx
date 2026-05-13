import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  SafeAreaView, Platform, Alert, TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../../store/AppContext';
import { PURPLE, PURPLE_LIGHT, BG, WHITE, GRAY, GRAY_LIGHT, TEXT, TEXT_LIGHT } from '../../constants/theme';

function Row({ icon, label, value, onPress, danger, last }) {
  return (
    <TouchableOpacity
      style={[styles.row, last && styles.rowLast]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={[styles.rowIcon, danger && styles.rowIconDanger]}>
        <Ionicons name={icon} size={18} color={danger ? '#DC2626' : PURPLE} />
      </View>
      <Text style={[styles.rowLabel, danger && styles.rowLabelDanger]}>{label}</Text>
      {value ? <Text style={styles.rowValue}>{value}</Text> : null}
      {!danger && <Ionicons name="chevron-forward" size={16} color={GRAY} />}
    </TouchableOpacity>
  );
}

function Section({ title, children }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.sectionCard}>{children}</View>
    </View>
  );
}

export default function SettingsScreen() {
  const { habits, challenges, settings, setSettings, clearAllData } = useApp();
  const [editingMorning, setEditingMorning] = useState(false);
  const [editingEvening, setEditingEvening] = useState(false);
  const [morningDraft, setMorningDraft] = useState(settings.morningTime);
  const [eveningDraft, setEveningDraft] = useState(settings.eveningTime);

  const completedChallenges = challenges.filter((c) => !!c.completedAt).length;

  const handleClear = () => {
    Alert.alert(
      'Reset all data',
      'This will delete all your habits, logs, and challenge progress. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: () => clearAllData(),
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.title}>Settings</Text>
        <Text style={styles.sub}>Preferences & data</Text>
      </View>

      <ScrollView style={styles.content} contentContainerStyle={styles.contentInner} showsVerticalScrollIndicator={false}>

        {/* Profile summary */}
        <View style={styles.profileCard}>
          <Text style={styles.profileEmoji}>🧘</Text>
          <View style={styles.profileBody}>
            <Text style={styles.profileName}>Your Progress</Text>
            <Text style={styles.profileStat}>{habits.length} habits · {completedChallenges} challenges completed</Text>
          </View>
        </View>

        {/* Notifications */}
        <Section title="Notifications">
          {Platform.OS === 'web' ? (
            <View style={styles.webNote}>
              <Ionicons name="information-circle-outline" size={18} color={PURPLE} />
              <Text style={styles.webNoteText}>
                Push notifications require the native iOS or Android app. Times are saved for when you install natively.
              </Text>
            </View>
          ) : null}
          <View style={styles.row}>
            <View style={styles.rowIcon}>
              <Ionicons name="sunny-outline" size={18} color={PURPLE} />
            </View>
            <Text style={styles.rowLabel}>Morning reminder</Text>
            {editingMorning ? (
              <TextInput
                style={styles.timeInput}
                value={morningDraft}
                onChangeText={setMorningDraft}
                onBlur={() => { setSettings({ morningTime: morningDraft }); setEditingMorning(false); }}
                autoFocus
                placeholder="HH:MM"
              />
            ) : (
              <TouchableOpacity onPress={() => setEditingMorning(true)}>
                <Text style={styles.timeValue}>{settings.morningTime}</Text>
              </TouchableOpacity>
            )}
          </View>
          <View style={[styles.row, styles.rowLast]}>
            <View style={styles.rowIcon}>
              <Ionicons name="moon-outline" size={18} color={PURPLE} />
            </View>
            <Text style={styles.rowLabel}>Evening reminder</Text>
            {editingEvening ? (
              <TextInput
                style={styles.timeInput}
                value={eveningDraft}
                onChangeText={setEveningDraft}
                onBlur={() => { setSettings({ eveningTime: eveningDraft }); setEditingEvening(false); }}
                autoFocus
                placeholder="HH:MM"
              />
            ) : (
              <TouchableOpacity onPress={() => setEditingEvening(true)}>
                <Text style={styles.timeValue}>{settings.eveningTime}</Text>
              </TouchableOpacity>
            )}
          </View>
        </Section>

        {/* About */}
        <Section title="About">
          <Row icon="apps-outline" label="Version" value="1.0.0" onPress={() => {}} last />
        </Section>

        {/* Danger zone */}
        <Section title="Data">
          <Row
            icon="trash-outline"
            label="Reset all data"
            onPress={handleClear}
            danger
            last
          />
        </Section>

        <Text style={styles.footer}>
          Built with intention. Every habit counts. 🌱
        </Text>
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

  content: { flex: 1 },
  contentInner: { padding: 16, paddingBottom: 40 },

  profileCard: {
    flexDirection: 'row', alignItems: 'center', gap: 14,
    backgroundColor: WHITE, borderRadius: 18, padding: 18, marginBottom: 20,
    ...Platform.select({ web: { boxShadow: '0 2px 10px rgba(0,0,0,0.07)' } }),
  },
  profileEmoji: { fontSize: 40 },
  profileBody: {},
  profileName: { fontSize: 17, fontWeight: '700', color: TEXT, marginBottom: 3 },
  profileStat: { fontSize: 13, color: GRAY },

  section: { marginBottom: 20 },
  sectionTitle: { fontSize: 12, fontWeight: '700', color: GRAY, textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 8, marginLeft: 4 },
  sectionCard: {
    backgroundColor: WHITE, borderRadius: 18, overflow: 'hidden',
    ...Platform.select({ web: { boxShadow: '0 2px 10px rgba(0,0,0,0.07)' } }),
  },

  row: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingHorizontal: 16, paddingVertical: 14,
    borderBottomWidth: 1, borderBottomColor: GRAY_LIGHT,
  },
  rowLast: { borderBottomWidth: 0 },
  rowIcon: {
    width: 32, height: 32, borderRadius: 8,
    backgroundColor: PURPLE_LIGHT, alignItems: 'center', justifyContent: 'center',
  },
  rowIconDanger: { backgroundColor: '#FEE2E2' },
  rowLabel: { flex: 1, fontSize: 15, color: TEXT, fontWeight: '500' },
  rowLabelDanger: { color: '#DC2626' },
  rowValue: { fontSize: 14, color: GRAY, marginRight: 4 },

  webNote: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 10,
    backgroundColor: PURPLE_LIGHT, margin: 12, padding: 12, borderRadius: 10,
  },
  webNoteText: { flex: 1, fontSize: 13, color: PURPLE, lineHeight: 18 },

  timeValue: { fontSize: 15, fontWeight: '700', color: PURPLE, marginRight: 4 },
  timeInput: {
    borderWidth: 1.5, borderColor: PURPLE, borderRadius: 8,
    paddingHorizontal: 10, paddingVertical: 4, fontSize: 15,
    color: PURPLE, fontWeight: '700', width: 70, textAlign: 'center',
  },

  footer: { textAlign: 'center', fontSize: 13, color: TEXT_LIGHT, marginTop: 8 },
});
