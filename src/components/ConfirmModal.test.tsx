import type { ComponentProps } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ConfirmModal } from './ConfirmModal';

const renderModal = (props: Partial<ComponentProps<typeof ConfirmModal>> = {}) => {
  const onConfirm = vi.fn<() => void>();
  const onCancel = vi.fn<() => void>();
  render(
    <ConfirmModal
      isOpen
      title="Delete pipeline?"
      message="This can't be undone."
      onConfirm={onConfirm}
      onCancel={onCancel}
      {...props}
    />,
  );
  return { onConfirm, onCancel };
};

describe('ConfirmModal', () => {
  it('renders nothing when closed', () => {
    renderModal({ isOpen: false });

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('labels the dialog with its title and message', () => {
    renderModal();

    const dialog = screen.getByRole('dialog', { name: 'Delete pipeline?' });
    expect(dialog).toHaveAccessibleDescription("This can't be undone.");
  });

  it('uses the default confirm label', () => {
    renderModal();

    expect(screen.getByRole('button', { name: 'Confirm' })).toBeInTheDocument();
  });

  it('calls onConfirm with a custom label', async () => {
    const { onConfirm, onCancel } = renderModal({ confirmLabel: 'Delete', variant: 'danger' });

    await userEvent.click(screen.getByRole('button', { name: 'Delete' }));

    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(onCancel).not.toHaveBeenCalled();
  });

  it('calls onCancel from the Cancel button and from Escape', async () => {
    const { onCancel } = renderModal();

    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    await userEvent.keyboard('{Escape}');

    expect(onCancel).toHaveBeenCalledTimes(2);
  });
});
