import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { DetailDrawer } from './DetailDrawer';

const renderDrawer = (isOpen: boolean) => {
  const onClose = vi.fn<() => void>();
  render(
    <DetailDrawer isOpen={isOpen} title="nightly-sync" onClose={onClose} details={<p>Owner: data-team</p>}>
      <p>Main content</p>
    </DetailDrawer>,
  );
  return { onClose };
};

describe('DetailDrawer', () => {
  it('always renders the main content', () => {
    renderDrawer(false);

    expect(screen.getByText('Main content')).toBeInTheDocument();
  });

  it('shows the title and details when open', () => {
    renderDrawer(true);

    expect(screen.getByRole('heading', { level: 2, name: 'nightly-sync' })).toBeInTheDocument();
    expect(screen.getByText('Owner: data-team')).toBeInTheDocument();
  });

  it('moves focus to the heading when it opens', () => {
    renderDrawer(true);

    expect(screen.getByRole('heading', { name: 'nightly-sync' })).toHaveFocus();
  });

  it('closes from the close button and from Escape', async () => {
    const { onClose } = renderDrawer(true);

    await userEvent.click(screen.getByRole('button', { name: 'Close details' }));
    expect(onClose).toHaveBeenCalledTimes(1);

    screen.getByRole('heading', { name: 'nightly-sync' }).focus();
    await userEvent.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledTimes(2);
  });
});
