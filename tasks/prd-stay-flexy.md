# PRD: Stay Flexy - Stretching App

## Introduction

Stay Flexy is a mobile stretching application for Android that guides users through a structured 5-exercise flexibility routine. The app features a clean, modern UI with a turquoise/teal color scheme, timer-based exercises with audio cues, and comprehensive progress tracking to help users build a consistent stretching habit.

### Core Workout Structure
- **5 Exercises**: Hamstring Stretch, Butterfly Stretch, Pancake Stretch, Pigeon Stretch, Middle Split
- **3 Sets per exercise**: 30 seconds each
- **40 seconds rest** between sets
- **Total workout time**: ~14 minutes

---

## Goals

- Provide a guided, timer-based stretching workout with clear visual and audio cues
- Create a premium, visually stunning UI inspired by modern fitness apps
- Track user progress including streaks, total time stretched, and workout history
- Ensure all buttons and interactions work flawlessly
- Deliver a smooth, native-feeling Android experience using React Native

---

## User Stories

### US-001: Splash/Loading Screen
**Description:** As a user, I want to see a branded loading screen when I open the app so that I know the app is loading and feel the premium experience.

**Acceptance Criteria:**
- [ ] Display turquoise diamond logo centered on white background
- [ ] Show "MOVE BETTER. STAY FLEXY." tagline below logo
- [ ] Auto-transition to Home screen after 2-3 seconds
- [ ] Matches design from `UI_inspiration/exercise_training_screen_2.png`
- [ ] Typecheck passes

---

### US-002: Home Screen
**Description:** As a user, I want to see today's session overview when I open the app so that I can quickly start my workout.

**Acceptance Criteria:**
- [ ] Display greeting based on time of day ("Good morning", "Good afternoon", "Good evening")
- [ ] Show "Ready for your daily flow?" subtitle
- [ ] Display session card with:
  - Current week/day indicator (e.g., "WEEK 2 · DAY 1")
  - Session name (e.g., "Hip Opener" or "Flexibility Flow")
  - Duration estimate (~15 mins)
  - Exercise preview image
- [ ] "Start Session" button prominently displayed (turquoise, rounded)
- [ ] Show weekly progress indicator (e.g., "2/3" or "50% COMPLETED")
- [ ] Week calendar view showing completed days (checkmarks) and current day (highlighted)
- [ ] Bottom navigation with: Today, Program, Stats, Settings icons
- [ ] Typecheck passes
- [ ] Verify in browser/emulator

---

### US-003: Workout Overview Screen
**Description:** As a user, I want to see all exercises in my workout before starting so that I know what to expect.

**Acceptance Criteria:**
- [ ] Display workout title at top
- [ ] List all 5 exercises with:
  - Exercise name
  - Duration per set (30s)
  - Number of sets (3 sets)
  - Small preview illustration
- [ ] Show total workout duration
- [ ] "Start Workout" button at bottom
- [ ] Back navigation to Home screen
- [ ] Typecheck passes
- [ ] Verify in browser/emulator

---

### US-004: Exercise Screen - Active Set
**Description:** As a user, I want to see the current exercise with a countdown timer so that I know how long to hold the stretch.

**Acceptance Criteria:**
- [ ] Display exercise name at top with back button
- [ ] Show exercise illustration (AI-generated, consistent style)
- [ ] Display instruction text (e.g., "Keep your back straight and slowly lower your hips. Breathe deeply and hold the position.")
- [ ] Large circular countdown timer showing remaining seconds
- [ ] "SECONDS" label below timer number
- [ ] Timer counts down from 30 to 0
- [ ] Set indicator showing current set (e.g., "Set 2 of 3")
- [ ] Exercise indicator showing current exercise (e.g., "Exercise 3 of 5")
- [ ] Pause button visible and functional
- [ ] "Skip Exercise" button available
- [ ] Typecheck passes
- [ ] Verify in browser/emulator

---

### US-005: Timer Functionality
**Description:** As a user, I want the timer to automatically count down and transition between sets so that I can focus on stretching.

