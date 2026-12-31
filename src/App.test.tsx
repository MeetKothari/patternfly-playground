import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import { App } from './App';

describe('App', () => {
  afterEach(() => window.history.replaceState(null, '', window.location.pathname));

  it('renders the dashboard page by default', () => {
    render(<App />);

    expect(screen.getByRole('heading', { level: 1, name: 'Dashboard' })).toBeInTheDocument();
    expect(screen.getByText('Runs this week')).toBeInTheDocument();
  });

  it('opens the page named in the hash', () => {
    window.history.replaceState(null, '', '#/error');
    render(<App />);

    expect(screen.getByRole('heading', { level: 1, name: 'Error state' })).toBeInTheDocument();
  });

  it('writes the page to the hash when a nav link is clicked', async () => {
    render(<App />);

    const link = screen.getByRole('link', { name: 'Toasts' });
    expect(link).toHaveAttribute('href', '#/toasts');
    await userEvent.click(link);
    expect(window.location.hash).toBe('#/toasts');
    expect(screen.getByRole('heading', { level: 1, name: 'Toasts' })).toBeInTheDocument();
  });
});
