import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { StatusLabel } from './StatusLabel';

/** The outer Label element that wraps the given text. */
const labelFor = (text: string) => screen.getByText(text).closest('.pf-v6-c-label');

describe('StatusLabel', () => {
  it.each([
    ['Active', 'pf-m-success'],
    ['Paused', 'pf-m-warning'],
    ['FAILED', 'pf-m-danger'],
    ['In progress', 'pf-m-info'],
  ])('maps "%s" to %s', (status, modifier) => {
    render(<StatusLabel status={status} />);

    expect(labelFor(status)).toHaveClass(modifier);
  });

  it('falls back to a grey label for unknown statuses', () => {
    render(<StatusLabel status="Archived" />);

    const label = labelFor('Archived');
    for (const modifier of ['pf-m-success', 'pf-m-warning', 'pf-m-danger', 'pf-m-info']) {
      expect(label).not.toHaveClass(modifier);
    }
  });

  it('lets a custom map override and extend the defaults', () => {
    render(
      <>
        <StatusLabel status="Archived" statusMap={{ archived: 'info' }} />
        <StatusLabel status="Paused" statusMap={{ paused: 'danger' }} />
      </>,
    );

    expect(labelFor('Archived')).toHaveClass('pf-m-info');
    expect(labelFor('Paused')).toHaveClass('pf-m-danger');
  });

  it('supports the compact size', () => {
    render(<StatusLabel status="Active" isCompact />);

    expect(labelFor('Active')).toHaveClass('pf-m-compact');
  });
});
