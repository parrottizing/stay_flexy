# Ralph Agent Instructions

## Overview

Ralph is an autonomous AI agent loop that runs Amp repeatedly until all PRD items are complete. Each iteration is a fresh Amp instance with clean context.

## Commands

```bash
# Run the flowchart dev server
cd flowchart && npm run dev

# Build the flowchart
cd flowchart && npm run build

# Run Ralph (from your project that has prd.json)
./ralph.sh [max_iterations]
```

## Key Files

- `ralph.sh` - The bash loop that spawns fresh Amp instances
- `prompt.md` - Instructions given to each Amp instance
- `prd.json.example` - Example PRD format
- `flowchart/` - Interactive React Flow diagram explaining how Ralph works

## Flowchart

The `flowchart/` directory contains an interactive visualization built with React Flow. It's designed for presentations - click through to reveal each step with animations.

To run locally:
```bash
cd flowchart
npm install
npm run dev
```

## Patterns

- Each iteration spawns a fresh Amp instance with clean context
- Memory persists via git history, `progress.txt`, and `prd.json`
- Stories should be small enough to complete in one context window
- Always update AGENTS.md with discovered patterns for future iterations
- ESLint config lives in `.eslintrc.js` (extends `eslint-config-universe`) with `parserOptions.project` pointing at `tsconfig.json`
- Navigation is defined in `src/navigation/RootNavigator.tsx`, with the Today tab hosting the workout flow stack
- Progress state persists via `src/context/ProgressContext.tsx` using AsyncStorage key `stay-flexy-progress-v1` and the provider wraps `App.tsx`
- Settings state persists via `src/context/SettingsContext.tsx` using AsyncStorage key `stay-flexy-settings-v1` and the provider wraps `App.tsx`
- When a screen has a fixed header plus a ScrollView, set the ScrollView to `flex: 1` so content can scroll on short screens
- Skip exercise confirmation uses a custom `Modal` in `src/screens/ExerciseScreen.tsx` for polished UI instead of the native alert
- Skip exercise modal pauses the timer and resumes it on cancel in `src/screens/ExerciseScreen.tsx`
- Exit workout confirmation uses the same custom modal pattern and pauses/resumes the timer in `src/screens/ExerciseScreen.tsx`
- Exercise instructions are hidden behind a question-mark info button on the illustration and shown in a custom modal that pauses/resumes the timer in `src/screens/ExerciseScreen.tsx`
- Session duration estimates should include rest after each non-final exercise (one restDuration) to match the workout timer flow; completion time uses planned total seconds (when all exercises are completed) and is rounded up to whole minutes for display
