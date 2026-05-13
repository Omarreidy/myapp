# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# Phone (Expo Go — scan QR code on same Wi-Fi)
npx expo start

# Web browser (interactive dev server)
npx expo start --web

# Static web export → serve locally at localhost:3000
npx expo export --platform web
npx serve dist
```

There are no tests configured. No linter is configured beyond what Expo's Babel preset enforces.

> **Note:** `babel-preset-expo@55` is installed but Expo SDK 54 expects `~54.0.10`. This version skew is harmless in practice but can produce a warning on startup.

## Architecture

**Tech stack:** React Native + Expo SDK 54, Expo Router v6 (file-based), React 19, AsyncStorage for persistence, Web Audio API for sound (no expo-av), expo-haptics (no-op on web).

### Navigation structure

```
app/
  _layout.jsx          ← Root Stack (headerShown: false)
  (tabs)/
    _layout.jsx        ← Tab bar (5 tabs)
    index.jsx          ← "Today" screen
    log.jsx            ← Completion log calendar
    stats.jsx          ← Weekly chart + streak bars
    challenges.jsx     ← 3 time-boxed challenges
    settings.jsx       ← Notification times + data reset
  habit/
    [id].jsx           ← Habit detail (outside tabs group, slides in as a card)
```

`app/habit/[id].jsx` is a Stack screen with `presentation: 'card'`. It is reached by `router.push('/habit/${habit.id}')` from `HabitCard`'s left tap area.

### State management

All state lives in `store/AppContext.jsx` (a single React Context + `AppProvider`). Every state slice persists to AsyncStorage under `_v2` keys and is loaded once on mount (guarded by a `loaded` flag that returns `null` until hydration completes).

**State slices:**
| Slice | AsyncStorage key | Shape |
|-------|-----------------|-------|
| `habits` | `habits_v2` | `{ id, name, emoji, type ('binary'|'volume'), target, createdAt }[]` |
| `completions` | `completions_v2` | `{ [dateKey]: { [habitId]: count } }` |
| `challenges` | `challenges_v2` | `{ id, name, startDate, completedAt, durationDays }[]` |
| `xp` | `xp_v2` | number |
| `earnedAchievements` | `achievements_v2` | `string[]` (achievement IDs) |
| `habitNotes` | `habitNotes_v2` | `{ [habitId]: string }` |
| `settings` | `settings_v2` | `{ morningTime, eveningTime }` |

**Key derived values** (computed on every render, not stored):
- `getStreak(habit)` — walks backwards from today; skips today if not yet complete
- `getBestStreak(habit)` — scans last 90 days
- `getHabitHistory(habitId, days)` — returns `{ key, count, done }[]` array used by chain calendar and log screen
- `getWeeklyData()` — 7-day array with per-day completion percentage

### XP and levels

Defined in `AppContext.jsx` as exported constants:
- `LEVELS` — 8 levels (Seedling → Legend), threshold-based on cumulative XP
- `ACHIEVEMENT_DEFS` — 7 achievements checked in `(tabs)/index.jsx`'s `useEffect`

XP is awarded inside `HabitCard`'s `useEffect` on the `done` transition (false → true): base (10 binary / 15 volume) + streak bonus (up to 20) + lucky bonus (+20 at 20% probability). The lucky roll also triggers a gold-styled `InsightToast`.

### Habit types

- **binary** — single tap toggles 0↔1; complete when `count >= 1`
- **volume** — stepper +/− buttons; complete when `count >= target`; `HabitCard` shows a progress bar

### Sound and haptics

`utils/sound.js` uses the Web Audio API directly (no native dependency). All three exports (`playChime`, `playComplete`, `playCelebration`) are no-ops on non-web platforms. `utils/haptics.js` wraps `expo-haptics` with a `Platform.OS !== 'web'` guard.

### Psychology / engagement patterns in the UI

- **Variable reward:** 20% chance of lucky XP bonus on each completion
- **Loss aversion:** streak display on every card + Seinfeld chain calendar in detail screen
- **Identity anchoring:** "My Why" note per habit in detail screen
- **Endowed progress:** XPBar always visible in Today header
- **Urgency:** "⏰ Xh left" badge in Today header when not all habits done
- **Daily novelty:** 7 rotating quotes keyed to day-of-year
- **Achievement collection:** 7 unlockable achievements, checked on every completions/habits change in Today screen

### Theme

All color constants are in `constants/theme.js`. Import from there — never declare local color constants in screen files (this caused duplicate-identifier errors before).