**Acceptance Criteria:**
- [ ] Timer counts down from 30 seconds accurately (1 second intervals)
- [ ] Play beep/chime sound when set completes (30s timer reaches 0)
- [ ] Automatically transition to rest period after set completes
- [ ] Rest timer counts down from 40 seconds
- [ ] Display "REST" label during rest periods
- [ ] Play beep/chime when rest ends and new set begins
- [ ] After final set of an exercise, automatically transition to next exercise
- [ ] After final set of final exercise, transition to completion screen
- [ ] Timer continues running when app is in background (optional: with notification)
- [ ] Typecheck passes

---

### US-006: Pause/Resume Functionality
**Description:** As a user, I want to pause the workout so that I can take a break if needed.

**Acceptance Criteria:**
- [ ] Pause button visible during active set and rest periods
- [ ] Tapping pause stops the countdown timer
- [ ] Display "PAUSED" state with timer frozen
- [ ] Pause button changes to "Resume" button when paused
- [ ] Tapping Resume continues timer from where it paused
- [ ] Audio cues do not play while paused
- [ ] Typecheck passes
- [ ] Verify in browser/emulator

---

### US-007: Skip Exercise Functionality
**Description:** As a user, I want to skip an entire exercise if I cannot perform it so that I can continue my workout.

**Acceptance Criteria:**
- [ ] "Skip Exercise" button available on exercise screen
- [ ] Tapping Skip shows confirmation dialog: "Skip Hamstring Stretch?"
- [ ] Confirming skip moves to next exercise (skips all remaining sets of current exercise)
- [ ] Skipped exercise counted as incomplete in progress tracking
- [ ] If last exercise is skipped, go to completion screen
- [ ] Typecheck passes
- [ ] Verify in browser/emulator

---

### US-008: Workout Completion Screen
**Description:** As a user, I want to see a summary when I complete my workout so that I feel accomplished.

**Acceptance Criteria:**
- [ ] Display "Workout Complete!" or "Great Job!" message
- [ ] Show workout summary:
  - Total time spent
  - Exercises completed (e.g., "5/5" or "4/5" if one skipped)
  - Sets completed
- [ ] Display streak information (e.g., "🔥 3 day streak!")
- [ ] "Finish" button returns to Home screen
- [ ] Optional: Share workout completion (future enhancement)
- [ ] Confetti or celebration animation (subtle)
- [ ] Typecheck passes
- [ ] Verify in browser/emulator

---

### US-009: Stats/Progress Screen
**Description:** As a user, I want to view my stretching progress over time so that I stay motivated.

**Acceptance Criteria:**
- [ ] Accessible from bottom navigation "Stats" icon
- [ ] Display current streak (consecutive days)
- [ ] Display total workouts completed
- [ ] Display total time stretched (in minutes/hours)
- [ ] Weekly calendar view showing completed days
- [ ] History log showing past workouts with dates
- [ ] Clean, card-based layout matching app style
- [ ] Typecheck passes
- [ ] Verify in browser/emulator

---

### US-010: Settings Screen
**Description:** As a user, I want to access app settings so that I can customize my experience.

**Acceptance Criteria:**
- [ ] Accessible from bottom navigation "Settings" icon
- [ ] Sound toggle (on/off for audio cues)
- [ ] Vibration toggle (on/off for haptic feedback)
- [ ] Reset progress option (with confirmation dialog)
- [ ] App version displayed
- [ ] Clean layout matching app style
- [ ] Typecheck passes
- [ ] Verify in browser/emulator

---

### US-011: Program Screen (Placeholder)
**Description:** As a user, I want to see the Program tab so that the navigation is complete.

**Acceptance Criteria:**
- [ ] Accessible from bottom navigation "Program" icon
- [ ] Display placeholder message: "More programs coming soon!"
- [ ] Show the current default program (our 5-exercise routine)
- [ ] Matches overall app styling
- [ ] Typecheck passes
- [ ] Verify in browser/emulator

---

### US-012: Exercise Illustrations
**Description:** As a developer, I need exercise illustrations so that users can see proper form.

