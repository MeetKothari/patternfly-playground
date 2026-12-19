import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ErrorState } from './ErrorState';

describe('ErrorState', () => {
  it('shows a default heading and message', () => {
    render(<ErrorState />);

    expect(screen.getByRole('heading', { level: 2, name: 'Something went wrong' })).toBeInTheDocument();
    expect(screen.getByText(/could not be loaded/)).toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('calls onRetry when the retry button is clicked', async () => {
    const onRetry = vi.fn<() => void>();
    render(<ErrorState title="Pipelines failed to load" onRetry={onRetry} retryLabel="Reload" />);

    await userEvent.click(screen.getByRole('button', { name: 'Reload' }));

    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('disables the button while retrying', () => {
    render(<ErrorState onRetry={vi.fn<() => void>()} isRetrying />);

    expect(screen.getByRole('button', { name: /Try again/ })).toBeDisabled();
  });
});
