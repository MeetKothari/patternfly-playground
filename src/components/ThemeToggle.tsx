import type React from 'react';
import { useEffect, useState } from 'react';
import { Switch } from '@patternfly/react-core';

/** Class PatternFly 6 reads on `<html>` to switch every token to its dark value. */
export const DARK_THEME_CLASS = 'pf-v6-theme-dark';

/** localStorage key that remembers the user's choice between visits. */
export const THEME_STORAGE_KEY = 'pf-playground-theme';

export type Theme = 'light' | 'dark';

/** Saved choice if there is one, otherwise the operating system's color-scheme preference. */
export const getInitialTheme = (): Theme => {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') {
      return saved;
    }
  } catch {
    // Storage can be blocked (private mode, strict settings); fall through to the OS preference.
  }
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
};

/**
 * Current theme plus a setter. Applying it adds or removes PatternFly's dark theme class
 * on `<html>` and saves the choice to localStorage.
 */
export const useTheme = (): [Theme, (theme: Theme) => void] => {
  const [theme, setTheme] = useState<Theme>(getInitialTheme);

  useEffect(() => {
    document.documentElement.classList.toggle(DARK_THEME_CLASS, theme === 'dark');
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Not being able to remember the choice is fine; the theme still applies for this visit.
    }
  }, [theme]);

  return [theme, setTheme];
};

interface ThemeToggleProps {
  /** Visible label next to the switch. Defaults to "Dark theme". */
  label?: string;
}

/**
 * Light/dark switch for the masthead. Uses PatternFly's own dark theme class, so every
 * component and design token follows without any custom colors.
 */
export const ThemeToggle: React.FC<ThemeToggleProps> = ({ label = 'Dark theme' }) => {
  const [theme, setTheme] = useTheme();

  return (
    <Switch
      id="theme-toggle"
      label={label}
      isChecked={theme === 'dark'}
      onChange={(_event, checked) => setTheme(checked ? 'dark' : 'light')}
    />
  );
};
