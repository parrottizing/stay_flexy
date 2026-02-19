import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

type SettingsContextValue = {
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  setSoundEnabled: (value: boolean) => void;
  setVibrationEnabled: (value: boolean) => void;
};

const SETTINGS_STORAGE_KEY = 'stay-flexy-settings-v1';

type StoredSettings = {
  soundEnabled: boolean;
  vibrationEnabled: boolean;
};

const SettingsContext = createContext<SettingsContextValue | undefined>(undefined);

const parseStoredSettings = (value: string | null): StoredSettings | null => {
  if (!value) {
    return null;
  }

  try {
    const parsed = JSON.parse(value) as Partial<StoredSettings>;
    return {
      soundEnabled: typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : true,
      vibrationEnabled: typeof parsed.vibrationEnabled === 'boolean' ? parsed.vibrationEnabled : true,
    };
  } catch (error) {
    console.warn('Failed to parse settings data', error);
    return null;
  }
};

export const SettingsProvider: React.FC<React.PropsWithChildren> = ({ children }) => {
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [vibrationEnabled, setVibrationEnabled] = useState(true);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    let isActive = true;
    const loadSettings = async () => {
      try {
        const stored = await AsyncStorage.getItem(SETTINGS_STORAGE_KEY);
        if (!isActive) {
          return;
        }
        const parsed = parseStoredSettings(stored);
        if (parsed) {
          setSoundEnabled(parsed.soundEnabled);
          setVibrationEnabled(parsed.vibrationEnabled);
        }
      } catch (error) {
        console.warn('Failed to load settings data', error);
      } finally {
        if (isActive) {
          setIsHydrated(true);
        }
      }
    };

    loadSettings();

    return () => {
      isActive = false;
    };
  }, []);

  useEffect(() => {
    if (!isHydrated) {
      return;
    }
    const payload: StoredSettings = { soundEnabled, vibrationEnabled };
    AsyncStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(payload)).catch((error) => {
      console.warn('Failed to save settings data', error);
    });
  }, [soundEnabled, vibrationEnabled, isHydrated]);

  const value = useMemo(
    () => ({
      soundEnabled,
      vibrationEnabled,
      setSoundEnabled,
      setVibrationEnabled,
    }),
    [soundEnabled, vibrationEnabled],
  );

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
};

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
};
