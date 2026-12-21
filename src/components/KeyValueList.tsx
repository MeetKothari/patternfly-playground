import type React from 'react';
import {
  DescriptionList,
  DescriptionListDescription,
  DescriptionListGroup,
  DescriptionListTerm,
} from '@patternfly/react-core';

export interface KeyValueItem {
  label: string;
  /** Text or any node (a label, a link). Empty values show `emptyText` instead. */
  value: React.ReactNode;
}

interface KeyValueListProps {
  items: KeyValueItem[];
  /** Accessible name for the list, e.g. "Pipeline details". */
  ariaLabel?: string;
  /** Labels beside values instead of above them. */
  isHorizontal?: boolean;
  /** Tighter spacing, for drawers and cards. */
  isCompact?: boolean;
  /** Number of columns from the md breakpoint up. Defaults to 1. */
  columns?: 1 | 2 | 3;
  /** Shown for null, undefined or empty-string values. */
  emptyText?: string;
}

const COLUMN_MODIFIER = { 1: '1Col', 2: '2Col', 3: '3Col' } as const;

const isEmpty = (value: React.ReactNode) => value === null || value === undefined || value === '';

/** An item's fields as a PatternFly description list (`<dl>`), one label/value pair per item. */
export const KeyValueList: React.FC<KeyValueListProps> = ({
  items,
  ariaLabel,
  isHorizontal = false,
  isCompact = false,
  columns = 1,
  emptyText = 'Not set',
}) => (
  <DescriptionList
    aria-label={ariaLabel}
    isHorizontal={isHorizontal}
    isCompact={isCompact}
    columnModifier={{ default: '1Col', md: COLUMN_MODIFIER[columns] }}
  >
    {items.map((item) => (
      <DescriptionListGroup key={item.label}>
        <DescriptionListTerm>{item.label}</DescriptionListTerm>
        <DescriptionListDescription>{isEmpty(item.value) ? emptyText : item.value}</DescriptionListDescription>
      </DescriptionListGroup>
    ))}
  </DescriptionList>
);
