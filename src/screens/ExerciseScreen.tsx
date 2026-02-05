import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { Audio } from 'expo-av';
import { useKeepAwake } from 'expo-keep-awake';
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
import { Exercise, getSessionExercises, getSessionTotalSeconds } from '../data/exercises';
import { useTimer } from '../hooks/useTimer';
import { colors, radius, spacing, typography } from '../theme';

const RING_SIZE = 220;
const RING_STROKE = 10;
const RING_RADIUS = RING_SIZE / 2;
const RING_SCALE = 1.1;

export default function ExerciseScreen() {
  useKeepAwake();
  const navigation = useNavigation<any>();
  const { totalWorkouts } = useProgress();
  const sessionExercises = getSessionExercises(totalWorkouts);
  const plannedTotalSeconds = useMemo(
    () => getSessionTotalSeconds(sessionExercises),
    [sessionExercises],
  );
  const { height } = useWindowDimensions();
  const isCompact = height < 760;
  const contentTopPadding = Math.round(height * (isCompact ? 0.03 : 0.04));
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
  const [isInfoModalVisible, setInfoModalVisible] = useState(false);
  const [isSkipModalVisible, setSkipModalVisible] = useState(false);
  const [isExitModalVisible, setExitModalVisible] = useState(false);
  const shouldResumeAfterInfoModalRef = useRef(false);
  const shouldResumeAfterSkipModalRef = useRef(false);
  const shouldResumeAfterExitModalRef = useRef(false);
  const { soundEnabled } = useSettings();
  const soundRef = useRef<Audio.Sound | null>(null);
  const elapsedSecondsRef = useRef(0);
  const currentExercise = sessionExercises[currentExerciseIndex];
  const totalSets = currentExercise.sets;
  const totalExercises = sessionExercises.length;
  const activeDuration = isResting ? currentExercise.restDuration : currentExercise.durationPerSet;
  const setProgress = totalSets > 0 ? currentSet / totalSets : 0;
  const exerciseProgress = totalExercises > 0 ? (currentExerciseIndex + 1) / totalExercises : 0;
  const setProgressWidth = `${Math.min(100, Math.max(0, setProgress * 100))}%`;
  const exerciseProgressWidth = `${Math.min(100, Math.max(0, exerciseProgress * 100))}%`;
  const isFinalSet = currentSet >= totalSets;
  const hasNextExercise = currentExerciseIndex < totalExercises - 1;
  const nextExercise = hasNextExercise ? sessionExercises[currentExerciseIndex + 1] : currentExercise;
  const restExercise = isFinalSet ? nextExercise : currentExercise;
  const displayExercise = isResting ? restExercise : currentExercise;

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
      const isFinalSet = currentSet >= totalSets;
      const isLastExercise = currentExerciseIndex >= totalExercises - 1;
      if (isFinalSet && isLastExercise) {
        const nextCompletedExercises = Math.min(completedExercises + 1, totalExercises);
        navigation.navigate(
          'Completion' as never,
          {
            completedExercises: nextCompletedExercises,
            totalExercises,
            plannedTotalSeconds,
            totalTimeSeconds: elapsedSecondsRef.current,
          } as never,
        );
        return;
      }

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
        plannedTotalSeconds,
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
    plannedTotalSeconds,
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
  const illustration = displayExercise.image;

  const handleShowInfo = useCallback(() => {
    const shouldResume = isRunning && !isPaused;
    shouldResumeAfterInfoModalRef.current = shouldResume;
    if (shouldResume) {
      pause();
    }
    setInfoModalVisible(true);
  }, [isPaused, isRunning, pause]);

  const handleDismissInfo = useCallback(() => {
    setInfoModalVisible(false);
    if (shouldResumeAfterInfoModalRef.current) {
      resume();
    }
    shouldResumeAfterInfoModalRef.current = false;
  }, [resume]);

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
        plannedTotalSeconds,
        totalTimeSeconds: elapsedSecondsRef.current,
      } as never,
    );
  }, [completedExercises, currentExerciseIndex, navigation, plannedTotalSeconds, reset, totalExercises]);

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
        if (isInfoModalVisible) {
          handleDismissInfo();
          return true;
        }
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
      handleDismissInfo,
      handleDismissExitModal,
      handleDismissSkipModal,
      handleExit,
      isInfoModalVisible,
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
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.content,
          isCompact ? styles.contentCompact : null,
          { paddingTop: contentTopPadding },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {renderIllustration(illustration, displayExercise, isCompact, handleShowInfo)}

        <View style={styles.indicators}>
          <View style={[styles.indicatorCard, isCompact ? styles.indicatorCardCompact : null]}>
            <View style={styles.indicatorHeader}>
              <View style={[styles.indicatorIcon, styles.indicatorIconPrimary]}>
                <Ionicons name="layers-outline" size={14} color={colors.primary} />
              </View>
              <Text style={styles.indicatorLabel}>SET</Text>
            </View>
            <Text style={[styles.indicatorCount, isCompact ? styles.indicatorCountCompact : null]}>
              <Text style={styles.indicatorCountCurrent}>{currentSet}</Text>
              <Text style={styles.indicatorCountDivider}> / </Text>
              <Text style={styles.indicatorCountTotal}>{totalSets}</Text>
            </Text>
            <View style={styles.indicatorProgressTrack}>
              <View style={[styles.indicatorProgressFill, { width: setProgressWidth }]} />
            </View>
          </View>
          <View style={[styles.indicatorCard, isCompact ? styles.indicatorCardCompact : null]}>
            <View style={styles.indicatorHeader}>
              <View style={[styles.indicatorIcon, styles.indicatorIconNeutral]}>
                <Ionicons name="fitness-outline" size={14} color={colors.black} />
              </View>
              <Text style={styles.indicatorLabel}>EXERCISE</Text>
            </View>
            <Text style={[styles.indicatorCount, isCompact ? styles.indicatorCountCompact : null]}>
              <Text style={styles.indicatorCountCurrent}>{currentExerciseIndex + 1}</Text>
              <Text style={styles.indicatorCountDivider}> / </Text>
              <Text style={styles.indicatorCountTotal}>{totalExercises}</Text>
            </Text>
            <View style={styles.indicatorProgressTrack}>
              <View
                style={[
                  styles.indicatorProgressFill,
                  styles.indicatorProgressFillMuted,
                  { width: exerciseProgressWidth },
                ]}
              />
            </View>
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
        visible={isInfoModalVisible}
        onRequestClose={handleDismissInfo}
        statusBarTranslucent
      >
        <View style={styles.modalOverlay}>
          <Pressable style={styles.modalBackdrop} onPress={handleDismissInfo} />
          <View style={[styles.modalCard, isCompact ? styles.modalCardCompact : null]}>
            <View style={styles.modalHeader}>
              <View style={styles.modalIcon}>
                <Ionicons name="help-circle-outline" size={22} color={colors.black} />
              </View>
              <View style={styles.modalHeaderText}>
                <Text style={[styles.modalTitle, isCompact ? styles.modalTitleCompact : null]}>
                  {title}
                </Text>
                <Text style={[styles.modalBody, isCompact ? styles.modalBodyCompact : null]}>
                  {subtitle}
                </Text>
              </View>
            </View>
            <View style={styles.modalActions}>
              <Pressable
                style={({ pressed }) => [
                  styles.modalButton,
                  styles.modalButtonPrimary,
                  pressed ? styles.modalButtonPressed : null,
                ]}
                onPress={handleDismissInfo}
              >
                <Text style={[styles.modalButtonText, styles.modalButtonTextPrimary]}>
                  Got it
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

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
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
  },
  headerCompact: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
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
    position: 'relative',
  },
  illustrationCompact: {
    height: 160,
  },
  illustrationImage: {
    width: '100%',
    height: '100%',
  },
  infoButton: {
    position: 'absolute',
    top: spacing.sm,
    right: spacing.sm,
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.12)',
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    shadowColor: colors.black,
    shadowOpacity: 0.15,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 4,
  },
  infoButtonCompact: {
    top: spacing.xs,
    right: spacing.xs,
    width: 34,
    height: 34,
    borderRadius: 17,
  },
  infoButtonPressed: {
    opacity: 0.8,
    transform: [{ scale: 0.96 }],
  },
  infoButtonText: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.black,
  },
  indicators: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  indicatorCard: {
    flex: 1,
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.gray100,
    backgroundColor: colors.white,
    shadowColor: colors.black,
    shadowOpacity: 0.06,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
  indicatorCardCompact: {
    padding: spacing.sm,
  },
  indicatorHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  indicatorIcon: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  indicatorIconPrimary: {
    borderColor: 'rgba(0, 188, 212, 0.35)',
    backgroundColor: 'rgba(0, 188, 212, 0.12)',
  },
  indicatorIconNeutral: {
    borderColor: colors.gray200,
    backgroundColor: colors.white,
  },
  indicatorLabel: {
    ...typography.caption,
    textTransform: 'uppercase',
    letterSpacing: 0.9,
    color: colors.gray500,
  },
  indicatorCount: {
    marginTop: 2,
    fontSize: 16,
    fontWeight: '600',
    color: colors.black,
  },
  indicatorCountCompact: {
    fontSize: 15,
  },
  indicatorCountCurrent: {
    color: colors.black,
    fontWeight: '600',
  },
  indicatorCountDivider: {
    color: colors.gray400,
  },
  indicatorCountTotal: {
    color: colors.gray400,
    fontWeight: '600',
  },
  indicatorProgressTrack: {
    marginTop: spacing.xs,
    height: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.gray100,
    overflow: 'hidden',
  },
  indicatorProgressFill: {
    height: '100%',
    backgroundColor: colors.primary,
  },
  indicatorProgressFillMuted: {
    backgroundColor: colors.black,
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
  onInfoPress: () => void,
) => {
  return (
    <View style={[styles.illustration, isCompact ? styles.illustrationCompact : null]}>
      {image != null ? (
        <Image source={image} style={styles.illustrationImage} resizeMode="cover" />
      ) : (
        <Ionicons name="image-outline" size={32} color={colors.gray400} />
      )}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Show details for ${exercise.name}`}
        style={({ pressed }) => [
          styles.infoButton,
          isCompact ? styles.infoButtonCompact : null,
          pressed ? styles.infoButtonPressed : null,
        ]}
        onPress={onInfoPress}
      >
        <Text style={styles.infoButtonText}>?</Text>
      </Pressable>
    </View>
  );
};