**Acceptance Criteria:**
- [ ] Generate 5 AI illustrations, one for each exercise:
  - Hamstring Stretch
  - Butterfly Stretch
  - Pancake Stretch
  - Pigeon Stretch
  - Middle Split
- [ ] Consistent style across all illustrations (clean, modern, matches turquoise theme)
- [ ] Illustrations show correct form for each stretch
- [ ] Images optimized for mobile (appropriate resolution)
- [ ] Saved to project assets folder

---

### US-013: Audio Assets
**Description:** As a developer, I need audio files for timer transitions so that users get audio feedback.

**Acceptance Criteria:**
- [ ] Chime/beep sound for set completion
- [ ] Chime/beep sound for rest period ending
- [ ] Optional: Distinct sounds for set-end vs rest-end
- [ ] Audio files in appropriate format for React Native (mp3/wav)
- [ ] Audio plays reliably on Android devices

---

### US-014: Data Persistence
**Description:** As a developer, I need to persist user progress locally so that data survives app restarts.

**Acceptance Criteria:**
- [ ] Store workout completion history (date, exercises completed, total time)
- [ ] Store current streak count
- [ ] Store total lifetime stats (workouts, time stretched)
- [ ] Store user settings (sound on/off, vibration on/off)
- [ ] Use AsyncStorage or equivalent React Native storage
- [ ] Data persists across app restarts
- [ ] Typecheck passes

---

### US-015: Bottom Navigation
**Description:** As a user, I want a bottom navigation bar so that I can easily navigate between app sections.

**Acceptance Criteria:**
- [ ] Fixed position at bottom of screen
- [ ] Four icons: Today (home), Program, Stats, Settings
- [ ] Active tab highlighted (turquoise color)
- [ ] Smooth transitions between screens
- [ ] Icons match the app's visual style
- [ ] Typecheck passes
- [ ] Verify in browser/emulator

---

## Functional Requirements

- **FR-1:** App displays splash screen with logo for 2-3 seconds on launch
- **FR-2:** Home screen shows today's session with greeting, session card, and weekly progress
- **FR-3:** Workout overview lists all 5 exercises with set/duration info
- **FR-4:** Exercise screen displays illustration, instructions, and countdown timer
- **FR-5:** Timer counts down 30 seconds per set with 1-second accuracy
- **FR-6:** Audio beep plays when set completes (30s → 0)
- **FR-7:** 40-second rest period begins automatically after each set
- **FR-8:** Audio beep plays when rest ends and new set begins
- **FR-9:** Pause button stops timer; Resume button continues from paused time
- **FR-10:** Skip Exercise button skips all remaining sets of current exercise after confirmation
- **FR-11:** Completion screen shows workout summary and streak info
- **FR-12:** Stats screen shows streak, total workouts, total time, and history
- **FR-13:** Settings screen allows toggling sound and vibration
- **FR-14:** Bottom navigation enables switching between Today, Program, Stats, Settings
- **FR-15:** All progress data persists locally using AsyncStorage

---

## Non-Goals (Out of Scope)

- User accounts or cloud sync (local-only for v1)
- Custom workout creation (fixed 5-exercise routine for v1)
- iOS version (Android only for v1, but React Native allows future expansion)
- Video demonstrations (static illustrations only)
- Social features (sharing, leaderboards)
- Notifications or reminders (v2 feature)
- Multiple workout programs (single program for v1)
- In-app purchases or monetization

---

## Design Considerations

