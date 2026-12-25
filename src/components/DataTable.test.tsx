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

const bottomNav = () => screen.getByRole('navigation', { name: 'Pipelines pagination (bottom)' });

const renderSelectable = (onDelete = vi.fn<(rows: Row[]) => void>(), onRowClick?: (row: Row) => void) =>
  render(
    <DataTable
      ariaLabel="Pipelines"
      columns={COLUMNS}
      rows={ROWS}
      rowKey={(r) => r.id}
      searchKey="name"
      onRowClick={onRowClick}
      isSelectable
      renderBulkActions={(selected, clear) => (
        <button
          type="button"
          onClick={() => {
            onDelete(selected);
            clear();
          }}
        >
          Delete selected
        </button>
      )}
    />,
  );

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

  describe('pagination', () => {
    const MANY: Row[] = Array.from({ length: 12 }, (_, i) => ({
      id: String(i + 1),
      name: `pipeline-${String(i + 1).padStart(2, '0')}`,
      runs: i,
    }));

    const renderPaged = () =>
      render(
        <DataTable
          ariaLabel="Pipelines"
          columns={COLUMNS}
          rows={MANY}
          rowKey={(r) => r.id}
          searchKey="name"
          perPage={5}
        />,
      );

    it('shows one page of rows and moves between pages', async () => {
      renderPaged();
      expect(firstColumn()).toEqual(['pipeline-01', 'pipeline-02', 'pipeline-03', 'pipeline-04', 'pipeline-05']);

      await userEvent.click(within(bottomNav()).getByRole('button', { name: 'Go to next page' }));
      expect(firstColumn()?.[0]).toBe('pipeline-06');

      await userEvent.click(within(bottomNav()).getByRole('button', { name: 'Go to last page' }));
      expect(firstColumn()).toEqual(['pipeline-11', 'pipeline-12']);
    });

    it('goes back to the first page when the search changes', async () => {
      renderPaged();
      await userEvent.click(within(bottomNav()).getByRole('button', { name: 'Go to next page' }));

      await userEvent.type(screen.getByRole('textbox', { name: 'Search' }), 'pipeline-1');

      expect(firstColumn()).toEqual(['pipeline-10', 'pipeline-11', 'pipeline-12']);
    });

    it('shows every row and no pagination without perPage', () => {
      renderTable();

      expect(screen.queryByRole('navigation', { name: /pagination/ })).not.toBeInTheDocument();
    });
  });

  describe('row selection', () => {
    it('selects single rows and shows the count with bulk actions', async () => {
      const onDelete = vi.fn<(rows: Row[]) => void>();
      renderSelectable(onDelete);
      expect(screen.queryByRole('button', { name: 'Delete selected' })).not.toBeInTheDocument();

      await userEvent.click(screen.getByRole('checkbox', { name: 'Select row 0' }));
      await userEvent.click(screen.getByRole('checkbox', { name: 'Select row 2' }));

      expect(screen.getByText('2 selected')).toBeInTheDocument();
      expect(screen.getByRole('checkbox', { name: 'Select all rows' })).toHaveProperty('indeterminate', true);

      await userEvent.click(screen.getByRole('button', { name: 'Delete selected' }));
      expect(onDelete).toHaveBeenCalledWith([ROWS[0], ROWS[2]]);
      expect(screen.queryByText(/selected$/)).not.toBeInTheDocument();
    });

    it('selects and clears every row matching the search from the header checkbox', async () => {
      renderSelectable();
      await userEvent.type(screen.getByRole('textbox', { name: 'Search' }), 'h');
      const selectAll = screen.getByRole('checkbox', { name: 'Select all rows' });

      await userEvent.click(selectAll);
      expect(screen.getByText('2 selected')).toBeInTheDocument();
      expect(selectAll).toBeChecked();

      await userEvent.click(selectAll);
      expect(screen.queryByText(/selected$/)).not.toBeInTheDocument();
    });

    it("doesn't open the row when its checkbox is ticked", async () => {
      const onRowClick = vi.fn<(row: Row) => void>();
      renderSelectable(undefined, onRowClick);

      await userEvent.click(screen.getByRole('checkbox', { name: 'Select row 1' }));

      expect(onRowClick).not.toHaveBeenCalled();
      expect(screen.getByText('1 selected')).toBeInTheDocument();
    });
  });
});
