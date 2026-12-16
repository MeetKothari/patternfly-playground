import React from 'react';
import { Button, Modal, ModalBody, ModalFooter, ModalHeader } from '@patternfly/react-core';

interface ConfirmModalProps {
  isOpen: boolean;
  title: string;
  message: React.ReactNode;
  confirmLabel?: string;
  /** Use "danger" for destructive actions like delete. */
  variant?: 'primary' | 'danger';
  onConfirm: () => void;
  onCancel: () => void;
}

/** "Are you sure?" dialog. Keep the open/closed state in the parent. */
export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  isOpen,
  title,
  message,
  confirmLabel = 'Confirm',
  variant = 'primary',
  onConfirm,
  onCancel,
}) => (
  <Modal
    variant="small"
    isOpen={isOpen}
    onClose={onCancel}
    aria-labelledby="confirm-modal-title"
    aria-describedby="confirm-modal-body"
  >
    <ModalHeader
      title={title}
      labelId="confirm-modal-title"
      titleIconVariant={variant === 'danger' ? 'warning' : undefined}
    />
    <ModalBody id="confirm-modal-body">{message}</ModalBody>
    <ModalFooter>
      <Button variant={variant} onClick={onConfirm}>
        {confirmLabel}
      </Button>
      <Button variant="link" onClick={onCancel}>
        Cancel
      </Button>
    </ModalFooter>
  </Modal>
);
