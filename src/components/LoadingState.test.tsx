import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { LoadingState } from './LoadingState';

describe('LoadingState', () => {
  it('shows a labelled spinner by default', () => {
    render(<LoadingState label="Loading pipelines" />);

    expect(screen.getByRole('progressbar', { name: 'Loading pipelines' })).toBeInTheDocument();
  });

  it('renders a busy status region for the table skeleton', () => {
    render(<LoadingState variant="table" label="Loading table" />);

    const region = screen.getByRole('status', { name: 'Loading table' });
    expect(region).toHaveAttribute('aria-busy', 'true');
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
  });

  it('renders a busy status region for the card skeleton', () => {
    render(<LoadingState variant="card" />);

    expect(screen.getByRole('status', { name: 'Loading' })).toHaveAttribute('aria-busy', 'true');
  });
});
