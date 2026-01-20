import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { ParamListBase, useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { colors, spacing, typography } from '../theme';

const SPLASH_DURATION_MS = 2500;

export default function SplashScreen() {
  const navigation = useNavigation<StackNavigationProp<ParamListBase>>();

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      navigation.replace('Home');
    }, SPLASH_DURATION_MS);

    return () => clearTimeout(timeoutId);
  }, [navigation]);

  return (
    <View style={styles.container}>
      <View style={styles.logo} />
      <Text style={styles.tagline}>MOVE BETTER. STAY FLEXY.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.white,
    padding: spacing.xl,
  },
  logo: {
    width: 88,
    height: 88,
    backgroundColor: colors.primary,
    transform: [{ rotate: '45deg' }],
    borderRadius: 12,
  },
  tagline: {
    marginTop: spacing.lg,
    textAlign: 'center',
    letterSpacing: 1.4,
    ...typography.caption,
    color: colors.gray500,
  },
});
