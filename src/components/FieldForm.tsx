import React, { useState } from 'react';
import {
  ActionGroup,
  Button,
  Checkbox,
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

export type FieldType = 'text' | 'email' | 'textarea' | 'select' | 'number' | 'checkbox';

/**
 * Every value is a string, keyed by the field's `name`. A `checkbox` field is `'true'` or `'false'`;
 * a `number` field is the typed text (empty when left blank), so parse it with `Number()`.
 */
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
  /** Lowest and highest allowed value for a `number` field. */
  min?: number;
  max?: number;
  /** Step for a `number` field's spinner. Defaults to `1`; whole numbers only when it's an integer. */
  step?: number;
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
  if (field.type === 'checkbox') {
    if (field.isRequired && value !== 'true') {
      return `${field.label} must be checked.`;
    }
  } else if (field.type === 'number') {
    if (isEmpty) {
      if (field.isRequired) {
        return `${field.label} is required.`;
      }
    } else {
      const n = Number(value);
      const step = field.step ?? 1;
      if (!Number.isFinite(n)) {
        return `${field.label} must be a number.`;
      }
      if (Number.isInteger(step) && !Number.isInteger(n)) {
        return `${field.label} must be a whole number.`;
      }
      if (field.min !== undefined && n < field.min) {
        return `${field.label} must be at least ${field.min}.`;
      }
      if (field.max !== undefined && n > field.max) {
        return `${field.label} must be at most ${field.max}.`;
      }
    }
  } else if (field.type === 'email') {
    if ((field.isRequired || !isEmpty) && !EMAIL_RE.test(value)) {
      return 'Enter a valid email address.';
    }
  } else if (field.isRequired && isEmpty) {
    return `${field.label} is required.`;
  }
  return field.validate?.(value, values) ?? '';
};

const defaultFor = <K extends string>(f: FieldConfig<K>): string => {
  if (f.type === 'select') {
    return f.options?.[0] ?? '';
  }
  if (f.type === 'checkbox') {
    return 'false';
  }
  return '';
};

const initialValues = <K extends string>(fields: FieldConfig<K>[]): FieldFormValues<K> =>
  Object.fromEntries(fields.map((f) => [f.name, f.defaultValue ?? defaultFor(f)])) as FieldFormValues<K>;

/**
 * Form built from a list of field configs: text, email, textarea, select, number and
 * checkbox fields, with required and custom validation shown inline once a field has been touched.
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
      case 'checkbox':
        return (
          <Checkbox
            id={id}
            label={field.label}
            isChecked={values[field.name] === 'true'}
            onChange={(_event, checked) => {
              setValues((v) => ({ ...v, [field.name]: String(checked) }));
              touch(field.name);
            }}
            isRequired={field.isRequired}
            isValid={!error}
          />
        );
      case 'number':
        return (
          <TextInput
            {...common}
            type="number"
            inputMode={Number.isInteger(field.step ?? 1) ? 'numeric' : 'decimal'}
            min={field.min}
            max={field.max}
            step={field.step}
            isRequired={field.isRequired}
            placeholder={field.placeholder}
          />
        );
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
          <FormGroup
            key={field.name}
            // A checkbox carries its own label, so the group only gets one for the other field types.
            label={field.type === 'checkbox' ? undefined : field.label}
            isRequired={field.type === 'checkbox' ? undefined : field.isRequired}
            fieldId={id}
          >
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
