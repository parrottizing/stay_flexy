import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { colors, radius, spacing, typography } from '../theme';

export default function HomeScreen() {
  const navigation = useNavigation();
  const greeting = getGreeting();

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{greeting}</Text>
        <Text style={styles.subtitle}>Ready for your daily flow?</Text>
      </View>

      <View style={styles.sessionCard}>
        <Text style={styles.sessionLabel}>TODAY'S SESSION</Text>
        <Text style={styles.sessionTitle}>Flexibility Flow</Text>
        <Text style={styles.sessionMeta}>5 exercises • 15 mins</Text>
        <Text style={styles.sessionDescription}>
          Loosen hips, hamstrings, and inner thighs with a guided sequence.
        </Text>

        <Pressable
          style={styles.startButton}
          onPress={() => navigation.navigate('WorkoutOverview' as never)}
        >
          <Text style={styles.startButtonText}>Start Session</Text>
        </Pressable>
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
  sessionDescription: {
    marginTop: spacing.sm,
    ...typography.body,
    color: colors.gray500,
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
