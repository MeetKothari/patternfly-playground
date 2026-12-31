import React, { useState } from 'react';
import {
  Button,
  Masthead,
  MastheadBrand,
  MastheadContent,
  MastheadMain,
  MastheadToggle,
  Nav,
  NavItem,
  NavList,
  Page,
  PageSidebar,
  PageSidebarBody,
  Title,
  Toolbar,
  ToolbarContent,
  ToolbarGroup,
  ToolbarItem,
} from '@patternfly/react-core';
import BarsIcon from '@patternfly/react-icons/dist/esm/icons/bars-icon';
import { UserMenu, type UserMenuProps } from './UserMenu';

export interface NavLink {
  id: string;
  label: string;
}

export interface AppShellProps {
  /** Text shown in the masthead. */
  appName: string;
  /** Sidebar links, in order. */
  links: NavLink[];
  /** Id of the link that is currently selected. */
  activeId: string;
  onNavigate: (id: string) => void;
  /** Makes each nav item a real link to this href (e.g. a hash route), so it can be opened in a new tab. */
  hrefFor?: (id: string) => string;
  /** Anything to show on the right of the masthead (theme toggle, buttons). */
  headerTools?: React.ReactNode;
  /** Adds a user dropdown at the far right of the masthead. */
  user?: UserMenuProps;
  children: React.ReactNode;
}

/**
 * Page shell: masthead with a sidebar toggle, optional header tools and user
 * dropdown, plus a collapsible nav. Wrap every page of the app in this.
 */
export const AppShell: React.FC<AppShellProps> = ({
  appName,
  links,
  activeId,
  onNavigate,
  hrefFor,
  headerTools,
  user,
  children,
}) => {
  const [isSidebarOpen, setSidebarOpen] = useState(true);

  const masthead = (
    <Masthead>
      <MastheadMain>
        <MastheadToggle>
          <Button
            variant="plain"
            aria-label="Toggle navigation"
            aria-expanded={isSidebarOpen}
            onClick={() => setSidebarOpen((open) => !open)}
            icon={<BarsIcon />}
          />
        </MastheadToggle>
        <MastheadBrand>
          <Title headingLevel="h1" size="lg">
            {appName}
          </Title>
        </MastheadBrand>
      </MastheadMain>
      {(headerTools || user) && (
        <MastheadContent>
          <Toolbar isFullHeight isStatic>
            <ToolbarContent>
              <ToolbarGroup align={{ default: 'alignEnd' }} alignItems="center">
                {headerTools && <ToolbarItem>{headerTools}</ToolbarItem>}
                {user && (
                  <ToolbarItem>
                    <UserMenu {...user} />
                  </ToolbarItem>
                )}
              </ToolbarGroup>
            </ToolbarContent>
          </Toolbar>
        </MastheadContent>
      )}
    </Masthead>
  );

  const sidebar = (
    <PageSidebar isSidebarOpen={isSidebarOpen}>
      <PageSidebarBody>
        <Nav aria-label="Main navigation" onSelect={(_event, item) => onNavigate(String(item.itemId))}>
          <NavList>
            {links.map((link) => (
              <NavItem key={link.id} itemId={link.id} isActive={link.id === activeId} to={hrefFor?.(link.id)}>
                {link.label}
              </NavItem>
            ))}
          </NavList>
        </Nav>
      </PageSidebarBody>
    </PageSidebar>
  );

  return (
    <Page masthead={masthead} sidebar={sidebar}>
      {children}
    </Page>
  );
};
