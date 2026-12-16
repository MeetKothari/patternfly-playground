import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { SimpleForm, type SimpleFormValues } from './SimpleForm';

const ROLES = ['Viewer', 'Editor'];

const renderForm = () => {
  const onSubmit = vi.fn<(values: SimpleFormValues) => void>();
  const onCancel = vi.fn<() => void>();
  render(<SimpleForm roles={ROLES} onSubmit={onSubmit} onCancel={onCancel} />);
  return { onSubmit, onCancel };
};

const nameInput = () => screen.getByRole('textbox', { name: /Name/ });
const emailInput = () => screen.getByRole('textbox', { name: /Email/ });

describe('SimpleForm', () => {
  it('shows no errors before the user interacts', () => {
    renderForm();

    expect(screen.queryByText('Name is required.')).not.toBeInTheDocument();
    expect(screen.queryByText('Enter a valid email address.')).not.toBeInTheDocument();
  });

  it('shows both errors and does not submit when saved empty', async () => {
    const { onSubmit } = renderForm();

    await userEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(screen.getByText('Name is required.')).toBeInTheDocument();
    expect(screen.getByText('Enter a valid email address.')).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('flags an invalid email when the field loses focus', async () => {
    renderForm();

    await userEvent.type(emailInput(), 'not-an-email');
    await userEvent.tab();

    expect(screen.getByText('Enter a valid email address.')).toBeInTheDocument();
    expect(emailInput()).toHaveAttribute('aria-invalid', 'true');
  });

  it('submits the entered values with the chosen role', async () => {
    const { onSubmit } = renderForm();

    await userEvent.type(nameInput(), 'Sample User');
    await userEvent.type(emailInput(), 'user@example.com');
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Role' }), 'Editor');
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(onSubmit).toHaveBeenCalledWith({ name: 'Sample User', email: 'user@example.com', role: 'Editor' });
  });

  it('calls onCancel from the Cancel button', async () => {
    const { onCancel } = renderForm();

    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));

    expect(onCancel).toHaveBeenCalledTimes(1);
  });
});
