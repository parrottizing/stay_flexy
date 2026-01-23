import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { Image, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useProgress } from '../context/ProgressContext';
import { Exercise, getSessionExercises, getSessionNumber } from '../data/exercises';
import { colors, radius, spacing, typography } from '../theme';

export default function WorkoutOverviewScreen() {
  const navigation = useNavigation();
  const { totalWorkouts } = useProgress();
  const sessionExercises = getSessionExercises(totalWorkouts);
  const sessionNumber = getSessionNumber(totalWorkouts);
  const { height } = useWindowDimensions();
  const isCompact = height < 760;

  const totalSeconds = sessionExercises.reduce((sum, exercise) => {
    const restTime = Math.max(exercise.sets - 1, 0) * exercise.restDuration;
    return sum + exercise.sets * exercise.durationPerSet + restTime;
  }, 0);
  const totalMinutes = Math.ceil(totalSeconds / 60);

  return (
    <View style={styles.container}>
      <View style={[styles.header, isCompact ? styles.headerCompact : null]}>
        <Pressable
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="chevron-back" size={22} color={colors.gray500} />
          <Text style={styles.backLabel}>Back</Text>
        </Pressable>
        <Text style={styles.title}>Session {sessionNumber}</Text>
        <Text style={styles.subtitle}>Your stretch sequence for today.</Text>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.listContent,
          isCompact ? styles.listContentCompact : null,
        ]}
        showsVerticalScrollIndicator={false}
      >
        {sessionExercises.map((exercise) => (
          <View
            key={exercise.id}
            style={[styles.exerciseCard, isCompact ? styles.exerciseCardCompact : null]}
          >
            {renderThumbnail(exercise, isCompact)}
            <View style={styles.exerciseInfo}>
              <Text style={[styles.exerciseName, isCompact ? styles.exerciseNameCompact : null]}>
                {exercise.name}
              </Text>
              <Text style={[styles.exerciseMeta, isCompact ? styles.exerciseMetaCompact : null]}>
                {exercise.durationPerSet}s x {exercise.sets} sets
              </Text>
            </View>
          </View>
        ))}

        <View style={[styles.totalCard, isCompact ? styles.totalCardCompact : null]}>
          <Text style={styles.totalLabel}>TOTAL DURATION</Text>
          <Text style={[styles.totalValue, isCompact ? styles.totalValueCompact : null]}>
            {totalMinutes} mins
          </Text>
        </View>

        <Pressable
          style={[styles.startButton, isCompact ? styles.startButtonCompact : null]}
          onPress={() => navigation.navigate('Exercise' as never)}
        >
          <Text style={styles.startButtonText}>Start Workout</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const renderThumbnail = (exercise: Exercise, isCompact: boolean) => {
  if (exercise.image != null) {
    return (
      <View style={[styles.thumbnail, isCompact ? styles.thumbnailCompact : null]}>
        <Image source={exercise.image} style={styles.thumbnailImage} resizeMode="cover" />
      </View>
    );
  }

  return (
    <View
      style={[
        styles.thumbnail,
        isCompact ? styles.thumbnailCompact : null,
        styles.thumbnailPlaceholder,
      ]}
    >
      <Ionicons name="body-outline" size={isCompact ? 20 : 26} color={colors.primary} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
  },
  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
    paddingBottom: spacing.md,
  },
  headerCompact: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.lg,
    paddingBottom: spacing.sm,
  },
  scroll: {
    flex: 1,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    marginBottom: spacing.md,
  },
  backLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.gray500,
  },
  title: {
    ...typography.heading,
  },
  subtitle: {
    marginTop: spacing.xs,
    ...typography.body,
  },
  listContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
  },
  listContentCompact: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.lg,
  },
  exerciseCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.gray200,
    backgroundColor: colors.gray100,
    marginBottom: spacing.lg,
    minHeight: 84,
  },
  exerciseCardCompact: {
    padding: spacing.md,
    marginBottom: spacing.md,
    minHeight: 72,
  },
  thumbnail: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.lg,
    borderWidth: 1,
    borderColor: colors.gray200,
    overflow: 'hidden',
  },
  thumbnailCompact: {
    width: 44,
    height: 44,
    borderRadius: 22,
    marginRight: spacing.md,
  },
  thumbnailImage: {
    width: '100%',
    height: '100%',
  },
  thumbnailPlaceholder: {
    backgroundColor: colors.gray100,
  },
  exerciseInfo: {
    flex: 1,
  },
  exerciseName: {
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '700',
    color: colors.black,
  },
  exerciseNameCompact: {
    fontSize: 17,
  },
  exerciseMeta: {
    marginTop: spacing.sm,
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '500',
    color: colors.gray500,
  },
  exerciseMetaCompact: {
    fontSize: 15,
    lineHeight: 20,
  },
  totalCard: {
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.gray200,
    backgroundColor: colors.white,
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  totalCardCompact: {
    padding: spacing.md,
    marginTop: spacing.xs,
  },
  totalLabel: {
    ...typography.caption,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  totalValue: {
    marginTop: spacing.sm,
    fontSize: 22,
    fontWeight: '700',
    color: colors.black,
  },
  totalValueCompact: {
    fontSize: 20,
  },
  startButton: {
    marginTop: spacing.lg,
    backgroundColor: colors.primary,
    borderRadius: radius.pill,
    paddingVertical: spacing.lg,
    alignItems: 'center',
  },
  startButtonCompact: {
    marginTop: spacing.md,
    paddingVertical: spacing.md,
  },
  startButtonText: {
    color: colors.white,
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
});
