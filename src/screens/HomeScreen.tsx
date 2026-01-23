import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useProgress } from '../context/ProgressContext';
import { getSessionExercises, getSessionNumber } from '../data/exercises';
import { colors, radius, spacing, typography } from '../theme';

const weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export default function HomeScreen() {
  const navigation = useNavigation();
  const { currentStreak, getWeeklyProgress, totalWorkouts } = useProgress();
  const weeklyProgress = getWeeklyProgress();
  const greeting = getGreeting();
  const todayIndex = getTodayIndex();
  const completedCount = weeklyProgress.completedCount;

  const sessionExercises = getSessionExercises(totalWorkouts);
  const sessionNumber = getSessionNumber(totalWorkouts);
  const totalSeconds = sessionExercises.reduce((sum, exercise) => {
    const restTime = Math.max(exercise.sets - 1, 0) * exercise.restDuration;
    return sum + exercise.sets * exercise.durationPerSet + restTime;
  }, 0);
  const totalMinutes = Math.ceil(totalSeconds / 60);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{greeting}</Text>
        <Text style={styles.subtitle}>Ready for your daily flow?</Text>
      </View>

      <View style={styles.progressSection}>
        <View style={styles.progressHeader}>
          <Text style={styles.progressLabel}>WEEKLY PROGRESS</Text>
          <Text style={styles.progressCount}>{completedCount}/7</Text>
        </View>
        <View style={styles.progressRow}>
          {weekDays.map((day, index) => {
            const isToday = index === todayIndex;
            const isCompleted = weeklyProgress.days[index]?.isCompleted ?? false;

            return (
              <View key={day} style={styles.progressDay}>
                <View
                  style={[
                    styles.dayCircle,
                    isToday && styles.dayCircleToday,
                    isCompleted && styles.dayCircleComplete,
                  ]}
                >
                  {isCompleted ? (
                    <Text style={styles.dayCheck}>✓</Text>
                  ) : (
                    <Text style={[styles.dayText, isToday && styles.dayTextToday]}>
                      {day[0]}
                    </Text>
                  )}
                </View>
                <Text style={styles.dayLabel}>{day}</Text>
              </View>
            );
          })}
        </View>
      </View>

      <View style={styles.sessionCard}>
        <Text style={styles.sessionLabel}>TODAY'S SESSION</Text>
        <Text style={styles.sessionTitle}>Session {sessionNumber}</Text>
        <Text style={styles.sessionMeta}>
          {sessionExercises.length} exercises • {totalMinutes} mins
        </Text>
        <View style={styles.exerciseList}>
          {sessionExercises.map((exercise, index) => (
            <View
              key={exercise.id}
              style={[
                styles.exerciseListItem,
                index === sessionExercises.length - 1 ? styles.exerciseListItemLast : null,
              ]}
            >
              <View style={styles.exerciseBullet} />
              <Text style={styles.exerciseItemText}>{exercise.name}</Text>
            </View>
          ))}
        </View>

        <Pressable
          style={styles.startButton}
          onPress={() => navigation.navigate('WorkoutOverview' as never)}
        >
          <Text style={styles.startButtonText}>Start Session</Text>
        </Pressable>
        <View style={styles.streakRow}>
          <Text style={styles.streakLabel}>Current streak</Text>
          <Text style={styles.streakValue}>{currentStreak} days</Text>
        </View>
        <View style={styles.streakRow}>
          <Text style={styles.streakLabel}>Total sessions</Text>
          <Text style={styles.streakValue}>{totalWorkouts}</Text>
        </View>
      </View>
    </View>
  );
}

const getGreeting = () => {
  const hour = new Date().getHours();

  if (hour < 12) {
    return 'Good morning';
  }

  if (hour < 18) {
    return 'Good afternoon';
  }

  return 'Good evening';
};

const getTodayIndex = () => {
  const nativeIndex = new Date().getDay();
  return (nativeIndex + 6) % 7;
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
    backgroundColor: colors.white,
  },
  header: {
    marginBottom: spacing.xl,
  },
  title: {
    ...typography.heading,
  },
  subtitle: {
    marginTop: spacing.xs,
    ...typography.body,
  },
  progressSection: {
    marginBottom: spacing.lg,
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.gray200,
    backgroundColor: colors.white,
  },
  progressHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  progressLabel: {
    ...typography.caption,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  progressCount: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.gray500,
  },
  progressRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  progressDay: {
    alignItems: 'center',
    flex: 1,
  },
  dayCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.gray100,
  },
  dayCircleToday: {
    backgroundColor: colors.primary,
  },
  dayCircleComplete: {
    backgroundColor: colors.primary,
  },
  dayText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.gray500,
  },
  dayTextToday: {
    color: colors.white,
  },
  dayCheck: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.white,
  },
  dayLabel: {
    marginTop: spacing.xs,
    fontSize: 11,
    color: colors.gray400,
  },
  sessionCard: {
    backgroundColor: colors.gray100,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.gray200,
  },
  sessionLabel: {
    ...typography.caption,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  sessionTitle: {
    marginTop: spacing.sm,
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '700',
    color: colors.black,
  },
  sessionMeta: {
    marginTop: spacing.xs,
    ...typography.body,
  },
  exerciseList: {
    marginTop: spacing.sm,
  },
  exerciseListItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  exerciseListItemLast: {
    marginBottom: 0,
  },
  exerciseBullet: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.gray400,
    marginRight: spacing.sm,
  },
  exerciseItemText: {
    ...typography.body,
    color: colors.gray500,
  },
  streakRow: {
    marginTop: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  streakLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.gray500,
  },
  streakValue: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.black,
  },
  startButton: {
    marginTop: spacing.lg,
    backgroundColor: colors.primary,
    borderRadius: radius.pill,
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  startButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
});
