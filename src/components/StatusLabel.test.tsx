import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { resolveLabelStatus, StatusLabel } from './StatusLabel';

describe('resolveLabelStatus', () => {
  it.each([
    ['Active', 'success'],
    ['Paused', 'warning'],
    ['FAILED', 'danger'],
    ['  In progress ', 'info'],
  ] as const)('maps "%s" to %s', (status, expected) => {
    expect(resolveLabelStatus(status)).toBe(expected);
  });

  it('returns undefined for unknown statuses', () => {
    expect(resolveLabelStatus('Archived')).toBeUndefined();
  });

  it('checks the custom map before the defaults', () => {
    expect(resolveLabelStatus('Archived', { archived: 'info' })).toBe('info');
    expect(resolveLabelStatus('Paused', { paused: 'danger' })).toBe('danger');
    expect(resolveLabelStatus('Active', { paused: 'danger' })).toBe('success');
  });
});

describe('StatusLabel', () => {
  it('shows the status text as written', () => {
    render(<StatusLabel status="In progress" />);

    expect(screen.getByText('In progress')).toBeInTheDocument();
  });

  it('shows unknown statuses too', () => {
    render(<StatusLabel status="Archived" isCompact />);

    expect(screen.getByText('Archived')).toBeInTheDocument();
  });
});
