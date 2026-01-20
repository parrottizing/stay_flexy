import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing, typography } from '../theme';

export default function ExerciseScreen() {
  const navigation = useNavigation();

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <Pressable
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="chevron-back" size={20} color={colors.gray500} />
            <Text style={styles.backLabel}>Back</Text>
          </Pressable>
          <Text style={styles.title}>Pigeon Stretch</Text>
          <View style={styles.headerSpacer} />
        </View>
        <Text style={styles.subtitle}>Sink into the hips and keep the spine long.</Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.illustration}>
          <Text style={styles.illustrationLabel}>Illustration</Text>
        </View>

        <View style={styles.indicators}>
          <View style={styles.indicatorPill}>
            <Text style={styles.indicatorText}>Set 2 of 3</Text>
          </View>
          <View style={styles.indicatorPill}>
            <Text style={styles.indicatorText}>Exercise 3 of 5</Text>
          </View>
        </View>

        <View style={styles.timerRing}>
          <Text style={styles.timerValue}>30</Text>
        </View>
      </ScrollView>
    </View>
  );
}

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
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    ...typography.heading,
    flex: 1,
    textAlign: 'center',
  },
  subtitle: {
    marginTop: spacing.xs,
    ...typography.body,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.gray200,
    backgroundColor: colors.gray100,
  },
  backLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.gray500,
  },
  headerSpacer: {
    width: 64,
  },
  content: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxl,
    gap: spacing.lg,
  },
  illustration: {
    height: 200,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.gray200,
    backgroundColor: colors.gray100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  illustrationLabel: {
    ...typography.caption,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  indicators: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  indicatorPill: {
    flex: 1,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.gray200,
    backgroundColor: colors.white,
    alignItems: 'center',
  },
  indicatorText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.gray500,
  },
  timerRing: {
    width: 220,
    height: 220,
    borderRadius: 110,
    borderWidth: 8,
    borderColor: colors.primary,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.white,
  },
  timerValue: {
    fontSize: 48,
    fontWeight: '700',
    color: colors.black,
  },
});
