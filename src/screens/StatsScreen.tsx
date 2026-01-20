import { StyleSheet, Text, View } from 'react-native';
import { useProgress } from '../context/ProgressContext';
import { colors, radius, spacing, typography } from '../theme';

export default function StatsScreen() {
  const { currentStreak, totalWorkouts, totalMinutes, getWeeklyProgress } = useProgress();
  const weeklyProgress = getWeeklyProgress();
  const todayIndex = getTodayIndex();

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Your progress</Text>
        <Text style={styles.subtitle}>See how your flexibility is building.</Text>
      </View>

      <View style={styles.metricsRow}>
        <View style={styles.metricCard}>
          <Text style={styles.metricLabel}>CURRENT STREAK</Text>
          <Text style={styles.metricValue}>{currentStreak} days</Text>
        </View>
        <View style={[styles.metricCard, styles.metricCardLast]}>
          <Text style={styles.metricLabel}>TOTAL WORKOUTS</Text>
          <Text style={styles.metricValue}>{totalWorkouts}</Text>
        </View>
      </View>

      <View style={styles.metricCardWide}>
        <Text style={styles.metricLabel}>TOTAL MINUTES</Text>
        <Text style={styles.metricValue}>{Math.round(totalMinutes)}</Text>
        <Text style={styles.metricHint}>Minutes stretched</Text>
      </View>

      <View style={styles.progressSection}>
        <View style={styles.progressHeader}>
          <Text style={styles.progressLabel}>WEEKLY PROGRESS</Text>
          <Text style={styles.progressCount}>{weeklyProgress.completedCount}/7</Text>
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
    </View>
  );
}

const weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const getTodayIndex = () => {
  const nativeIndex = new Date().getDay();
  return (nativeIndex + 6) % 7;
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: spacing.lg,
    backgroundColor: colors.white,
  },
  header: {
    marginBottom: spacing.lg,
  },
  title: {
    ...typography.heading,
  },
  subtitle: {
    marginTop: spacing.sm,
    ...typography.body,
    color: colors.gray500,
  },
  metricsRow: {
    flexDirection: 'row',
    marginBottom: spacing.md,
  },
  metricCard: {
    flex: 1,
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.gray200,
    backgroundColor: colors.gray100,
  },
  metricCardLast: {
    marginLeft: spacing.md,
  },
  metricCardWide: {
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.gray200,
    backgroundColor: colors.white,
    marginBottom: spacing.lg,
  },
  metricLabel: {
    ...typography.caption,
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: colors.gray500,
  },
  metricValue: {
    marginTop: spacing.xs,
    fontSize: 24,
    fontWeight: '700',
    color: colors.black,
  },
  metricHint: {
    marginTop: spacing.xs,
    ...typography.caption,
    color: colors.gray400,
  },
  progressSection: {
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
});
