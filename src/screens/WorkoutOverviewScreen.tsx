import { StyleSheet, Text, View } from 'react-native';
import { colors, spacing, typography } from '../theme';

export default function WorkoutOverviewScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Workout Overview</Text>
      <Text style={styles.subtitle}>Get ready for your flow.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
    backgroundColor: colors.white,
  },
  title: {
    ...typography.heading,
  },
  subtitle: {
    marginTop: spacing.sm,
    ...typography.body,
  },
});
