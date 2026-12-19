
import React, { createContext, useContext, useState } from 'react';

const ThemeContext = createContext();

const darkColors = {
  background: '#0C1322',
  surface: '#151B2B',
  surfaceSecondary: '#232A3A',
  text: '#DCE2F8',
  muted: '#BBC9CE',
  border: '#3C494D',
  primary: '#00D8FF',
};

const lightColors = {
  background: '#F4F7FB',
  surface: '#FFFFFF',
  surfaceSecondary: '#E2E8F0',
  text: '#0F172A',
  muted: '#64748B',
  border: '#CBD5E1',
  primary: '#0284C7',
};

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState('dark');

  const isDark = theme === 'dark';

  const colors = isDark ? darkColors : lightColors;

  const toggleTheme = () => {
    setTheme(current =>
      current === 'dark' ? 'light' : 'dark'
    );
  };

  return (
    <ThemeContext.Provider
      value={{
        theme,
        isDark,
        colors,
        toggleTheme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error('useTheme must be used inside ThemeProvider');
  }

  return context;
}
