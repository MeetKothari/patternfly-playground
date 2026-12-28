import React, { useState } from 'react';
import {
  ActionGroup,
  Button,
  Form,
  FormGroup,
  FormHelperText,
  FormSelect,
  FormSelectOption,
  HelperText,
  HelperTextItem,
  TextArea,
  TextInput,
} from '@patternfly/react-core';

export type FieldType = 'text' | 'email' | 'textarea' | 'select';

/** Every value is a string, keyed by the field's `name`. */
export type FieldFormValues<K extends string = string> = Record<K, string>;

export interface FieldConfig<K extends string = string> {
  /** Key of the value in the submitted object; also used in the input's id. */
  name: K;
  label: string;
  /** Defaults to `text`. */
  type?: FieldType;
  isRequired?: boolean;
  /** Choices for a `select` field. Its first option is the default value. */
  options?: string[];
  defaultValue?: string;
  placeholder?: string;
  /** Shown under the field while it has no error. */
  helperText?: string;
  /** Extra check run after the built-in ones. Return an error message, or nothing if the value is fine. */
  validate?: (value: string, values: FieldFormValues<K>) => string | undefined;
}

export interface FieldFormProps<K extends string = string> {
  fields: FieldConfig<K>[];
  onSubmit: (values: FieldFormValues<K>) => void;
  onCancel?: () => void;
  submitLabel?: string;
  /** Prefix for input ids (`<idPrefix>-<name>`), so two forms on one page don't clash. */
  idPrefix?: string;
  maxWidth?: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Returns the first error for a field's value, or an empty string. Exported for tests and reuse. */
export const validateField = <K extends string>(field: FieldConfig<K>, values: FieldFormValues<K>): string => {
  const value = values[field.name] ?? '';
  const isEmpty = value.trim() === '';
  if (field.type === 'email') {
    if ((field.isRequired || !isEmpty) && !EMAIL_RE.test(value)) {
      return 'Enter a valid email address.';
    }
  } else if (field.isRequired && isEmpty) {
    return `${field.label} is required.`;
  }
  return field.validate?.(value, values) ?? '';
};

const initialValues = <K extends string>(fields: FieldConfig<K>[]): FieldFormValues<K> =>
  Object.fromEntries(
    fields.map((f) => [f.name, f.defaultValue ?? (f.type === 'select' ? (f.options?.[0] ?? '') : '')]),
  ) as FieldFormValues<K>;

/**
 * Form built from a list of field configs: text, email, textarea and select fields,
 * with required and custom validation shown inline once a field has been touched.
 */
export function FieldForm<K extends string>({
  fields,
  onSubmit,
  onCancel,
  submitLabel = 'Save',
  idPrefix = 'field-form',
  maxWidth = '480px',
}: FieldFormProps<K>) {
  const [values, setValues] = useState<FieldFormValues<K>>(() => initialValues(fields));
  const [touched, setTouched] = useState<Partial<Record<K, boolean>>>({});

  const errorFor = (field: FieldConfig<K>) => (touched[field.name] ? validateField(field, values) : '');
  const touch = (name: K) => setTouched((t) => ({ ...t, [name]: true }));
  const set = (name: K) => (_event: unknown, value: string) => setValues((v) => ({ ...v, [name]: value }));

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setTouched(Object.fromEntries(fields.map((f) => [f.name, true])) as Record<K, boolean>);
    if (fields.every((f) => validateField(f, values) === '')) {
      onSubmit(values);
    }
  };

  const renderInput = (field: FieldConfig<K>, id: string, error: string) => {
    const validated = error ? 'error' : 'default';
    const common = {
      id,
      value: values[field.name],
      onChange: set(field.name),
      onBlur: () => touch(field.name),
      validated,
    } as const;
    switch (field.type) {
      case 'select':
        return (
          <FormSelect {...common}>
            {(field.options ?? []).map((o) => (
              <FormSelectOption key={o} value={o} label={o} />
            ))}
          </FormSelect>
        );
      case 'textarea':
        return (
          <TextArea
            {...common}
            isRequired={field.isRequired}
            placeholder={field.placeholder}
            resizeOrientation="vertical"
          />
        );
      default:
        return (
          <TextInput
            {...common}
            type={field.type === 'email' ? 'email' : 'text'}
            isRequired={field.isRequired}
            placeholder={field.placeholder}
          />
        );
    }
  };

  return (
    <Form onSubmit={handleSubmit} maxWidth={maxWidth}>
      {fields.map((field) => {
        const id = `${idPrefix}-${field.name}`;
        const error = errorFor(field);
        const help = error || field.helperText;
        return (
          <FormGroup key={field.name} label={field.label} isRequired={field.isRequired} fieldId={id}>
            {renderInput(field, id, error)}
            {help && (
              <FormHelperText>
                <HelperText>
                  <HelperTextItem variant={error ? 'error' : 'default'}>{help}</HelperTextItem>
                </HelperText>
              </FormHelperText>
            )}
          </FormGroup>
        );
      })}

      <ActionGroup>
        <Button type="submit" variant="primary">
          {submitLabel}
        </Button>
        {onCancel && (
          <Button variant="link" onClick={onCancel}>
            Cancel
          </Button>
        )}
      </ActionGroup>
    </Form>
  );
}
