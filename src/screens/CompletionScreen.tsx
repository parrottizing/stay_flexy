import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useEffect, useMemo, useRef } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useProgress } from '../context/ProgressContext';
import { exercises } from '../data/exercises';
import { colors, radius, spacing, typography } from '../theme';

const getDateKey = (date: Date) => {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, '0');
  const day = `${date.getDate()}`.padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export default function CompletionScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const { addWorkout, currentStreak } = useProgress();
  const hasRecordedRef = useRef(false);
  const params = route.params as
    | {
        completedExercises?: number;
        totalExercises?: number;
        totalTimeSeconds?: number;
        plannedTotalSeconds?: number;
      }
    | undefined;
  const totalExercises = params?.totalExercises ?? exercises.length;
  const completedExercises = params?.completedExercises ?? totalExercises;
  const totalTimeSeconds = params?.totalTimeSeconds ?? 0;
  const plannedTotalSeconds = params?.plannedTotalSeconds;
  const displayTimeSeconds =
    plannedTotalSeconds != null && completedExercises === totalExercises
      ? plannedTotalSeconds
      : totalTimeSeconds;
  const skippedExercises = Math.max(0, totalExercises - completedExercises);

  const formattedTime = useMemo(() => {
    if (displayTimeSeconds < 60) {
      return `${displayTimeSeconds}s`;
    }
    const minutes = Math.ceil(displayTimeSeconds / 60);
    return `${minutes}m`;
  }, [displayTimeSeconds]);

  const streakLabel = useMemo(() => {
    const days = currentStreak === 1 ? 'day' : 'days';
    return `🔥 ${currentStreak} ${days} streak!`;
  }, [currentStreak]);

  useEffect(() => {
    if (hasRecordedRef.current) {
      return;
    }
    hasRecordedRef.current = true;
    addWorkout({
      date: getDateKey(new Date()),
      exercisesCompleted: completedExercises,
      totalTime: displayTimeSeconds,
      skipped: skippedExercises,
    });
  }, [addWorkout, completedExercises, displayTimeSeconds, skippedExercises]);

  return (
    <View style={styles.container}>
      <View style={styles.hero}>
        <View style={styles.badge}>
          <Ionicons name="checkmark" size={28} color={colors.primary} />
        </View>
        <Text style={styles.title}>Workout Complete!</Text>
        <Text style={styles.subtitle}>
          You showed up for yourself today. Keep the streak alive.
        </Text>
      </View>

      <View style={styles.summaryCard}>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Exercises completed</Text>
          <Text style={styles.summaryValue}>{`${completedExercises}/${totalExercises}`}</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Total time</Text>
          <Text style={styles.summaryValue}>{formattedTime}</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Current streak</Text>
          <Text style={styles.streakValue}>{streakLabel}</Text>
        </View>
      </View>

      <Pressable
        style={({ pressed }) => [
          styles.finishButton,
          pressed ? styles.finishButtonPressed : null,
        ]}
        onPress={() => navigation.navigate('Home' as never)}
      >
        <Text style={styles.finishButtonText}>Finish</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: spacing.lg,
    backgroundColor: colors.white,
  },
  hero: {
    alignItems: 'center',
    marginTop: spacing.xl,
  },
  badge: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 2,
    borderColor: colors.primary,
    backgroundColor: colors.gray100,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  title: {
    ...typography.heading,
    textAlign: 'center',
  },
  subtitle: {
    marginTop: spacing.sm,
    ...typography.body,
    textAlign: 'center',
  },
  summaryCard: {
    marginTop: spacing.xl,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.gray200,
    backgroundColor: colors.gray100,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.lg,
    gap: spacing.md,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  summaryLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.gray500,
  },
  summaryValue: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.black,
  },
  streakValue: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.black,
  },
  divider: {
    height: 1,
    backgroundColor: colors.gray200,
  },
  finishButton: {
    marginTop: spacing.xl,
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
  },
  finishButtonPressed: {
    opacity: 0.85,
  },
  finishButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.white,
  },
});
