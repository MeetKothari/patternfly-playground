import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { EmptyStateView } from './EmptyStateView';

describe('EmptyStateView', () => {
  it('shows the title as a heading and the message', () => {
    render(<EmptyStateView title="No pipelines yet" message="Create one to get started." />);

    expect(screen.getByRole('heading', { level: 2, name: 'No pipelines yet' })).toBeInTheDocument();
    expect(screen.getByText('Create one to get started.')).toBeInTheDocument();
  });

  it('calls onAction when the action button is clicked', async () => {
    const onAction = vi.fn<() => void>();
    render(<EmptyStateView title="Empty" message="Nothing here." actionLabel="Create" onAction={onAction} />);

    await userEvent.click(screen.getByRole('button', { name: 'Create' }));

    expect(onAction).toHaveBeenCalledTimes(1);
  });

  it('hides the button without both a label and a handler', () => {
    const { rerender } = render(<EmptyStateView title="Empty" message="Nothing here." actionLabel="Create" />);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();

    rerender(<EmptyStateView title="Empty" message="Nothing here." onAction={vi.fn<() => void>()} />);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});
