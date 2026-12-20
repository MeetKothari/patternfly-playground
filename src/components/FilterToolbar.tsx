import React, { useRef, useState } from 'react';
import {
  Badge,
  MenuToggle,
  SearchInput,
  Select,
  SelectList,
  SelectOption,
  Toolbar,
  ToolbarContent,
  ToolbarFilter,
  ToolbarGroup,
  ToolbarItem,
} from '@patternfly/react-core';

/** One select filter, e.g. "Status" with options Active / Paused / Failed. */
export interface FilterCategory {
  id: string;
  label: string;
  options: string[];
}

/** Checked options per category id. Missing ids count as nothing checked. */
export type FilterSelections = Record<string, string[]>;

interface FilterToolbarProps {
  /** Accessible name for the whole toolbar. */
  ariaLabel?: string;
  searchValue: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder?: string;
  categories: FilterCategory[];
  selections: FilterSelections;
  onSelectionsChange: (next: FilterSelections) => void;
  /** Extra toolbar items (buttons, kebab) shown after the filters. */
  children?: React.ReactNode;
}

/** Toggles `value` in or out of a list, keeping the original order for the rest. */
const toggle = (list: string[], value: string) =>
  list.includes(value) ? list.filter((v) => v !== value) : [...list, value];

/**
 * Search box plus one checkbox select per filter category. Checked options show as removable
 * chips under the toolbar, with a "Clear all filters" link. Fully controlled: the parent owns
 * the search text and the selections and does the actual filtering.
 */
export const FilterToolbar: React.FC<FilterToolbarProps> = ({
  ariaLabel = 'Filters',
  searchValue,
  onSearchChange,
  searchPlaceholder = 'Search',
  categories,
  selections,
  onSelectionsChange,
  children,
}) => {
  const setCategory = (id: string, values: string[]) => onSelectionsChange({ ...selections, [id]: values });

  return (
    <Toolbar
      aria-label={ariaLabel}
      clearAllFilters={() => {
        onSearchChange('');
        onSelectionsChange({});
      }}
    >
      <ToolbarContent>
        <ToolbarItem>
          <SearchInput
            aria-label={searchPlaceholder}
            placeholder={searchPlaceholder}
            value={searchValue}
            onChange={(_event, value) => onSearchChange(value)}
            onClear={() => onSearchChange('')}
          />
        </ToolbarItem>
        <ToolbarGroup variant="filter-group">
          {categories.map((category) => {
            const selected = selections[category.id] ?? [];
            return (
              <ToolbarFilter
                key={category.id}
                categoryName={category.label}
                labels={selected}
                deleteLabel={(_category, label) =>
                  setCategory(
                    category.id,
                    selected.filter((v) => v !== label),
                  )
                }
                deleteLabelGroup={() => setCategory(category.id, [])}
              >
                <CategorySelect
                  category={category}
                  selected={selected}
                  onToggle={(value) => setCategory(category.id, toggle(selected, value))}
                />
              </ToolbarFilter>
            );
          })}
        </ToolbarGroup>
        {children}
      </ToolbarContent>
    </Toolbar>
  );
};

interface CategorySelectProps {
  category: FilterCategory;
  selected: string[];
  onToggle: (value: string) => void;
}

/** Checkbox select for one category; the toggle shows a count badge once something is checked. */
const CategorySelect: React.FC<CategorySelectProps> = ({ category, selected, onToggle }) => {
  const [isOpen, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);

  return (
    <Select
      role="menu"
      isOpen={isOpen}
      selected={selected}
      onSelect={(_event, value) => onToggle(String(value))}
      onOpenChange={setOpen}
      toggle={{
        toggleRef,
        toggleNode: (
          <MenuToggle
            ref={toggleRef}
            onClick={() => setOpen((open) => !open)}
            isExpanded={isOpen}
            aria-label={`Filter by ${category.label.toLowerCase()}`}
            badge={selected.length > 0 ? <Badge isRead>{selected.length}</Badge> : undefined}
          >
            {category.label}
          </MenuToggle>
        ),
      }}
    >
      <SelectList>
        {category.options.map((option) => (
          <SelectOption key={option} value={option} hasCheckbox isSelected={selected.includes(option)}>
            {option}
          </SelectOption>
        ))}
      </SelectList>
    </Select>
  );
};
