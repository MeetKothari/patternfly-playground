import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { type Column, DataTable } from './DataTable';

interface Row {
  id: string;
  name: string;
  runs: number;
}

const ROWS: Row[] = [
  { id: '1', name: 'nightly-sync', runs: 412 },
  { id: '2', name: 'backfill', runs: 37 },
  { id: '3', name: 'schema-check', runs: 960 },
];

const COLUMNS: Column<Row>[] = [
  { key: 'name', label: 'Name', sortable: true },
  { key: 'runs', label: 'Runs', sortable: true },
];

const renderTable = (rows: Row[] = ROWS) =>
  render(<DataTable ariaLabel="Pipelines" columns={COLUMNS} rows={rows} rowKey={(r) => r.id} searchKey="name" />);

/** Text of the first cell in each body row, top to bottom. */
const firstColumn = () =>
  within(screen.getByRole('grid', { name: 'Pipelines' }))
    .getAllByRole('row')
    .slice(1)
    .map((row) => within(row).getAllByRole('cell')[0]?.textContent);

describe('DataTable', () => {
  it('renders a header and one row per item', () => {
    renderTable();

    expect(screen.getByRole('columnheader', { name: 'Name' })).toBeInTheDocument();
    expect(firstColumn()).toEqual(['nightly-sync', 'backfill', 'schema-check']);
  });

  it('filters rows by the search key', async () => {
    renderTable();

    await userEvent.type(screen.getByRole('textbox', { name: 'Search' }), 'sync');

    expect(firstColumn()).toEqual(['nightly-sync']);
  });

  it('sorts numbers numerically and toggles direction', async () => {
    renderTable();
    const runsHeader = screen.getByRole('button', { name: 'Runs' });

    await userEvent.click(runsHeader);
    expect(firstColumn()).toEqual(['backfill', 'nightly-sync', 'schema-check']);

    await userEvent.click(runsHeader);
    expect(firstColumn()).toEqual(['schema-check', 'nightly-sync', 'backfill']);
  });

  it('shows an empty state with a clear button when nothing matches', async () => {
    renderTable();

    await userEvent.type(screen.getByRole('textbox', { name: 'Search' }), 'zzz');

    expect(screen.getByRole('heading', { name: 'No results found' })).toBeInTheDocument();
    expect(screen.getByText('Nothing matches "zzz".')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Clear search' }));
    expect(firstColumn()).toHaveLength(3);
  });

  it('shows an empty state without a button when there are no rows at all', () => {
    renderTable([]);

    expect(screen.getByText('There is nothing to show yet.')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Clear search' })).not.toBeInTheDocument();
  });

  it('calls onRowClick from a click or the keyboard and marks the selected row', async () => {
    const onRowClick = vi.fn<(row: Row) => void>();
    render(
      <DataTable
        ariaLabel="Pipelines"
        columns={COLUMNS}
        rows={ROWS}
        rowKey={(r) => r.id}
        onRowClick={onRowClick}
        selectedRowKey="2"
      />,
    );
    const [first, second, third] = within(screen.getByRole('grid', { name: 'Pipelines' }))
      .getAllByRole('row')
      .slice(1) as [HTMLElement, HTMLElement, HTMLElement];

    await userEvent.click(within(first).getByText('nightly-sync'));
    expect(onRowClick).toHaveBeenLastCalledWith(ROWS[0]);

    third.focus();
    await userEvent.keyboard('{Enter}');
    expect(onRowClick).toHaveBeenLastCalledWith(ROWS[2]);

    expect(second).toHaveClass('pf-m-selected');
    expect(first).not.toHaveClass('pf-m-selected');
  });
});
