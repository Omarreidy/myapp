# MyApp — Habit Tracker

A psychology-driven habit tracker built with React Native and Expo. Designed to keep you engaged through proven behavioral science patterns: streaks, variable rewards, identity anchoring, and a full XP progression system.

## Features

- **Two habit types** — binary (done/not done) or volume-based (e.g. drink 8 glasses of water)
- **Seinfeld chain calendar** — 35-day visual chain so you never want to break it
- **XP & levels** — earn XP on every completion with streak bonuses and random lucky drops (20% chance)
- **8 progression levels** — Seedling → Sprout → Sapling → Builder → Achiever → Champion → Master → Legend
- **7 unlockable achievements** — triggered automatically as you hit milestones
- **3 timed challenges** — 3-Day Kickstart, Week Warrior, Month Master
- **"My Why" notes** — write the identity reason behind each habit (proven to 2–3× retention)
- **Weekly stats & completion log** — bar chart and 30-day calendar grid
- **Daily rotating quotes** — a new motivational quote each day
- **Haptic feedback + sound chimes** on every completion

## Running the app

**On your phone (Expo Go):**
```bash
npm install
npx expo start
# Scan the QR code with Expo Go (iOS/Android)
```

**In the browser:**
```bash
npx expo start --web
```

**Static web export:**
```bash
npx expo export --platform web
npx serve dist
# Open http://localhost:3000
```

## Tech stack

- [Expo](https://expo.dev) SDK 54 (New Architecture enabled)
- [Expo Router](https://expo.github.io/router) v6 — file-based navigation
- React Native + React 19
- AsyncStorage — all data persists locally on-device
- Web Audio API — chime sounds on web (no native audio dependency)

## Project structure

```
app/
  (tabs)/         # Tab screens: Today, Log, Stats, Challenges, Settings
  habit/[id].jsx  # Habit detail screen (streak, chain, My Why, delete)
components/       # HabitCard, AddHabitModal, CelebrationModal, XPBar, toasts
store/
  AppContext.jsx  # All state, persistence, and derived data
utils/            # date helpers, sound, haptics
constants/
  theme.js        # Color tokens
```
