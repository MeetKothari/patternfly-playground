import React, { useEffect, useState } from 'react';
import { Stack, StackItem, Tab, TabContentBody, TabTitleText, Tabs } from '@patternfly/react-core';

export interface TabsPageTab {
  /** Stable id, used as the URL hash (`#<id>`), so keep it URL-safe. */
  id: string;
  /** Text on the tab. */
  title: string;
  /** What the tab shows when selected. */
  content: React.ReactNode;
}

interface TabsPageProps {
  /** The tabs, in display order. The first one is selected when the hash matches none. */
  tabs: TabsPageTab[];
  /** Accessible name for the tab list, e.g. "Pipeline sections". */
  ariaLabel: string;
  /** Optional content above the tabs, usually a `PageHeader`. */
  header?: React.ReactNode;
  /** Keep the selected tab in the URL hash. Defaults to true; turn off when something else owns the hash. */
  syncWithHash?: boolean;
  /**
   * Text in the hash before the tab id, for when the hash also carries a route: with `/tabs/` the hash
   * becomes `#/tabs/runs`. A hash that doesn't start with the prefix selects the first tab.
   */
  hashPrefix?: string;
}

/** The current hash without its leading `#` and `prefix`, decoded; empty when the prefix doesn't match. */
const readHash = (prefix = '') => {
  const hash = window.location.hash.replace(/^#/, '');
  return hash.startsWith(prefix) ? decodeURIComponent(hash.slice(prefix.length)) : '';
};

/**
 * Tracks which tab id is selected, keeping it in step with the URL hash when `syncWithHash` is on:
 * starts from the hash, follows back/forward and hand-edited hashes, and writes the hash on select.
 * `prefix` goes before the id in the hash (see `TabsPage`'s `hashPrefix`).
 */
export const useHashTab = (ids: string[], syncWithHash = true, prefix = '') => {
  // Holds whatever was asked for (possibly an unknown id); it is resolved against `ids` on each render,
  // so a stale or mistyped hash falls back to the first tab.
  const [requestedId, setRequestedId] = useState(() => (syncWithHash ? readHash(prefix) : ''));

  useEffect(() => {
    if (!syncWithHash) {
      return undefined;
    }
    const onHashChange = () => setRequestedId(readHash(prefix));
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [syncWithHash, prefix]);

  const select = (id: string) => {
    setRequestedId(id);
    // pushState so Back returns to the previous tab; it doesn't fire hashchange, so state is set above.
    if (syncWithHash && readHash(prefix) !== id) {
      window.history.pushState(null, '', `#${prefix}${encodeURIComponent(id)}`);
    }
  };

  const activeId = ids.includes(requestedId) ? requestedId : (ids[0] ?? '');
  return [activeId, select] as const;
};

/**
 * Page layout with an optional header and a row of tabs whose selection is kept in the URL hash, so a
 * tab can be linked to, survives a reload and works with the browser's Back button. Tab panels mount the
 * first time they are opened.
 */
export const TabsPage: React.FC<TabsPageProps> = ({
  tabs,
  ariaLabel,
  header,
  syncWithHash = true,
  hashPrefix = '',
}) => {
  const [activeId, select] = useHashTab(
    tabs.map((t) => t.id),
    syncWithHash,
    hashPrefix,
  );

  return (
    <Stack hasGutter>
      {header && <StackItem>{header}</StackItem>}
      <StackItem>
        <Tabs activeKey={activeId} onSelect={(_event, key) => select(String(key))} aria-label={ariaLabel} mountOnEnter>
          {tabs.map((tab) => (
            <Tab key={tab.id} eventKey={tab.id} title={<TabTitleText>{tab.title}</TabTitleText>}>
              <TabContentBody hasPadding>{tab.content}</TabContentBody>
            </Tab>
          ))}
        </Tabs>
      </StackItem>
    </Stack>
  );
};
