import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Appearance, useColorScheme } from 'react-native';

import { darkPalette, lightPalette, type Palette } from '@/constants/tokens';

/** `light` is the app's original look, shown as "Current" in settings. */
export type ThemeMode = 'light' | 'dark' | 'system';
export type ColorScheme = 'light' | 'dark';

const STORAGE_KEY = 'theme-mode';

type ThemeValue = {
  mode: ThemeMode;
  scheme: ColorScheme;
  palette: Palette;
  setMode: (mode: ThemeMode) => void;
};

const ThemeContext = createContext<ThemeValue | null>(null);

const isMode = (value: unknown): value is ThemeMode => value === 'light' || value === 'dark' || value === 'system';

export function ThemeProvider({ children }: { children: ReactNode }) {
  const system = useColorScheme();
  // Until the shopper picks Dark or System Theme on the Profile screen, the app keeps its light look.
  const [mode, setModeState] = useState<ThemeMode>('light');
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((saved) => {
        if (isMode(saved)) setModeState(saved);
      })
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, []);

  const scheme: ColorScheme = mode === 'system' ? (system === 'dark' ? 'dark' : 'light') : mode;

  // Native dialogs, the keyboard and the status bar follow the choice too.
  useEffect(() => {
    try {
      Appearance.setColorScheme(mode === 'system' ? 'unspecified' : mode);
    } catch {
      // Not supported on every platform (web); the palette below still switches.
    }
  }, [mode]);

  const setMode = useCallback((next: ThemeMode) => {
    setModeState(next);
    AsyncStorage.setItem(STORAGE_KEY, next).catch(() => {});
  }, []);

  const value = useMemo<ThemeValue>(
    () => ({ mode, scheme, palette: scheme === 'dark' ? darkPalette : lightPalette, setMode }),
    [mode, scheme, setMode]
  );

  // Hold the first paint until the saved choice is read, so a dark-mode user never sees a light flash.
  if (!loaded) return null;

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeValue {
  const value = useContext(ThemeContext);
  if (!value) throw new Error('useTheme must be used inside ThemeProvider');
  return value;
}

/**
 * Styles that depend on the theme. Write the factory once at module level, as you would a
 * `StyleSheet.create` call, and call the returned hook inside the component:
 *   const useStyles = makeStyles((palette) => StyleSheet.create({ card: { backgroundColor: palette.surface } }));
 */
export function makeStyles<T>(factory: (palette: Palette) => T): () => T {
  return function useStyles() {
    const { palette } = useTheme();
    return useMemo(() => factory(palette), [palette]);
  };
}
