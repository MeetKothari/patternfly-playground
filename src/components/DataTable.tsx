import React, { useMemo, useState } from 'react';
import { SearchInput, Toolbar, ToolbarContent, ToolbarItem } from '@patternfly/react-core';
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
}

/** Generic table with search, column sorting and an empty state. */
export function DataTable<T>({
  ariaLabel,
  columns,
  rows,
  rowKey,
  searchKey,
  toolbarItems,
  onRowClick,
  selectedRowKey,
}: DataTableProps<T>) {
  const [query, setQuery] = useState('');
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

  const sortParams = (index: number): ThProps['sort'] => ({
    sortBy: { index: sortIndex, direction: sortDir },
    onSort: (_event, i, direction) => {
      setSortIndex(i);
      setSortDir(direction);
    },
    columnIndex: index,
  });

  return (
    <>
      {(searchKey || toolbarItems) && (
        <Toolbar>
          <ToolbarContent>
            {searchKey && (
              <ToolbarItem>
                <SearchInput
                  aria-label="Search"
                  placeholder="Search"
                  value={query}
                  onChange={(_event, value) => setQuery(value)}
                  onClear={() => setQuery('')}
                />
              </ToolbarItem>
            )}
            {toolbarItems}
          </ToolbarContent>
        </Toolbar>
      )}

      {visible.length === 0 ? (
        <EmptyStateView
          title="No results found"
          message={query ? `Nothing matches "${query}".` : 'There is nothing to show yet.'}
          icon={SearchIcon}
          actionLabel={query ? 'Clear search' : undefined}
          onAction={query ? () => setQuery('') : undefined}
        />
      ) : (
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
            {visible.map((row) => (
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
      )}
    </>
  );
}
