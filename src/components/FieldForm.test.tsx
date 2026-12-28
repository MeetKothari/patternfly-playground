import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { type FieldConfig, FieldForm, type FieldFormValues, validateField } from './FieldForm';

type Key = 'title' | 'contact' | 'priority' | 'details';

const FIELDS: FieldConfig<Key>[] = [
  { name: 'title', label: 'Title', isRequired: true, helperText: 'A short summary.' },
  { name: 'contact', label: 'Contact email', type: 'email' },
  { name: 'priority', label: 'Priority', type: 'select', options: ['Low', 'High'] },
  {
    name: 'details',
    label: 'Details',
    type: 'textarea',
    validate: (value, values) =>
      values.priority === 'High' && value.trim().length < 10
        ? 'Describe high-priority requests in 10+ characters.'
        : undefined,
  },
];

const renderForm = () => {
  const onSubmit = vi.fn<(values: FieldFormValues<Key>) => void>();
  render(<FieldForm fields={FIELDS} onSubmit={onSubmit} submitLabel="Send" />);
  return { onSubmit };
};

describe('FieldForm', () => {
  it('renders one labelled input per field, with helper text', () => {
    renderForm();

    expect(screen.getByRole('textbox', { name: /Title/ })).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'Contact email' })).toHaveAttribute('type', 'email');
    expect(screen.getByRole('combobox', { name: 'Priority' })).toHaveValue('Low');
    expect(screen.getByRole('textbox', { name: 'Details' }).tagName).toBe('TEXTAREA');
    expect(screen.getByText('A short summary.')).toBeInTheDocument();
  });

  it('shows the required error in place of helper text and does not submit', async () => {
    const { onSubmit } = renderForm();

    await userEvent.click(screen.getByRole('button', { name: 'Send' }));

    expect(screen.getByText('Title is required.')).toBeInTheDocument();
    expect(screen.queryByText('A short summary.')).not.toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('runs custom validators with access to the other values', async () => {
    const { onSubmit } = renderForm();

    await userEvent.type(screen.getByRole('textbox', { name: /Title/ }), 'Access request');
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Priority' }), 'High');
    await userEvent.type(screen.getByRole('textbox', { name: 'Details' }), 'asap');
    await userEvent.click(screen.getByRole('button', { name: 'Send' }));

    expect(screen.getByText('Describe high-priority requests in 10+ characters.')).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('submits every value keyed by field name', async () => {
    const { onSubmit } = renderForm();

    await userEvent.type(screen.getByRole('textbox', { name: /Title/ }), 'Access request');
    await userEvent.click(screen.getByRole('button', { name: 'Send' }));

    expect(onSubmit).toHaveBeenCalledWith({ title: 'Access request', contact: '', priority: 'Low', details: '' });
  });
});

describe('validateField', () => {
  it('only checks an optional email once something is typed', () => {
    const field: FieldConfig<'e'> = { name: 'e', label: 'Email', type: 'email' };

    expect(validateField(field, { e: '' })).toBe('');
    expect(validateField(field, { e: 'nope' })).toBe('Enter a valid email address.');
    expect(validateField(field, { e: 'user@example.com' })).toBe('');
  });
});
