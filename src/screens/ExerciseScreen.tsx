import { StyleSheet, Text, View } from 'react-native';
import { colors, spacing, typography } from '../theme';

export default function ExerciseScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Exercise</Text>
      <Text style={styles.subtitle}>Focus on form and breathe.</Text>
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
