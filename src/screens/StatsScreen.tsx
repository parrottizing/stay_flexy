import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useProgress } from '../context/ProgressContext';
import { colors, radius, spacing, typography } from '../theme';

const WEEK_HEADERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

export default function StatsScreen() {
  const { currentStreak, totalWorkouts, totalMinutes, getMonthlyProgress, workoutHistory } = useProgress();
  const monthlyProgress = getMonthlyProgress();
  const weeks = chunkIntoWeeks(monthlyProgress.days);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.title}>Your progress</Text>
        <Text style={styles.subtitle}>See how your flexibility is building.</Text>
      </View>

      <View style={styles.metricsRow}>
        <View style={styles.metricCard}>
          <Text style={styles.metricLabel}>CURRENT STREAK</Text>
          <Text style={styles.metricValue}>{currentStreak} sessions</Text>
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

      <View style={styles.calendarSection}>
        <View style={styles.calendarHeader}>
          <Text style={styles.calendarTitle}>{monthlyProgress.monthLabel}</Text>
          <Text style={styles.calendarCount}>
            {monthlyProgress.completedCount}/{new Date().getDate() <= new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).getDate() ? new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).getDate() : 28}
          </Text>
        </View>

        <View style={styles.weekHeaderRow}>
          {WEEK_HEADERS.map((label, index) => (
            <View key={`header-${index}`} style={styles.calendarCell}>
              <Text style={styles.weekHeaderText}>{label}</Text>
            </View>
          ))}
        </View>

        {weeks.map((week, weekIndex) => (
          <View key={`week-${weekIndex}`} style={styles.calendarRow}>
            {week.map((day, dayIndex) => {
              if (!day.isCurrentMonth) {
                return (
                  <View key={`empty-${weekIndex}-${dayIndex}`} style={styles.calendarCell}>
                    <Text style={styles.dayNumberDimmed}>{day.dayNumber}</Text>
                  </View>
                );
              }

              return (
                <View key={day.date} style={styles.calendarCell}>
                  <View
                    style={[
                      styles.dayCircle,
                      day.isCompleted && styles.dayCircleCompleted,
                      day.isToday && !day.isCompleted && styles.dayCircleToday,
                    ]}
                  >
                    {day.isCompleted ? (
                      <Text style={styles.dayCheck}>✓</Text>
                    ) : (
                      <Text
                        style={[
                          styles.dayNumber,
                          day.isToday && styles.dayNumberToday,
                        ]}
                      >
                        {day.dayNumber}
                      </Text>
                    )}
                  </View>
                </View>
              );
            })}
          </View>
        ))}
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

const chunkIntoWeeks = <T,>(days: T[]): T[][] => {
  const weeks: T[][] = [];
  for (let i = 0; i < days.length; i += 7) {
    weeks.push(days.slice(i, i + 7));
  }
  return weeks;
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

const CELL_SIZE = 36;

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

  // Monthly calendar
  calendarSection: {
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.gray200,
    backgroundColor: colors.white,
  },
  calendarHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  calendarTitle: {
    ...typography.caption,
    letterSpacing: 1,
    textTransform: 'uppercase',
    fontWeight: '600',
    color: colors.gray500,
  },
  calendarCount: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.gray500,
  },
  weekHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: spacing.xs,
  },
  weekHeaderText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.gray400,
    textAlign: 'center',
    width: CELL_SIZE,
  },
  calendarRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: spacing.xs,
  },
  calendarCell: {
    width: CELL_SIZE,
    height: CELL_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayCircle: {
    width: CELL_SIZE,
    height: CELL_SIZE,
    borderRadius: CELL_SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayCircleCompleted: {
    backgroundColor: colors.primary,
  },
  dayCircleToday: {
    borderWidth: 2,
    borderColor: colors.primary,
  },
  dayNumber: {
    fontSize: 13,
    fontWeight: '500',
    color: colors.black,
  },
  dayNumberToday: {
    color: colors.primary,
    fontWeight: '700',
  },
  dayNumberDimmed: {
    fontSize: 13,
    fontWeight: '400',
    color: colors.gray300,
  },
  dayCheck: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.white,
  },

  // History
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
