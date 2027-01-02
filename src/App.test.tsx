import { render, screen, waitFor } from '@testing-library/react';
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

  it('shows every built-in status word on the Status labels page', () => {
    window.history.replaceState(null, '', '#/status');
    render(<App />);

    expect(screen.getByRole('heading', { level: 1, name: 'Status labels' })).toBeInTheDocument();
    for (const heading of ['Success', 'Warning', 'Danger', 'Info', 'Unknown and custom']) {
      expect(screen.getByRole('heading', { level: 2, name: heading })).toBeInTheDocument();
    }
    expect(screen.getByText('In progress')).toBeInTheDocument();
    expect(screen.getByText('Draft')).toBeInTheDocument();
  });

  it('opens and cancels the danger dialog on the Confirm dialog page', async () => {
    window.history.replaceState(null, '', '#/confirm');
    render(<App />);

    await userEvent.click(screen.getByRole('button', { name: 'Delete pipeline' }));
    const dialog = screen.getByRole('dialog', { name: /Delete nightly-sync\?/ });
    expect(dialog).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });
});
