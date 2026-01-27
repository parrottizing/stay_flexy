import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { Audio } from 'expo-av';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  BackHandler,
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { useProgress } from '../context/ProgressContext';
import { useSettings } from '../context/SettingsContext';
import { Exercise, getSessionExercises } from '../data/exercises';
import { useTimer } from '../hooks/useTimer';
import { colors, radius, spacing, typography } from '../theme';

const RING_SIZE = 220;
const RING_STROKE = 10;
const RING_RADIUS = RING_SIZE / 2;
const RING_SCALE = 1.1;

export default function ExerciseScreen() {
  const navigation = useNavigation<any>();
  const { totalWorkouts } = useProgress();
  const sessionExercises = getSessionExercises(totalWorkouts);
  const { height } = useWindowDimensions();
  const isCompact = height < 760;
  const ringSize = (isCompact ? 180 : RING_SIZE) * RING_SCALE;
  const ringStroke = isCompact ? 8 : RING_STROKE;
  const ringRadius = ringSize / 2;
  const ringStyles = useMemo(() => {
    const halfSize = ringSize / 2;
    return {
      base: { width: ringSize, height: ringSize, borderRadius: ringRadius },
      track: { width: ringSize, height: ringSize, borderRadius: ringRadius, borderWidth: ringStroke },
      halfWrap: { width: halfSize, height: ringSize },
      rightWrap: { left: halfSize },
      circle: { width: ringSize, height: ringSize, borderRadius: ringRadius, borderWidth: ringStroke },
      rightCircle: { left: -halfSize },
    };
  }, [ringRadius, ringSize, ringStroke]);

  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
  const [currentSet, setCurrentSet] = useState(1);
  const [isResting, setIsResting] = useState(false);
  const [completedExercises, setCompletedExercises] = useState(0);
  const [isSkipModalVisible, setSkipModalVisible] = useState(false);
  const [isExitModalVisible, setExitModalVisible] = useState(false);
  const shouldResumeAfterSkipModalRef = useRef(false);
  const shouldResumeAfterExitModalRef = useRef(false);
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

  const { timeRemaining, isPaused, isRunning, pause, resume, reset, start } = useTimer(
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
    const shouldResume = isRunning && !isPaused;
    shouldResumeAfterSkipModalRef.current = shouldResume;
    if (shouldResume) {
      pause();
    }
    setSkipModalVisible(true);
  }, [isPaused, isRunning, pause]);

  const handleDismissSkipModal = useCallback(() => {
    setSkipModalVisible(false);
    if (shouldResumeAfterSkipModalRef.current) {
      resume();
    }
    shouldResumeAfterSkipModalRef.current = false;
  }, [resume]);

  const handleConfirmSkipExercise = useCallback(() => {
    setSkipModalVisible(false);
    shouldResumeAfterSkipModalRef.current = false;
    reset();
    if (currentExerciseIndex < totalExercises - 1) {
      setCurrentExerciseIndex((prev) => Math.min(prev + 1, totalExercises - 1));
      setCurrentSet(1);
      setIsResting(false);
      return;
    }

    navigation.navigate(
      'Completion' as never,
      {
        completedExercises,
        totalExercises,
        totalTimeSeconds: elapsedSecondsRef.current,
      } as never,
    );
  }, [completedExercises, currentExerciseIndex, navigation, reset, totalExercises]);

  const handleExit = useCallback(() => {
    const shouldResume = isRunning && !isPaused;
    shouldResumeAfterExitModalRef.current = shouldResume;
    if (shouldResume) {
      pause();
    }
    setExitModalVisible(true);
  }, [isPaused, isRunning, pause]);

  const handleDismissExitModal = useCallback(() => {
    setExitModalVisible(false);
    if (shouldResumeAfterExitModalRef.current) {
      resume();
    }
    shouldResumeAfterExitModalRef.current = false;
  }, [resume]);

  const handleConfirmExitWorkout = useCallback(() => {
    setExitModalVisible(false);
    shouldResumeAfterExitModalRef.current = false;
    navigation.goBack();
  }, [navigation]);

  useFocusEffect(
    useCallback(() => {
      const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
        if (isSkipModalVisible) {
          handleDismissSkipModal();
          return true;
        }
        if (isExitModalVisible) {
          handleDismissExitModal();
          return true;
        }
        handleExit();
        return true;
      });

      return () => subscription.remove();
    }, [
      handleDismissExitModal,
      handleDismissSkipModal,
      handleExit,
      isExitModalVisible,
      isSkipModalVisible,
    ]),
  );

  return (
    <View style={styles.container}>
      <View style={[styles.header, isCompact ? styles.headerCompact : null]}>
        <View style={styles.headerRow}>
          <Pressable
            style={styles.backButton}
            onPress={handleExit}
          >
            <Ionicons name="chevron-back" size={20} color={colors.gray500} />
            <Text style={styles.backLabel}>Back</Text>
          </Pressable>
          <Text style={[styles.title, isCompact ? styles.titleCompact : null]}>{title}</Text>
          <View style={[styles.headerSpacer, isCompact ? styles.headerSpacerCompact : null]} />
        </View>
        <Text style={[styles.subtitle, isCompact ? styles.subtitleCompact : null]}>{subtitle}</Text>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.content,
          isCompact ? styles.contentCompact : null,
        ]}
        showsVerticalScrollIndicator={false}
      >
        {renderIllustration(illustration, currentExercise, isCompact)}

        <View style={styles.indicators}>
          <View style={[styles.indicatorPill, isCompact ? styles.indicatorPillCompact : null]}>
            <Text style={[styles.indicatorText, isCompact ? styles.indicatorTextCompact : null]}>
              {`Set ${currentSet} of ${totalSets}`}
            </Text>
          </View>
          <View style={[styles.indicatorPill, isCompact ? styles.indicatorPillCompact : null]}>
            <Text style={[styles.indicatorText, isCompact ? styles.indicatorTextCompact : null]}>
              {`Exercise ${currentExerciseIndex + 1} of ${totalExercises}`}
            </Text>
          </View>
        </View>

        <View style={[styles.timerRing, ringStyles.base]}>
          <View style={[styles.progressTrack, ringStyles.track]} />
          <View style={[styles.progressContainer, ringStyles.base]}>
            <View style={[styles.halfWrap, ringStyles.halfWrap, styles.rightWrap, ringStyles.rightWrap]}>
              <Animated.View
                style={[
                  styles.progressCircle,
                  styles.rightCircle,
                  ringStyles.circle,
                  ringStyles.rightCircle,
                  { borderColor: ringColor },
                  { transform: [{ rotateZ: rightHalfRotation }] },
                ]}
              />
            </View>
            <View style={[styles.halfWrap, ringStyles.halfWrap, styles.leftWrap]}>
              <Animated.View
                style={[
                  styles.progressCircle,
                  ringStyles.circle,
                  { borderColor: ringColor },
                  { transform: [{ rotateZ: leftHalfRotation }] },
                ]}
              />
            </View>
          </View>
          <View style={styles.timerContent}>
            {isPaused ? <Text style={styles.pausedLabel}>PAUSED</Text> : null}
            <Text style={[styles.timerValue, isCompact ? styles.timerValueCompact : null]}>
              {timeRemaining}
            </Text>
            <Text style={styles.timerLabel}>SECONDS</Text>
          </View>
        </View>

        <Pressable
          style={({ pressed }) => [
            styles.pauseButton,
            isCompact ? styles.pauseButtonCompact : null,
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
            isCompact ? styles.skipButtonCompact : null,
            pressed ? styles.skipButtonPressed : null,
          ]}
          onPress={handleSkipExercise}
        >
          <Text style={styles.skipButtonText}>Skip Exercise</Text>
        </Pressable>
      </ScrollView>

      <Modal
        animationType="fade"
        transparent
        visible={isSkipModalVisible}
        onRequestClose={handleDismissSkipModal}
        statusBarTranslucent
      >
        <View style={styles.modalOverlay}>
          <Pressable style={styles.modalBackdrop} onPress={handleDismissSkipModal} />
          <View style={[styles.modalCard, isCompact ? styles.modalCardCompact : null]}>
            <View style={styles.modalHeader}>
              <View style={styles.modalIcon}>
                <Ionicons name="play-skip-forward" size={22} color={colors.primary} />
              </View>
              <View style={styles.modalHeaderText}>
                <Text style={[styles.modalTitle, isCompact ? styles.modalTitleCompact : null]}>
                  Skip exercise?
                </Text>
                <Text style={[styles.modalBody, isCompact ? styles.modalBodyCompact : null]}>
                  This will skip all remaining sets for this exercise.
                </Text>
              </View>
            </View>
            <View style={styles.modalActions}>
              <Pressable
                style={({ pressed }) => [
                  styles.modalButton,
                  styles.modalButtonGhost,
                  pressed ? styles.modalButtonPressed : null,
                ]}
                onPress={handleDismissSkipModal}
              >
                <Text style={[styles.modalButtonText, styles.modalButtonTextGhost]}>
                  Cancel
                </Text>
              </Pressable>
              <Pressable
                style={({ pressed }) => [
                  styles.modalButton,
                  styles.modalButtonPrimary,
                  pressed ? styles.modalButtonPressed : null,
                ]}
                onPress={handleConfirmSkipExercise}
              >
                <Text style={[styles.modalButtonText, styles.modalButtonTextPrimary]}>
                  Skip
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      <Modal
        animationType="fade"
        transparent
        visible={isExitModalVisible}
        onRequestClose={handleDismissExitModal}
        statusBarTranslucent
      >
        <View style={styles.modalOverlay}>
          <Pressable style={styles.modalBackdrop} onPress={handleDismissExitModal} />
          <View style={[styles.modalCard, isCompact ? styles.modalCardCompact : null]}>
            <View style={styles.modalHeader}>
              <View style={styles.modalIcon}>
                <Ionicons name="log-out-outline" size={22} color={colors.black} />
              </View>
              <View style={styles.modalHeaderText}>
                <Text style={[styles.modalTitle, isCompact ? styles.modalTitleCompact : null]}>
                  Exit workout?
                </Text>
                <Text style={[styles.modalBody, isCompact ? styles.modalBodyCompact : null]}>
                  Your current set will be lost.
                </Text>
              </View>
            </View>
            <View style={styles.modalActions}>
              <Pressable
                style={({ pressed }) => [
                  styles.modalButton,
                  styles.modalButtonGhost,
                  pressed ? styles.modalButtonPressed : null,
                ]}
                onPress={handleDismissExitModal}
              >
                <Text style={[styles.modalButtonText, styles.modalButtonTextGhost]}>
                  Cancel
                </Text>
              </Pressable>
              <Pressable
                style={({ pressed }) => [
                  styles.modalButton,
                  styles.modalButtonPrimary,
                  pressed ? styles.modalButtonPressed : null,
                ]}
                onPress={handleConfirmExitWorkout}
              >
                <Text style={[styles.modalButtonText, styles.modalButtonTextPrimary]}>
                  Exit
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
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
    paddingTop: spacing.xxl,
    paddingBottom: spacing.md,
  },
  headerCompact: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.xl,
    paddingBottom: spacing.sm,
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
  titleCompact: {
    fontSize: 24,
    lineHeight: 30,
  },
  subtitle: {
    marginTop: spacing.xs,
    ...typography.body,
  },
  subtitleCompact: {
    fontSize: 14,
    lineHeight: 20,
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
  headerSpacerCompact: {
    width: 48,
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxl,
    gap: spacing.lg,
  },
  contentCompact: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.xl,
    gap: spacing.md,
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
  illustrationCompact: {
    height: 160,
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
  indicatorPillCompact: {
    paddingVertical: spacing.xs,
  },
  indicatorText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.gray500,
  },
  indicatorTextCompact: {
    fontSize: 12,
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
  timerValueCompact: {
    fontSize: 40,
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
    paddingVertical: spacing.md,
    paddingHorizontal: 48,
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
  },
  pauseButtonCompact: {
    marginTop: 0,
    paddingVertical: 12,
    paddingHorizontal: spacing.xxl,
  },
  pauseButtonPressed: {
    opacity: 0.8,
  },
  pauseButtonText: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.white,
  },
  skipButton: {
    alignSelf: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xxl,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.gray200,
    backgroundColor: colors.white,
  },
  skipButtonCompact: {
    paddingVertical: 12,
    paddingHorizontal: spacing.xl,
  },
  skipButtonPressed: {
    opacity: 0.7,
  },
  skipButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.gray500,
  },
  modalOverlay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  modalBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(11, 15, 18, 0.55)',
  },
  modalCard: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.gray200,
    shadowColor: colors.black,
    shadowOpacity: 0.12,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 12 },
    elevation: 10,
  },
  modalCardCompact: {
    padding: spacing.md,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  modalIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: colors.gray200,
    backgroundColor: colors.gray100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalHeaderText: {
    flex: 1,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.black,
  },
  modalTitleCompact: {
    fontSize: 18,
  },
  modalBody: {
    marginTop: spacing.xs,
    ...typography.body,
  },
  modalBodyCompact: {
    fontSize: 14,
    lineHeight: 20,
  },
  modalActions: {
    marginTop: spacing.lg,
    flexDirection: 'row',
    gap: spacing.sm,
  },
  modalButton: {
    flex: 1,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalButtonGhost: {
    borderColor: colors.gray200,
    backgroundColor: colors.white,
  },
  modalButtonPrimary: {
    borderColor: colors.black,
    backgroundColor: colors.black,
  },
  modalButtonPressed: {
    opacity: 0.85,
  },
  modalButtonText: {
    fontSize: 15,
    fontWeight: '600',
  },
  modalButtonTextGhost: {
    color: colors.gray500,
  },
  modalButtonTextPrimary: {
    color: colors.white,
  },
});

const renderIllustration = (
  image: Exercise['image'],
  exercise: Exercise,
  isCompact: boolean,
) => {
  if (image != null) {
    return (
      <View style={[styles.illustration, isCompact ? styles.illustrationCompact : null]}>
        <Image source={image} style={styles.illustrationImage} resizeMode="cover" />
      </View>
    );
  }

  return (
    <View style={[styles.illustration, isCompact ? styles.illustrationCompact : null]}>
      <Text style={styles.illustrationLabel}>{exercise.name}</Text>
    </View>
  );
};
