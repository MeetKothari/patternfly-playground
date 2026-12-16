import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { StatCard } from './StatCard';

describe('StatCard', () => {
  it('shows the title and value', () => {
    render(<StatCard title="Pipelines" value={4} />);

    expect(screen.getByText('Pipelines')).toBeInTheDocument();
    expect(screen.getByText('4')).toBeInTheDocument();
  });

  it('shows a positive change with a plus sign', () => {
    render(<StatCard title="Runs" value="1,537" changePct={12} />);

    expect(screen.getByText('+12%')).toBeInTheDocument();
  });

  it('shows a negative change without a plus sign', () => {
    render(<StatCard title="Failures" value={3} changePct={-40} />);

    expect(screen.getByText('-40%')).toBeInTheDocument();
  });

  it('treats zero change as an upward trend', () => {
    render(<StatCard title="Runs" value={10} changePct={0} />);

    expect(screen.getByText('+0%')).toBeInTheDocument();
  });

  it('hides the trend label when no change is given', () => {
    render(<StatCard title="Pipelines" value={4} />);

    expect(screen.queryByText(/%$/)).not.toBeInTheDocument();
  });

  it('renders the footer only when provided', () => {
    const { rerender } = render(<StatCard title="Runs" value={1} />);
    expect(screen.queryByText('vs. last week')).not.toBeInTheDocument();

    rerender(<StatCard title="Runs" value={1} footer="vs. last week" />);
    expect(screen.getByText('vs. last week')).toBeInTheDocument();
  });
});