### Visual Style
- **Primary color:** Turquoise/teal (#00BCD4 or similar)
- **Background:** Clean white with subtle gray accents
- **Typography:** Modern sans-serif (Inter, Roboto, or system font)
- **Cards:** Rounded corners, subtle shadows
- **Buttons:** Rounded, turquoise background, white text
- **Timer:** Large circular progress indicator with numeric countdown

### UI Inspiration Files
- `UI_inspiration/exercise_training_screen_1.png` - Exercise screen layout
- `UI_inspiration/exercise_training_screen_2.png` - Splash/loading screen (REQUIRED)
- `UI_inspiration/exercise_training_screen_3.png` - Session card style
- `UI_inspiration/screen.png` - Home screen layout with calendar

### Exercise Data
| Exercise | Sets | Duration/Set | Rest/Set | Total Time |
|----------|------|--------------|----------|------------|
| Hamstring Stretch | 3 | 30s | 40s | 170s |
| Butterfly Stretch | 3 | 30s | 40s | 170s |
| Pancake Stretch | 3 | 30s | 40s | 170s |
| Pigeon Stretch | 3 | 30s | 40s | 170s |
| Middle Split | 3 | 30s | 40s | 170s |

**Note:** Rest period comes AFTER each set. Final set of each exercise has no rest before transitioning to next exercise.

### Exercise Instructions
1. **Hamstring Stretch:** Sit with one leg extended. Reach toward your toes while keeping your back straight. Hold and breathe deeply.
2. **Butterfly Stretch:** Sit with soles of feet together. Hold your feet and gently press knees toward the floor. Keep your back straight.
3. **Pancake Stretch:** Sit with legs spread wide. Lean forward from your hips, reaching toward the floor. Keep your chest open.
4. **Pigeon Stretch:** From all fours, bring one knee forward. Extend the back leg. Lower your hips and hold. Keep hips square.
5. **Middle Split:** Stand with feet wide apart. Slowly lower your hips toward the floor. Use hands for support. Keep your back straight.

---

## Technical Considerations

### Technology Stack
- **Framework:** React Native (Expo or bare workflow)
- **Language:** TypeScript
- **Navigation:** React Navigation (bottom tabs + stack)
- **State Management:** React Context or Zustand (lightweight)
- **Storage:** AsyncStorage for local persistence
- **Audio:** expo-av or react-native-sound
- **UI Components:** Custom components matching design system

### Project Structure (Suggested)
```
src/
├── components/        # Reusable UI components
├── screens/           # Screen components
├── navigation/        # Navigation configuration
├── context/           # React Context providers
├── hooks/             # Custom hooks (useTimer, useProgress)
├── utils/             # Helper functions
├── assets/
│   ├── images/        # Exercise illustrations
│   ├── sounds/        # Audio files
│   └── fonts/         # Custom fonts (if needed)
├── data/              # Exercise data, constants
└── types/             # TypeScript type definitions
```

### Key Dependencies
- `react-native` / `expo`
- `@react-navigation/native`
- `@react-navigation/bottom-tabs`
- `@react-native-async-storage/async-storage`
- `expo-av` (for audio)

---

## Success Metrics

- All 5 exercises are completable with working timers
- Timer accuracy: ±1 second over the full workout
- All buttons (Start, Pause, Resume, Skip, Next) work correctly
- Audio cues play reliably at transition points
- Progress data persists across app restarts
- App feels responsive with no noticeable lag
- UI matches the premium aesthetic of inspiration images

---

## Open Questions

1. Should we show the next exercise preview during the rest period between exercises? (Enhancement for v2)
2. Should there be a different rest duration between exercises vs. between sets? (Currently both 40s)
3. What specific sound/chime style is preferred? (Will need to source or create audio assets)
4. Should the app work in landscape mode or portrait only? (Recommend portrait-only for v1)

---

## Appendix: Screen Flow

```
App Launch
    │
    ▼
[Splash Screen] ──(2-3s)──► [Home Screen]
                                  │
                    ┌─────────────┼─────────────┐
                    │             │             │
                    ▼             ▼             ▼
              [Program]      [Stats]      [Settings]
                    │
                    ▼
          [Workout Overview]
                    │
                    ▼
          [Exercise Screen] ◄──┐
                    │          │
                    ▼          │
           (30s Set Timer)     │
                    │          │
                    ▼          │
            (Beep – Set End)   │
                    │          │
                    ▼          │
          (40s Rest Timer)     │
                    │          │
                    ▼          │
           (Beep – Rest End)   │
                    │          │
                    ▼          │
        [Next Set] ────────────┘
              or
        [Next Exercise] ───────► [Exercise Screen] (next exercise)
              or
        [Workout Complete] ────► [Completion Screen]
                                        │
                                        ▼
                                  [Home Screen]
```
