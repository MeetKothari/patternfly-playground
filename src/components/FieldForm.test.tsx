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

describe('FieldForm number and checkbox fields', () => {
  type K = 'seats' | 'terms';
  const fields: FieldConfig<K>[] = [
    { name: 'seats', label: 'Seats', type: 'number', isRequired: true, min: 1, max: 50 },
    { name: 'terms', label: 'I accept the terms', type: 'checkbox', isRequired: true },
  ];

  it('renders a spinbutton and a checkbox, each with an accessible name', () => {
    render(<FieldForm fields={fields} onSubmit={vi.fn<(values: FieldFormValues<K>) => void>()} />);

    expect(screen.getByRole('spinbutton', { name: /Seats/ })).toHaveAttribute('min', '1');
    expect(screen.getByRole('checkbox', { name: /I accept the terms/ })).not.toBeChecked();
  });

  it('blocks submit until the number is in range and the box is checked', async () => {
    const onSubmit = vi.fn<(values: FieldFormValues<K>) => void>();
    render(<FieldForm fields={fields} onSubmit={onSubmit} />);

    await userEvent.type(screen.getByRole('spinbutton', { name: /Seats/ }), '80');
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(screen.getByText('Seats must be at most 50.')).toBeInTheDocument();
    expect(screen.getByText('I accept the terms must be checked.')).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();

    await userEvent.clear(screen.getByRole('spinbutton', { name: /Seats/ }));
    await userEvent.type(screen.getByRole('spinbutton', { name: /Seats/ }), '12');
    await userEvent.click(screen.getByRole('checkbox', { name: /I accept the terms/ }));
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(onSubmit).toHaveBeenCalledWith({ seats: '12', terms: 'true' });
  });
});

describe('validateField', () => {
  it('checks number fields for whole numbers and range, skipping an optional blank', () => {
    const field: FieldConfig<'n'> = { name: 'n', label: 'Retries', type: 'number', min: 0, max: 5 };

    expect(validateField(field, { n: '' })).toBe('');
    expect(validateField(field, { n: '2.5' })).toBe('Retries must be a whole number.');
    expect(validateField(field, { n: '-1' })).toBe('Retries must be at least 0.');
    expect(validateField({ ...field, step: 0.5 }, { n: '2.5' })).toBe('');
  });

  it('defaults a checkbox to false and requires true when required', () => {
    const field: FieldConfig<'c'> = { name: 'c', label: 'Notify me', type: 'checkbox' };

    expect(validateField(field, { c: 'false' })).toBe('');
    expect(validateField({ ...field, isRequired: true }, { c: 'false' })).toBe('Notify me must be checked.');
  });

  it('only checks an optional email once something is typed', () => {
    const field: FieldConfig<'e'> = { name: 'e', label: 'Email', type: 'email' };

    expect(validateField(field, { e: '' })).toBe('');
    expect(validateField(field, { e: 'nope' })).toBe('Enter a valid email address.');
    expect(validateField(field, { e: 'user@example.com' })).toBe('');
  });
});
