import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import { TabsPage, type TabsPageTab } from './TabsPage';

const TABS: TabsPageTab[] = [
  { id: 'overview', title: 'Overview', content: <p>Overview panel</p> },
  { id: 'runs', title: 'Runs', content: <p>Runs panel</p> },
  { id: 'settings', title: 'Settings', content: <p>Settings panel</p> },
];

const setHash = (hash: string) => {
  window.history.replaceState(null, '', hash ? `#${hash}` : window.location.pathname);
};

describe('TabsPage', () => {
  afterEach(() => setHash(''));

  it('selects the first tab when there is no hash', () => {
    render(<TabsPage ariaLabel="Pipeline sections" tabs={TABS} />);

    expect(screen.getByRole('tab', { name: 'Overview' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByText('Overview panel')).toBeVisible();
    // mountOnEnter: unopened panels aren't rendered yet.
    expect(screen.queryByText('Runs panel')).not.toBeInTheDocument();
  });

  it('starts on the tab named in the hash and falls back for unknown ids', () => {
    setHash('runs');
    const { unmount } = render(<TabsPage ariaLabel="Pipeline sections" tabs={TABS} />);
    expect(screen.getByRole('tab', { name: 'Runs' })).toHaveAttribute('aria-selected', 'true');
    unmount();

    setHash('nope');
    render(<TabsPage ariaLabel="Pipeline sections" tabs={TABS} />);
    expect(screen.getByRole('tab', { name: 'Overview' })).toHaveAttribute('aria-selected', 'true');
  });

  it('writes the hash on click and follows hash changes', async () => {
    render(<TabsPage ariaLabel="Pipeline sections" tabs={TABS} />);

    await userEvent.click(screen.getByRole('tab', { name: 'Settings' }));
    expect(window.location.hash).toBe('#settings');
    expect(screen.getByText('Settings panel')).toBeVisible();

    act(() => {
      setHash('runs');
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });
    expect(screen.getByRole('tab', { name: 'Runs' })).toHaveAttribute('aria-selected', 'true');
  });

  it('leaves the hash alone when syncWithHash is off', async () => {
    render(<TabsPage ariaLabel="Pipeline sections" tabs={TABS} syncWithHash={false} />);

    await userEvent.click(screen.getByRole('tab', { name: 'Runs' }));
    expect(window.location.hash).toBe('');
    expect(screen.getByRole('tab', { name: 'Runs' })).toHaveAttribute('aria-selected', 'true');
  });

  it('reads and writes the tab id after hashPrefix', async () => {
    setHash('/tabs/runs');
    render(<TabsPage ariaLabel="Pipeline sections" tabs={TABS} hashPrefix="/tabs/" />);
    expect(screen.getByRole('tab', { name: 'Runs' })).toHaveAttribute('aria-selected', 'true');

    await userEvent.click(screen.getByRole('tab', { name: 'Settings' }));
    expect(window.location.hash).toBe('#/tabs/settings');
  });

  it('selects the first tab when the hash lacks the prefix', () => {
    setHash('/tabs');
    render(<TabsPage ariaLabel="Pipeline sections" tabs={TABS} hashPrefix="/tabs/" />);
    expect(screen.getByRole('tab', { name: 'Overview' })).toHaveAttribute('aria-selected', 'true');
  });
});
