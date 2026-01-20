import { Alert, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { useState } from 'react';
import { useProgress } from '../context/ProgressContext';
import { colors, radius, spacing, typography } from '../theme';

export default function SettingsScreen() {
  const { resetProgress } = useProgress();
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [vibrationEnabled, setVibrationEnabled] = useState(true);
  const appVersion = getAppVersion();

  const handleReset = () => {
    Alert.alert(
      'Reset progress',
      'This will clear your workout history, streak, and totals. This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Reset', style: 'destructive', onPress: resetProgress },
      ]
    );
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.title}>Settings</Text>
        <Text style={styles.subtitle}>Personalize your experience.</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>PREFERENCES</Text>
        <View style={styles.card}>
          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>Sound effects</Text>
              <Text style={styles.settingHint}>Play chimes during transitions</Text>
            </View>
            <Switch
              value={soundEnabled}
              onValueChange={setSoundEnabled}
              trackColor={{ false: colors.gray200, true: colors.primary }}
              thumbColor={colors.white}
            />
          </View>
          <View style={styles.divider} />
          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>Vibration</Text>
              <Text style={styles.settingHint}>Haptic feedback for timers</Text>
            </View>
            <Switch
              value={vibrationEnabled}
              onValueChange={setVibrationEnabled}
              trackColor={{ false: colors.gray200, true: colors.primary }}
              thumbColor={colors.white}
            />
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>PROGRESS</Text>
        <View style={styles.card}>
          <Pressable onPress={handleReset} style={styles.resetRow}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>Reset progress</Text>
              <Text style={styles.settingHint}>Clear your workout history</Text>
            </View>
            <Text style={styles.resetText}>Reset</Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.footer}>
        <Text style={styles.versionText}>Version {appVersion}</Text>
      </View>
    </ScrollView>
  );
}

const getAppVersion = () => {
  try {
    const appConfig = require('../../app.json');
    return appConfig?.expo?.version ?? '1.0.0';
  } catch (error) {
    return '1.0.0';
  }
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
  },
  content: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
    flexGrow: 1,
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
  },
  section: {
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    ...typography.caption,
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: colors.gray500,
    marginBottom: spacing.sm,
  },
  card: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.gray200,
    backgroundColor: colors.gray100,
    padding: spacing.md,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  settingInfo: {
    flex: 1,
    paddingRight: spacing.md,
  },
  settingLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.black,
  },
  settingHint: {
    marginTop: spacing.xs,
    ...typography.caption,
    color: colors.gray400,
  },
  divider: {
    height: 1,
    backgroundColor: colors.gray200,
    marginVertical: spacing.md,
  },
  resetRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  resetText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#D94841',
  },
  footer: {
    marginTop: 'auto',
    alignItems: 'center',
  },
  versionText: {
    ...typography.caption,
    color: colors.gray400,
  },
});
