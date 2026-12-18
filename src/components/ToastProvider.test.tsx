import type React from 'react';
import { useRef } from 'react';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Button } from '@patternfly/react-core';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ToastProvider, type ToastOptions, useToast } from './ToastProvider';

/** Button that fires one toast per click, numbered so each title is unique. */
const Trigger: React.FC<Partial<ToastOptions>> = (options) => {
  const { addToast } = useToast();
  const count = useRef(0);
  return (
    <Button
      onClick={() => {
        count.current += 1;
        addToast({ title: `Saved item ${count.current}`, ...options });
      }}
    >
      Notify
    </Button>
  );
};

/** Stops jsdom printing an error the test throws on purpose. */
const swallow = (event: ErrorEvent) => event.preventDefault();

describe('ToastProvider', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('shows a toast and closes it from its close button', async () => {
    const user = userEvent.setup();
    render(
      <ToastProvider>
        <Trigger variant="success" description="All changes are stored." />
      </ToastProvider>,
    );

    await user.click(screen.getByRole('button', { name: 'Notify' }));
    expect(screen.getByText('Saved item 1')).toBeInTheDocument();
    expect(screen.getByText('All changes are stored.')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Close notification: Saved item 1' }));
    expect(screen.queryByText('Saved item 1')).not.toBeInTheDocument();
  });

  it('closes a toast on its own after the timeout', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    render(
      <ToastProvider defaultTimeout={1000}>
        <Trigger />
      </ToastProvider>,
    );

    await user.click(screen.getByRole('button', { name: 'Notify' }));
    expect(screen.getByText('Saved item 1')).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(screen.queryByText('Saved item 1')).not.toBeInTheDocument();
  });

  it('keeps only the newest toasts visible and can dismiss the older ones', async () => {
    const user = userEvent.setup();
    render(
      <ToastProvider maxVisible={2} defaultTimeout={false}>
        <Trigger />
      </ToastProvider>,
    );

    const notify = screen.getByRole('button', { name: 'Notify' });
    await user.click(notify);
    await user.click(notify);
    await user.click(notify);

    expect(screen.queryByText('Saved item 1')).not.toBeInTheDocument();
    expect(screen.getByText('Saved item 2')).toBeInTheDocument();
    expect(screen.getByText('Saved item 3')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Dismiss 1 older notification' }));
    expect(screen.queryByRole('button', { name: /older notification/ })).not.toBeInTheDocument();
    expect(screen.getByText('Saved item 3')).toBeInTheDocument();
  });

  it('throws a clear error when used without a provider', () => {
    // React and jsdom both report the thrown error; keep the test output quiet.
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    window.addEventListener('error', swallow);

    expect(() => render(<Trigger />)).toThrow('useToast() must be used inside a <ToastProvider>');

    window.removeEventListener('error', swallow);
    consoleError.mockRestore();
  });
});
