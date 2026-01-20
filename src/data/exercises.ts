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

export const exercises: Exercise[] = [
  {
    id: "hamstring-stretch",
    name: "Hamstring Stretch",
    instruction:
      "Sit with one leg extended and the other bent. Hinge forward to feel the stretch in the hamstring.",
    sets: 3,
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
    sets: 3,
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
