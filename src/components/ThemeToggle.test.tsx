import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import { DARK_THEME_CLASS, THEME_STORAGE_KEY, ThemeToggle } from './ThemeToggle';

const isDark = () => document.documentElement.classList.contains(DARK_THEME_CLASS);

describe('ThemeToggle', () => {
  afterEach(() => {
    window.localStorage.clear();
    document.documentElement.classList.remove(DARK_THEME_CLASS);
  });

  it('starts light when nothing is saved', () => {
    render(<ThemeToggle />);

    expect(screen.getByRole('switch', { name: 'Dark theme' })).not.toBeChecked();
    expect(isDark()).toBe(false);
  });

  it('restores a saved dark choice', () => {
    window.localStorage.setItem(THEME_STORAGE_KEY, 'dark');
    render(<ThemeToggle />);

    expect(screen.getByRole('switch', { name: 'Dark theme' })).toBeChecked();
    expect(isDark()).toBe(true);
  });

  it('switches theme and remembers it', async () => {
    const user = userEvent.setup();
    render(<ThemeToggle />);

    await user.click(screen.getByRole('switch', { name: 'Dark theme' }));
    expect(isDark()).toBe(true);
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');

    await user.click(screen.getByRole('switch', { name: 'Dark theme' }));
    expect(isDark()).toBe(false);
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('light');
  });
});
