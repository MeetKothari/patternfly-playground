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
}

/** The current hash without its leading `#`, decoded. */
const readHash = () => decodeURIComponent(window.location.hash.replace(/^#/, ''));

/**
 * Tracks which tab id is selected, keeping it in step with the URL hash when `syncWithHash` is on:
 * starts from the hash, follows back/forward and hand-edited hashes, and writes the hash on select.
 */
export const useHashTab = (ids: string[], syncWithHash = true) => {
  // Holds whatever was asked for (possibly an unknown id); it is resolved against `ids` on each render,
  // so a stale or mistyped hash falls back to the first tab.
  const [requestedId, setRequestedId] = useState(() => (syncWithHash ? readHash() : ''));

  useEffect(() => {
    if (!syncWithHash) {
      return undefined;
    }
    const onHashChange = () => setRequestedId(readHash());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [syncWithHash]);

  const select = (id: string) => {
    setRequestedId(id);
    // pushState so Back returns to the previous tab; it doesn't fire hashchange, so state is set above.
    if (syncWithHash && readHash() !== id) {
      window.history.pushState(null, '', `#${encodeURIComponent(id)}`);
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
export const TabsPage: React.FC<TabsPageProps> = ({ tabs, ariaLabel, header, syncWithHash = true }) => {
  const [activeId, select] = useHashTab(
    tabs.map((t) => t.id),
    syncWithHash,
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
