import { useCallback, useEffect, useRef, useState } from "react";

type UseTimerResult = {
  timeRemaining: number;
  isRunning: boolean;
  isPaused: boolean;
  start: () => void;
  pause: () => void;
  resume: () => void;
  reset: () => void;
};

export const useTimer = (durationSeconds: number, onComplete?: () => void): UseTimerResult => {
  const [timeRemaining, setTimeRemaining] = useState(durationSeconds);
  const [isRunning, setIsRunning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const onCompleteRef = useRef(onComplete);
  const durationRef = useRef(durationSeconds);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    durationRef.current = durationSeconds;
    if (!isRunning) {
      setTimeRemaining(durationSeconds);
    }
  }, [durationSeconds, isRunning]);

  const clearTimer = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (!isRunning || isPaused) {
      clearTimer();
      return undefined;
    }

    intervalRef.current = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          clearTimer();
          setIsRunning(false);
          setIsPaused(false);
          if (onCompleteRef.current) {
            onCompleteRef.current();
          }
          return 0;
        }

        return prev - 1;
      });
    }, 1000);

    return clearTimer;
  }, [clearTimer, isPaused, isRunning]);

  useEffect(() => {
    return () => {
      clearTimer();
    };
  }, [clearTimer]);

  const start = useCallback(() => {
    clearTimer();
    setTimeRemaining(durationRef.current);
    setIsRunning(true);
    setIsPaused(false);
  }, [clearTimer]);

  const pause = useCallback(() => {
    if (!isRunning) {
      return;
    }
    setIsPaused(true);
  }, [isRunning]);

  const resume = useCallback(() => {
    if (!isRunning) {
      return;
    }
    setIsPaused(false);
  }, [isRunning]);

  const reset = useCallback(() => {
    clearTimer();
    setTimeRemaining(durationRef.current);
    setIsRunning(false);
    setIsPaused(false);
  }, [clearTimer]);

  return {
    timeRemaining,
    isRunning,
    isPaused,
    start,
    pause,
    resume,
    reset,
  };
};
