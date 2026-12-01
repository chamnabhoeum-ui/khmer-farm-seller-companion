import { createContext, useContext, useEffect, useState } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { lightColors, darkColors } from '../constants/theme';

const ThemeContext = createContext(null);
const KEY = 'darkMode';

export function ThemeProvider({ children }) {
  const system = useColorScheme();
  const [dark, setDarkState] = useState(system === 'dark');

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((v) => {
        if (v === 'true' || v === 'false') setDarkState(v === 'true');
      })
      .catch(() => {});
  }, []);

  function setDark(next) {
    setDarkState(next);
    AsyncStorage.setItem(KEY, String(next)).catch(() => {});
  }

  return (
    <ThemeContext.Provider value={{ dark, setDark, colors: dark ? darkColors : lightColors }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}