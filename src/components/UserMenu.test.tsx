import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { AppShell } from './AppShell';
import { UserMenu } from './UserMenu';

const items = [
  { id: 'profile', label: 'My profile' },
  { id: 'logout', label: 'Log out', isDanger: true, hasDividerBefore: true },
];

describe('UserMenu', () => {
  it('opens on click, reports the chosen item and closes', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn<(id: string) => void>();
    render(<UserMenu userName="Alex Doe" items={items} onSelect={onSelect} />);

    const toggle = screen.getByRole('button', { name: 'User menu for Alex Doe' });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('menuitem', { name: 'Log out' })).not.toBeInTheDocument();

    await user.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await user.click(screen.getByRole('menuitem', { name: 'Log out' }));

    expect(onSelect).toHaveBeenCalledWith('logout');
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
  });

  it('is shown in the AppShell masthead when a user is given', () => {
    render(
      <AppShell
        appName="My app"
        links={[{ id: 'home', label: 'Home' }]}
        activeId="home"
        onNavigate={() => {}}
        user={{ userName: 'Alex Doe', items, onSelect: () => {} }}
      >
        content
      </AppShell>,
    );

    expect(screen.getByRole('button', { name: 'User menu for Alex Doe' })).toHaveTextContent('Alex Doe');
  });
});
