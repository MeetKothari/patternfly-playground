import type React from 'react';
import { DataTable } from './DataTable';

type DataTableProps<T> = React.ComponentProps<typeof DataTable<T>>;

export type PaginatedTableProps<T> = Omit<DataTableProps<T>, 'perPage'> & {
  /** Rows per page to start with; the user can change it from the per-page menu. Defaults to 10. */
  perPage?: number;
};

/** `DataTable` that always paginates, for lists too long to show at once. */
export function PaginatedTable<T>({ perPage = 10, ...props }: PaginatedTableProps<T>) {
  return <DataTable {...props} perPage={perPage} />;
}
