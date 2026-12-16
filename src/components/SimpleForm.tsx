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
  TextInput,
} from '@patternfly/react-core';

export interface SimpleFormValues {
  name: string;
  email: string;
  role: string;
}

interface SimpleFormProps {
  roles: string[];
  onSubmit: (values: SimpleFormValues) => void;
  onCancel?: () => void;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Small form with required fields and inline validation. Copy it as a starting point for real forms. */
export const SimpleForm: React.FC<SimpleFormProps> = ({ roles, onSubmit, onCancel }) => {
  const [values, setValues] = useState<SimpleFormValues>({ name: '', email: '', role: roles[0] ?? '' });
  const [touched, setTouched] = useState({ name: false, email: false });

  const nameError = touched.name && !values.name.trim() ? 'Name is required.' : '';
  const emailError = touched.email && !EMAIL_RE.test(values.email) ? 'Enter a valid email address.' : '';
  const isValid = values.name.trim() !== '' && EMAIL_RE.test(values.email);

  const set = (field: keyof SimpleFormValues) => (_event: unknown, value: string) =>
    setValues((v) => ({ ...v, [field]: value }));

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setTouched({ name: true, email: true });
    if (isValid) {
      onSubmit(values);
    }
  };

  return (
    <Form onSubmit={handleSubmit} maxWidth="480px">
      <FormGroup label="Name" isRequired fieldId="form-name">
        <TextInput
          id="form-name"
          isRequired
          value={values.name}
          onChange={set('name')}
          onBlur={() => setTouched((t) => ({ ...t, name: true }))}
          validated={nameError ? 'error' : 'default'}
        />
        {nameError && (
          <FormHelperText>
            <HelperText>
              <HelperTextItem variant="error">{nameError}</HelperTextItem>
            </HelperText>
          </FormHelperText>
        )}
      </FormGroup>

      <FormGroup label="Email" isRequired fieldId="form-email">
        <TextInput
          id="form-email"
          type="email"
          isRequired
          value={values.email}
          onChange={set('email')}
          onBlur={() => setTouched((t) => ({ ...t, email: true }))}
          validated={emailError ? 'error' : 'default'}
        />
        {emailError && (
          <FormHelperText>
            <HelperText>
              <HelperTextItem variant="error">{emailError}</HelperTextItem>
            </HelperText>
          </FormHelperText>
        )}
      </FormGroup>

      <FormGroup label="Role" fieldId="form-role">
        <FormSelect id="form-role" value={values.role} onChange={set('role')}>
          {roles.map((r) => (
            <FormSelectOption key={r} value={r} label={r} />
          ))}
        </FormSelect>
      </FormGroup>

      <ActionGroup>
        <Button type="submit" variant="primary">
          Save
        </Button>
        {onCancel && (
          <Button variant="link" onClick={onCancel}>
            Cancel
          </Button>
        )}
      </ActionGroup>
    </Form>
  );
};
