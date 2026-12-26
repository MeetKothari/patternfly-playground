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

  it('draws a sparkline with an accessible label', () => {
    render(<StatCard title="Runs" value={10} sparkline={[1, 4, 2, 8]} />);

    const chart = screen.getByRole('img', { name: 'Runs trend' });
    expect(chart.querySelector('polyline')?.getAttribute('points')?.split(' ')).toHaveLength(4);
  });

  it('uses a custom sparkline label when given', () => {
    render(<StatCard title="Runs" value={10} sparkline={[3, 3]} sparklineLabel="Runs over the last 7 days" />);

    expect(screen.getByRole('img', { name: 'Runs over the last 7 days' })).toBeInTheDocument();
  });

  it('skips the sparkline with fewer than two points', () => {
    render(<StatCard title="Runs" value={10} sparkline={[5]} />);

    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });
});
