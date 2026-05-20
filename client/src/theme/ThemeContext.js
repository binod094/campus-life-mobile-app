import React, { createContext, useContext, useEffect } from 'react';
import { useColorScheme } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { setDarkMode } from '../store/uiSlice';
import { lightTheme, darkTheme } from './index';

const ThemeContext = createContext(lightTheme);

export function ThemeProvider({ children }) {
  const dispatch = useDispatch();
  const isDarkMode = useSelector((state) => state.ui.isDarkMode);
  const systemScheme = useColorScheme();

  // Sync system preference on first mount
  useEffect(() => {
    dispatch(setDarkMode(systemScheme === 'dark'));
  }, []); // intentionally runs once

  const theme = isDarkMode ? darkTheme : lightTheme;

  return <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  return useContext(ThemeContext);
}
