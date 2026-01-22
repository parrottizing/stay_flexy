import type { ImageSourcePropType } from 'react-native';

export type Exercise = {
  id: string;
  name: string;
  instruction: string;
  sets: number;
  durationPerSet: number;
  restDuration: number;
  image?: ImageSourcePropType;
};

export type WorkoutConfig = {
  exercises: Exercise[];
};

const EXERCISES_PER_SESSION = 3;

/**
 * Get the exercises for the current training session.
 * Uses a sliding window pattern that rotates through all exercises:
 * - Session 0: exercises 1, 2, 3
 * - Session 1: exercises 2, 3, 4
 * - Session 2: exercises 3, 4, 5
 * - Session 3: exercises 4, 5, 1
 * - Session 4: exercises 5, 1, 2
 * - Then repeats...
 */
export const getSessionExercises = (totalWorkouts: number): Exercise[] => {
  const totalExercises = exercises.length;
  const sessionNumber = totalWorkouts % totalExercises;

  const sessionExercises: Exercise[] = [];
  for (let i = 0; i < EXERCISES_PER_SESSION; i++) {
    const exerciseIndex = (sessionNumber + i) % totalExercises;
    sessionExercises.push(exercises[exerciseIndex]);
  }

  return sessionExercises;
};

/**
 * Get the current session number (1-indexed for display)
 */
export const getSessionNumber = (totalWorkouts: number): number => {
  return (totalWorkouts % exercises.length) + 1;
};

export const exercises: Exercise[] = [
  {
    id: "hamstring-stretch",
    name: "Hamstring Stretch",
    instruction:
      "Sit with one leg extended and the other bent. Hinge forward to feel the stretch in the hamstring.",
    sets: 6,
    durationPerSet: 30,
    restDuration: 40,
    image: require("../assets/images/hamstring.png"),
  },
  {
    id: "butterfly-stretch",
    name: "Butterfly Stretch",
    instruction:
      "Sit tall, bring the soles of your feet together, and gently press your knees toward the floor.",
    sets: 3,
    durationPerSet: 30,
    restDuration: 40,
    image: require("../assets/images/butterfly.png"),
  },
  {
    id: "pancake-stretch",
    name: "Pancake Stretch",
    instruction:
      "Sit with legs wide, keep your spine long, and fold forward from the hips.",
    sets: 3,
    durationPerSet: 30,
    restDuration: 40,
    image: require("../assets/images/pancake.png"),
  },
  {
    id: "pigeon-stretch",
    name: "Pigeon Stretch",
    instruction:
      "From a lunge, bring your front shin down and square your hips, then fold forward.",
    sets: 6,
    durationPerSet: 30,
    restDuration: 40,
    image: require("../assets/images/pigeon.png"),
  },
  {
    id: "middle-split",
    name: "Middle Split",
    instruction:
      "Stand with legs wide, toes forward, and lower into a comfortable middle split position.",
    sets: 3,
    durationPerSet: 30,
    restDuration: 40,
    image: require("../assets/images/middle-split.png"),
  },
];
