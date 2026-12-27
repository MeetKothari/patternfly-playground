import React, { useRef, useState } from 'react';
import { Divider, Dropdown, DropdownItem, DropdownList, MenuToggle } from '@patternfly/react-core';
import UserIcon from '@patternfly/react-icons/dist/esm/icons/user-icon';

export interface UserMenuItem {
  id: string;
  label: string;
  /** Optional second line under the label. */
  description?: string;
  /** Red text, for sign-out or other destructive actions. */
  isDanger?: boolean;
  /** Draw a divider above this item. */
  hasDividerBefore?: boolean;
}

export interface UserMenuProps {
  /** Name shown on the toggle. */
  userName: string;
  /** Menu entries, in order. */
  items: UserMenuItem[];
  /** Called with the id of the chosen item. The menu closes afterwards. */
  onSelect: (id: string) => void;
}

/**
 * Masthead user dropdown: a plain-text toggle with the user's name that
 * opens a list of account actions (profile, settings, sign out...).
 */
export const UserMenu: React.FC<UserMenuProps> = ({ userName, items, onSelect }) => {
  const [isOpen, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);

  return (
    <Dropdown
      isOpen={isOpen}
      onOpenChange={setOpen}
      onSelect={(_event, value) => {
        setOpen(false);
        if (value !== undefined) {
          onSelect(String(value));
        }
      }}
      popperProps={{ position: 'right' }}
      toggle={{
        toggleRef,
        toggleNode: (
          <MenuToggle
            ref={toggleRef}
            variant="plainText"
            icon={<UserIcon />}
            isExpanded={isOpen}
            onClick={() => setOpen((open) => !open)}
            aria-label={`User menu for ${userName}`}
          >
            {userName}
          </MenuToggle>
        ),
      }}
    >
      <DropdownList>
        {items.map((item) => (
          <React.Fragment key={item.id}>
            {item.hasDividerBefore && <Divider component="li" />}
            <DropdownItem value={item.id} description={item.description} isDanger={item.isDanger}>
              {item.label}
            </DropdownItem>
          </React.Fragment>
        ))}
      </DropdownList>
    </Dropdown>
  );
};
