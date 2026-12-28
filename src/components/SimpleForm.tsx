import React from 'react';
import { type FieldConfig, FieldForm } from './FieldForm';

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

/** Name, email and role form with inline validation. A fixed set of fields on top of `FieldForm`. */
export const SimpleForm: React.FC<SimpleFormProps> = ({ roles, onSubmit, onCancel }) => {
  const fields: FieldConfig<keyof SimpleFormValues>[] = [
    { name: 'name', label: 'Name', isRequired: true },
    { name: 'email', label: 'Email', type: 'email', isRequired: true },
    { name: 'role', label: 'Role', type: 'select', options: roles },
  ];

  return <FieldForm fields={fields} idPrefix="form" onSubmit={onSubmit} onCancel={onCancel} />;
};
