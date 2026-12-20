import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { FilterToolbar, type FilterSelections } from './FilterToolbar';

const CATEGORIES = [
  { id: 'status', label: 'Status', options: ['Active', 'Paused', 'Failed'] },
  { id: 'owner', label: 'Owner', options: ['data-team', 'platform-team'] },
];

/** Holds the state a real parent would, and prints it so tests can read it back. */
const Harness = ({ initial }: { initial?: FilterSelections }) => {
  const [search, setSearch] = useState('');
  const [selections, setSelections] = useState<FilterSelections>(initial ?? {});
  return (
    <>
      <FilterToolbar
        searchValue={search}
        onSearchChange={setSearch}
        categories={CATEGORIES}
        selections={selections}
        onSelectionsChange={setSelections}
      />
      <output data-testid="state">{JSON.stringify({ search, selections })}</output>
    </>
  );
};

const state = () => JSON.parse(screen.getByTestId('state').textContent ?? '{}');

describe('FilterToolbar', () => {
  it('reports search text', async () => {
    render(<Harness />);

    await userEvent.type(screen.getByRole('textbox', { name: 'Search' }), 'sync');

    expect(state().search).toBe('sync');
  });

  it('checks an option from a category select and shows it as a chip', async () => {
    render(<Harness />);

    await userEvent.click(screen.getByRole('button', { name: 'Filter by status' }));
    await userEvent.click(screen.getByRole('checkbox', { name: 'Failed' }));

    expect(state().selections).toEqual({ status: ['Failed'] });
    // The chip is the only "Failed" with a close button.
    expect(screen.getByRole('button', { name: /close Failed/i })).toBeInTheDocument();
  });

  it('removes one chip, then clears everything with "Clear all filters"', async () => {
    render(<Harness initial={{ status: ['Active', 'Paused'], owner: ['data-team'] }} />);

    await userEvent.click(screen.getByRole('button', { name: /close Active/i }));
    expect(state().selections).toEqual({ status: ['Paused'], owner: ['data-team'] });

    await userEvent.click(screen.getByRole('button', { name: 'Clear all filters' }));
    expect(state()).toEqual({ search: '', selections: {} });
  });
});
