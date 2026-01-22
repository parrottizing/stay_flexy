import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { Audio } from 'expo-av';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Animated, BackHandler, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useProgress } from '../context/ProgressContext';
import { useSettings } from '../context/SettingsContext';
import { Exercise, getSessionExercises } from '../data/exercises';
import { useTimer } from '../hooks/useTimer';
import { colors, radius, spacing, typography } from '../theme';

const RING_SIZE = 220;
const RING_STROKE = 10;
const RING_RADIUS = RING_SIZE / 2;

export default function ExerciseScreen() {
  const navigation = useNavigation<any>();
  const { totalWorkouts } = useProgress();
  const sessionExercises = getSessionExercises(totalWorkouts);

  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
  const [currentSet, setCurrentSet] = useState(1);
  const [isResting, setIsResting] = useState(false);
  const [completedExercises, setCompletedExercises] = useState(0);
  const { soundEnabled } = useSettings();
  const soundRef = useRef<Audio.Sound | null>(null);
  const elapsedSecondsRef = useRef(0);
  const currentExercise = sessionExercises[currentExerciseIndex];
  const totalSets = currentExercise.sets;
  const totalExercises = sessionExercises.length;
  const activeDuration = isResting ? currentExercise.restDuration : currentExercise.durationPerSet;

  useEffect(() => {
    let isMounted = true;
    const loadSound = async () => {
      try {
        const { sound } = await Audio.Sound.createAsync(
          require('../../assets/audio/chime.wav'),
        );
        if (!isMounted) {
          await sound.unloadAsync();
          return;
        }
        soundRef.current = sound;
      } catch (error) {
        console.warn('Failed to load audio cue', error);
      }
    };

    loadSound();

    return () => {
      isMounted = false;
      if (soundRef.current) {
        soundRef.current.unloadAsync();
        soundRef.current = null;
      }
    };
  }, []);

  const playCue = useCallback(async () => {
    if (!soundEnabled) {
      return;
    }
    const sound = soundRef.current;
    if (!sound) {
      return;
    }
    try {
      await sound.setPositionAsync(0);
      await sound.playAsync();
    } catch (error) {
      console.warn('Failed to play audio cue', error);
    }
  }, [soundEnabled]);
  const handleComplete = useCallback(() => {
    void playCue();
    if (!isResting) {
      setIsResting(true);
      return;
    }

    if (currentSet < totalSets) {
      setCurrentSet((prev) => Math.min(prev + 1, totalSets));
      setIsResting(false);
      return;
    }

    const nextCompletedExercises = Math.min(completedExercises + 1, totalExercises);

    if (currentExerciseIndex < totalExercises - 1) {
      setCurrentExerciseIndex((prev) => Math.min(prev + 1, totalExercises - 1));
      setCurrentSet(1);
      setIsResting(false);
      setCompletedExercises(nextCompletedExercises);
      return;
    }

    navigation.navigate(
      'Completion' as never,
      {
        completedExercises: nextCompletedExercises,
        totalExercises,
        totalTimeSeconds: elapsedSecondsRef.current,
      } as never,
    );
  }, [
    completedExercises,
    currentExerciseIndex,
    currentSet,
    isResting,
    navigation,
    playCue,
    totalExercises,
    totalSets,
  ]);

  const { timeRemaining, isPaused, pause, resume, reset, start } = useTimer(
    activeDuration,
    handleComplete,
  );
  const progress = useRef(new Animated.Value(0)).current;
  const previousTimeRef = useRef(timeRemaining);

  useEffect(() => {
    start();
  }, [start, isResting, currentExerciseIndex, currentSet]);

  useEffect(() => {
    const previousTime = previousTimeRef.current;
    if (!isPaused && timeRemaining < previousTime) {
      const delta = previousTime - timeRemaining;
      if (delta > 0) {
        elapsedSecondsRef.current += delta;
      }
    }
    previousTimeRef.current = timeRemaining;
  }, [isPaused, timeRemaining]);

  useEffect(() => {
    const remaining = Math.max(0, Math.min(1, timeRemaining / activeDuration));
    const completed = 1 - remaining;
    Animated.timing(progress, {
      toValue: completed,
      duration: 400,
      useNativeDriver: false,
    }).start();
  }, [activeDuration, progress, timeRemaining]);

  const rightHalfRotation = useMemo(
    () =>
      progress.interpolate({
        inputRange: [0, 0.5],
        outputRange: ['0deg', '180deg'],
        extrapolate: 'clamp',
      }),
    [progress],
  );

  const leftHalfRotation = useMemo(
    () =>
      progress.interpolate({
        inputRange: [0.5, 1],
        outputRange: ['0deg', '180deg'],
        extrapolate: 'clamp',
      }),
    [progress],
  );

  const ringColor = isResting ? colors.gray400 : colors.primary;
  const title = isResting ? 'REST' : currentExercise.name;
  const subtitle = isResting
    ? 'Breathe deeply and reset for the next set.'
    : currentExercise.instruction;
  const illustration = isResting ? sessionExercises[currentExerciseIndex].image : currentExercise.image;

  const handleSkipExercise = useCallback(() => {
    Alert.alert(
      'Skip exercise?',
      'This will skip all remaining sets for this exercise.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Skip',
          style: 'destructive',
          onPress: () => {
            reset();
            if (currentExerciseIndex < totalExercises - 1) {
              setCurrentExerciseIndex((prev) => Math.min(prev + 1, totalExercises - 1));
              setCurrentSet(1);
              setIsResting(false);
            } else {
              navigation.navigate(
                'Completion' as never,
                {
                  completedExercises,
                  totalExercises,
                  totalTimeSeconds: elapsedSecondsRef.current,
                } as never,
              );
            }
          },
        },
      ],
    );
  }, [completedExercises, currentExerciseIndex, navigation, reset, totalExercises]);

  const handleExit = useCallback(() => {
    Alert.alert(
      'Exit workout?',
      'Your current set will be lost.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Exit',
          style: 'destructive',
          onPress: () => navigation.goBack(),
        },
      ],
    );
  }, [navigation]);

  useFocusEffect(
    useCallback(() => {
      const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
        handleExit();
        return true;
      });

      return () => subscription.remove();
    }, [handleExit]),
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <Pressable
            style={styles.backButton}
            onPress={handleExit}
          >
            <Ionicons name="chevron-back" size={20} color={colors.gray500} />
            <Text style={styles.backLabel}>Back</Text>
          </Pressable>
          <Text style={styles.title}>{title}</Text>
          <View style={styles.headerSpacer} />
        </View>
        <Text style={styles.subtitle}>{subtitle}</Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {renderIllustration(illustration, currentExercise)}

        <View style={styles.indicators}>
          <View style={styles.indicatorPill}>
            <Text style={styles.indicatorText}>{`Set ${currentSet} of ${totalSets}`}</Text>
          </View>
          <View style={styles.indicatorPill}>
            <Text style={styles.indicatorText}>{`Exercise ${currentExerciseIndex + 1} of ${totalExercises}`}</Text>
          </View>
        </View>

        <View style={styles.timerRing}>
          <View style={styles.progressTrack} />
          <View style={styles.progressContainer}>
            <View style={[styles.halfWrap, styles.rightWrap]}>
              <Animated.View
                style={[
                  styles.progressCircle,
                  styles.rightCircle,
                  { borderColor: ringColor },
                  { transform: [{ rotateZ: rightHalfRotation }] },
                ]}
              />
            </View>
            <View style={[styles.halfWrap, styles.leftWrap]}>
              <Animated.View
                style={[
                  styles.progressCircle,
                  { borderColor: ringColor },
                  { transform: [{ rotateZ: leftHalfRotation }] },
                ]}
              />
            </View>
          </View>
          <View style={styles.timerContent}>
            {isPaused ? <Text style={styles.pausedLabel}>PAUSED</Text> : null}
            <Text style={styles.timerValue}>{timeRemaining}</Text>
            <Text style={styles.timerLabel}>SECONDS</Text>
          </View>
        </View>

        <Pressable
          style={({ pressed }) => [
            styles.pauseButton,
            pressed ? styles.pauseButtonPressed : null,
          ]}
          onPress={() => {
            if (isPaused) {
              resume();
            } else {
              pause();
            }
          }}
        >
          <Text style={styles.pauseButtonText}>{isPaused ? 'Resume' : 'Pause'}</Text>
        </Pressable>

        <Pressable
          style={({ pressed }) => [
            styles.skipButton,
            pressed ? styles.skipButtonPressed : null,
          ]}
          onPress={handleSkipExercise}
        >
          <Text style={styles.skipButtonText}>Skip Exercise</Text>
        </Pressable>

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
    overflow: 'hidden',
  },
  illustrationImage: {
    width: '100%',
    height: '100%',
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
    width: RING_SIZE,
    height: RING_SIZE,
    borderRadius: RING_RADIUS,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.white,
  },
  progressTrack: {
    position: 'absolute',
    width: RING_SIZE,
    height: RING_SIZE,
    borderRadius: RING_RADIUS,
    borderWidth: RING_STROKE,
    borderColor: colors.gray200,
  },
  progressContainer: {
    position: 'absolute',
    width: RING_SIZE,
    height: RING_SIZE,
    borderRadius: RING_RADIUS,
  },
  halfWrap: {
    position: 'absolute',
    width: RING_SIZE / 2,
    height: RING_SIZE,
    overflow: 'hidden',
    top: 0,
  },
  rightWrap: {
    left: RING_SIZE / 2,
  },
  leftWrap: {
    left: 0,
  },
  progressCircle: {
    position: 'absolute',
    width: RING_SIZE,
    height: RING_SIZE,
    borderRadius: RING_RADIUS,
    borderWidth: RING_STROKE,
    borderColor: colors.primary,
    top: 0,
    left: 0,
  },
  rightCircle: {
    left: -RING_SIZE / 2,
  },
  timerContent: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  pausedLabel: {
    ...typography.caption,
    textTransform: 'uppercase',
    letterSpacing: 1.4,
    color: colors.primary,
    marginBottom: spacing.xs,
  },
  timerValue: {
    fontSize: 48,
    fontWeight: '700',
    color: colors.black,
  },
  timerLabel: {
    marginTop: spacing.xs,
    ...typography.caption,
    textTransform: 'uppercase',
    letterSpacing: 1.2,
    color: colors.gray500,
  },
  pauseButton: {
    marginTop: spacing.md,
    alignSelf: 'center',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.xxl,
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
  },
  pauseButtonPressed: {
    opacity: 0.8,
  },
  pauseButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.white,
  },
  skipButton: {
    alignSelf: 'center',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.xl,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.gray200,
    backgroundColor: colors.white,
  },
  skipButtonPressed: {
    opacity: 0.7,
  },
  skipButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.gray500,
  },
});

const renderIllustration = (image: Exercise['image'], exercise: Exercise) => {
  if (image != null) {
    return (
      <View style={styles.illustration}>
        <Image source={image} style={styles.illustrationImage} resizeMode="cover" />
      </View>
    );
  }

  return (
    <View style={styles.illustration}>
      <Text style={styles.illustrationLabel}>{exercise.name}</Text>
    </View>
  );
};
