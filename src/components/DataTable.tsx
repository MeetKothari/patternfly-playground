import React, { useId, useMemo, useState } from 'react';
import { Pagination, SearchInput, Toolbar, ToolbarContent, ToolbarItem } from '@patternfly/react-core';
import { Table, Tbody, Td, Th, Thead, Tr, type ThProps } from '@patternfly/react-table';
import SearchIcon from '@patternfly/react-icons/dist/esm/icons/search-icon';
import { EmptyStateView } from './EmptyStateView';

export interface Column<T> {
  key: keyof T & string;
  label: string;
  sortable?: boolean;
  /** Custom cell renderer; defaults to the raw value. */
  render?: (row: T) => React.ReactNode;
}

interface DataTableProps<T> {
  ariaLabel: string;
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  /** Column searched by the toolbar input. Omit to hide search. */
  searchKey?: keyof T & string;
  /** Extra toolbar items (filters, buttons) shown after the search box. */
  toolbarItems?: React.ReactNode;
  /** Makes rows clickable (and focusable, opened with Enter or Space). */
  onRowClick?: (row: T) => void;
  /** Key of the row to highlight as selected, e.g. the one shown in a detail drawer. */
  selectedRowKey?: string;
  /** Rows per page. Set it to paginate (controls above and below the table); omit to show every row. */
  perPage?: number;
  /** Choices in the per-page menu; defaults to 5, 10, 20 and 50. */
  perPageOptions?: number[];
}

const DEFAULT_PER_PAGE_OPTIONS = [5, 10, 20, 50];

/** Generic table with search, column sorting, optional pagination and an empty state. */
export function DataTable<T>({
  ariaLabel,
  columns,
  rows,
  rowKey,
  searchKey,
  toolbarItems,
  onRowClick,
  selectedRowKey,
  perPage: initialPerPage,
  perPageOptions = DEFAULT_PER_PAGE_OPTIONS,
}: DataTableProps<T>) {
  const paginationId = useId();
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(initialPerPage ?? 0);
  const isPaginated = initialPerPage !== undefined;
  const [sortIndex, setSortIndex] = useState<number | undefined>();
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const result = searchKey && q ? rows.filter((r) => String(r[searchKey]).toLowerCase().includes(q)) : [...rows];

    const sortColumn = sortIndex === undefined ? undefined : columns[sortIndex];
    if (sortColumn) {
      const key = sortColumn.key;
      result.sort((a, b) => {
        const av = a[key];
        const bv = b[key];
        const cmp = typeof av === 'number' && typeof bv === 'number' ? av - bv : String(av).localeCompare(String(bv));
        return sortDir === 'asc' ? cmp : -cmp;
      });
    }
    return result;
  }, [rows, query, searchKey, sortIndex, sortDir, columns]);

  // Clamp so a shrinking result set (search, fewer rows) never strands the user past the last page.
  const lastPage = isPaginated ? Math.max(1, Math.ceil(visible.length / perPage)) : 1;
  const currentPage = Math.min(page, lastPage);
  const pageRows = isPaginated ? visible.slice((currentPage - 1) * perPage, currentPage * perPage) : visible;

  const changeQuery = (value: string) => {
    setQuery(value);
    setPage(1);
  };

  const pagination = (variant: 'top' | 'bottom') => (
    <Pagination
      widgetId={`${paginationId}-pagination`}
      variant={variant}
      isCompact={variant === 'top'}
      itemCount={visible.length}
      page={currentPage}
      perPage={perPage}
      perPageOptions={perPageOptions.map((n) => ({ title: String(n), value: n }))}
      onSetPage={(_event, newPage) => setPage(newPage)}
      onPerPageSelect={(_event, newPerPage, newPage) => {
        setPerPage(newPerPage);
        setPage(newPage);
      }}
      titles={{ paginationAriaLabel: `${ariaLabel} pagination (${variant})` }}
    />
  );

  const sortParams = (index: number): ThProps['sort'] => ({
    sortBy: { index: sortIndex, direction: sortDir },
    onSort: (_event, i, direction) => {
      setSortIndex(i);
      setSortDir(direction);
      setPage(1);
    },
    columnIndex: index,
  });

  return (
    <>
      {(searchKey || toolbarItems || isPaginated) && (
        <Toolbar>
          <ToolbarContent>
            {searchKey && (
              <ToolbarItem>
                <SearchInput
                  aria-label="Search"
                  placeholder="Search"
                  value={query}
                  onChange={(_event, value) => changeQuery(value)}
                  onClear={() => changeQuery('')}
                />
              </ToolbarItem>
            )}
            {toolbarItems}
            {isPaginated && visible.length > 0 && (
              <ToolbarItem variant="pagination" align={{ default: 'alignEnd' }}>
                {pagination('top')}
              </ToolbarItem>
            )}
          </ToolbarContent>
        </Toolbar>
      )}

      {visible.length === 0 ? (
        <EmptyStateView
          title="No results found"
          message={query ? `Nothing matches "${query}".` : 'There is nothing to show yet.'}
          icon={SearchIcon}
          actionLabel={query ? 'Clear search' : undefined}
          onAction={query ? () => changeQuery('') : undefined}
        />
      ) : (
        <>
          <Table aria-label={ariaLabel} variant="compact">
            <Thead>
              <Tr>
                {columns.map((col, i) => (
                  <Th key={col.key} sort={col.sortable ? sortParams(i) : undefined}>
                    {col.label}
                  </Th>
                ))}
              </Tr>
            </Thead>
            <Tbody>
              {pageRows.map((row) => (
                <Tr
                  key={rowKey(row)}
                  isClickable={!!onRowClick}
                  onRowClick={onRowClick ? () => onRowClick(row) : undefined}
                  isRowSelected={selectedRowKey !== undefined && rowKey(row) === selectedRowKey}
                >
                  {columns.map((col) => (
                    <Td key={col.key} dataLabel={col.label}>
                      {col.render ? col.render(row) : String(row[col.key])}
                    </Td>
                  ))}
                </Tr>
              ))}
            </Tbody>
          </Table>
          {isPaginated && pagination('bottom')}
        </>
      )}
    </>
  );
}
