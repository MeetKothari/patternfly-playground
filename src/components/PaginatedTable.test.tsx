import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { PaginatedTable } from './PaginatedTable';

interface Row {
  id: string;
  name: string;
}

const ROWS: Row[] = Array.from({ length: 23 }, (_, i) => ({ id: String(i + 1), name: `job-${i + 1}` }));

const bodyRows = () =>
  within(screen.getByRole('grid', { name: 'Jobs' }))
    .getAllByRole('row')
    .slice(1);

describe('PaginatedTable', () => {
  it('shows 10 rows per page by default', () => {
    render(
      <PaginatedTable ariaLabel="Jobs" columns={[{ key: 'name', label: 'Name' }]} rows={ROWS} rowKey={(r) => r.id} />,
    );

    expect(bodyRows()).toHaveLength(10);
    expect(screen.getByRole('navigation', { name: 'Jobs pagination (bottom)' })).toBeInTheDocument();
  });

  it('honours a custom perPage and reaches the last partial page', async () => {
    render(
      <PaginatedTable
        ariaLabel="Jobs"
        columns={[{ key: 'name', label: 'Name' }]}
        rows={ROWS}
        rowKey={(r) => r.id}
        perPage={20}
      />,
    );
    expect(bodyRows()).toHaveLength(20);

    const nav = screen.getByRole('navigation', { name: 'Jobs pagination (bottom)' });
    await userEvent.click(within(nav).getByRole('button', { name: 'Go to next page' }));

    expect(bodyRows()).toHaveLength(3);
  });
});
