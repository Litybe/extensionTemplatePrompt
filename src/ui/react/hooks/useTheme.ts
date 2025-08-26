import { useState, useEffect } from 'react';

export type Theme = 'dark' | 'light' | 'auto';

export interface ThemeHook {
  theme: Theme;
  toggleTheme: () => void;
  setTheme: (theme: Theme) => void;
}

export const useTheme = (initialTheme: Theme = 'dark'): ThemeHook => {
  const [theme, setThemeState] = useState<Theme>(initialTheme);

  useEffect(() => {
    // Apply theme to document
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setThemeState(prevTheme => prevTheme === 'dark' ? 'light' : 'dark');
  };

  const setTheme = (newTheme: Theme) => {
    setThemeState(newTheme);
  };

  return {
    theme,
    toggleTheme,
    setTheme
  };
};
