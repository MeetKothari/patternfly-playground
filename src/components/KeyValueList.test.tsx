import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { KeyValueList } from './KeyValueList';

describe('KeyValueList', () => {
  it('renders each label with its value as a description list', () => {
    const { container } = render(
      <KeyValueList
        ariaLabel="Pipeline details"
        items={[
          { label: 'Owner', value: 'data-team' },
          { label: 'Runs', value: 412 },
        ]}
      />,
    );

    expect(container.querySelector('dl')).toHaveAttribute('aria-label', 'Pipeline details');
    expect([...container.querySelectorAll('dt')].map((dt) => dt.textContent)).toEqual(['Owner', 'Runs']);
    expect([...container.querySelectorAll('dd')].map((dd) => dd.textContent)).toEqual(['data-team', '412']);
  });

  it('shows the empty text for missing values', () => {
    render(
      <KeyValueList
        items={[
          { label: 'Schedule', value: undefined },
          { label: 'Notes', value: '' },
          { label: 'Runs', value: 0 },
        ]}
        emptyText="None"
      />,
    );

    expect(screen.getAllByText('None')).toHaveLength(2);
    expect(screen.getByText('0')).toBeInTheDocument();
  });
});
