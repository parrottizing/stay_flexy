import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useProgress } from '../context/ProgressContext';
import { Exercise, getSessionExercises, getSessionNumber } from '../data/exercises';
import { colors, radius, spacing, typography } from '../theme';

export default function WorkoutOverviewScreen() {
  const navigation = useNavigation();
  const { totalWorkouts } = useProgress();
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
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      >
        {sessionExercises.map((exercise) => (
          <View key={exercise.id} style={styles.exerciseCard}>
            {renderThumbnail(exercise)}
            <View style={styles.exerciseInfo}>
              <Text style={styles.exerciseName}>{exercise.name}</Text>
              <Text style={styles.exerciseMeta}>
                {exercise.durationPerSet}s x {exercise.sets} sets
              </Text>
            </View>
          </View>
        ))}

        <View style={styles.totalCard}>
          <Text style={styles.totalLabel}>TOTAL DURATION</Text>
          <Text style={styles.totalValue}>{totalMinutes} mins</Text>
        </View>

        <Pressable
          style={styles.startButton}
          onPress={() => navigation.navigate('Exercise' as never)}
        >
          <Text style={styles.startButtonText}>Start Workout</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const renderThumbnail = (exercise: Exercise) => {
  if (exercise.image != null) {
    return (
      <View style={styles.thumbnail}>
        <Image source={exercise.image} style={styles.thumbnailImage} resizeMode="cover" />
      </View>
    );
  }

  return (
    <View style={[styles.thumbnail, styles.thumbnailPlaceholder]}>
      <Ionicons name="body-outline" size={22} color={colors.primary} />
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
  exerciseCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.gray200,
    backgroundColor: colors.gray100,
    marginBottom: spacing.md,
  },
  thumbnail: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
    borderWidth: 1,
    borderColor: colors.gray200,
    overflow: 'hidden',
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
    fontSize: 16,
    fontWeight: '700',
    color: colors.black,
  },
  exerciseMeta: {
    marginTop: spacing.xs,
    ...typography.body,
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
