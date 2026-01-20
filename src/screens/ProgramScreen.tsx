import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing, typography } from '../theme';

export default function ProgramScreen() {
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.title}>Programs</Text>
        <Text style={styles.subtitle}>Find the right flow for your goals.</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardLabel}>CURRENT PROGRAM</Text>
        <Text style={styles.cardTitle}>Flexibility Flow</Text>
        <Text style={styles.cardMeta}>5 exercises • 15 mins</Text>
        <Text style={styles.cardDescription}>
          A balanced sequence to open hips, hamstrings, and inner thighs.
        </Text>
        <View style={styles.tagRow}>
          <View style={styles.tag}>
            <Text style={styles.tagText}>Beginner friendly</Text>
          </View>
          <View style={styles.tag}>
            <Text style={styles.tagText}>Daily routine</Text>
          </View>
        </View>
      </View>

      <View style={styles.comingSoon}>
        <Text style={styles.comingSoonTitle}>More programs coming soon!</Text>
        <Text style={styles.comingSoonBody}>
          We are crafting new flows to match your schedule and goals. Stay tuned.
        </Text>
      </View>
    </ScrollView>
  );
}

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
    marginTop: spacing.xs,
    ...typography.body,
  },
  card: {
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.gray200,
    backgroundColor: colors.gray100,
  },
  cardLabel: {
    ...typography.caption,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  cardTitle: {
    marginTop: spacing.sm,
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '700',
    color: colors.black,
  },
  cardMeta: {
    marginTop: spacing.xs,
    ...typography.body,
  },
  cardDescription: {
    marginTop: spacing.sm,
    ...typography.body,
    color: colors.gray500,
  },
  tagRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: spacing.md,
  },
  tag: {
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.pill,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.gray200,
    marginRight: spacing.sm,
    marginBottom: spacing.sm,
  },
  tagText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.gray500,
  },
  comingSoon: {
    marginTop: spacing.xl,
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.gray200,
    backgroundColor: colors.white,
  },
  comingSoonTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.black,
  },
  comingSoonBody: {
    marginTop: spacing.sm,
    ...typography.body,
  },
});
