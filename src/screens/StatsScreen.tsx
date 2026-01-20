import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useProgress } from '../context/ProgressContext';
import { colors, radius, spacing, typography } from '../theme';

export default function StatsScreen() {
  const { currentStreak, totalWorkouts, totalMinutes, getWeeklyProgress, workoutHistory } = useProgress();
  const weeklyProgress = getWeeklyProgress();
  const todayIndex = getTodayIndex();

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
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

      <View style={styles.historySection}>
        <View style={styles.historyHeader}>
          <Text style={styles.historyLabel}>WORKOUT HISTORY</Text>
        </View>
        {workoutHistory.length === 0 ? (
          <View style={styles.historyEmpty}>
            <Text style={styles.historyEmptyText}>No workouts yet</Text>
          </View>
        ) : (
          <View style={styles.historyList}>
            {workoutHistory.map((record, index) => (
              <View
                key={`${record.date}-${index}`}
                style={[
                  styles.historyItem,
                  index === workoutHistory.length - 1 ? styles.historyItemLast : null,
                ]}
              >
                <View>
                  <Text style={styles.historyDate}>{formatDate(record.date)}</Text>
                  <Text style={styles.historyMeta}>
                    {`${record.exercisesCompleted} exercises`}
                  </Text>
                </View>
                <Text style={styles.historyDuration}>
                  {formatDuration(record.totalTime)}
                </Text>
              </View>
            ))}
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const getTodayIndex = () => {
  const nativeIndex = new Date().getDay();
  return (nativeIndex + 6) % 7;
};

const formatDate = (dateKey: string) => {
  const date = new Date(dateKey);
  if (Number.isNaN(date.getTime())) {
    return dateKey;
  }
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

const formatDuration = (totalSeconds: number) => {
  if (!Number.isFinite(totalSeconds)) {
    return '0 min';
  }
  const minutes = Math.round(totalSeconds / 60);
  if (minutes <= 0) {
    return `${Math.max(0, Math.round(totalSeconds))}s`;
  }
  return `${minutes} min`;
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: spacing.lg,
    backgroundColor: colors.white,
  },
  content: {
    paddingBottom: spacing.xl,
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
  historySection: {
    marginTop: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.gray200,
    backgroundColor: colors.white,
    padding: spacing.md,
  },
  historyHeader: {
    marginBottom: spacing.sm,
  },
  historyLabel: {
    ...typography.caption,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  historyEmpty: {
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  historyEmptyText: {
    ...typography.body,
    color: colors.gray400,
  },
  historyList: {
    gap: spacing.sm,
  },
  historyItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: colors.gray100,
  },
  historyItemLast: {
    marginBottom: spacing.xs,
  },
  historyDate: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.black,
  },
  historyMeta: {
    marginTop: spacing.xs,
    fontSize: 12,
    color: colors.gray500,
  },
  historyDuration: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.gray500,
  },
});
