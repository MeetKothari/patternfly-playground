import React, { useState } from 'react';
import {
  Form,
  FormGroup,
  FormHelperText,
  FormSelect,
  FormSelectOption,
  HelperText,
  HelperTextItem,
  Radio,
  TextInput,
  Wizard,
  WizardHeader,
  WizardStep,
} from '@patternfly/react-core';
import { KeyValueList } from './KeyValueList';

export type PipelineSchedule = 'manual' | 'hourly' | 'daily';

export interface PipelineDraft {
  name: string;
  owner: string;
  schedule: PipelineSchedule;
  /** "HH:MM", only used when `schedule` is "daily". */
  dailyTime: string;
}

interface CreatePipelineWizardProps {
  /** Options for the Owner select. The first one is preselected. */
  owners: string[];
  /** Called from the Review step's Create button with the finished draft. */
  onSubmit: (draft: PipelineDraft) => void;
  /** Called from Cancel and from the header's close button. */
  onCancel: () => void;
  /** Heading shown above the steps. */
  title?: string;
}

const SCHEDULE_OPTIONS: { value: PipelineSchedule; label: string; description: string }[] = [
  { value: 'manual', label: 'Manual', description: 'Only runs when someone starts it.' },
  { value: 'hourly', label: 'Hourly', description: 'Runs at the top of every hour.' },
  { value: 'daily', label: 'Daily', description: 'Runs once a day at the time you pick.' },
];

/** Human-readable schedule, e.g. "Daily at 02:00". */
export const describeSchedule = ({ schedule, dailyTime }: Pick<PipelineDraft, 'schedule' | 'dailyTime'>) =>
  schedule === 'daily' ? `Daily at ${dailyTime}` : SCHEDULE_OPTIONS.find((o) => o.value === schedule)?.label;

/**
 * Three-step create flow (Details, Schedule, Review) on PatternFly's `Wizard`.
 * Next stays disabled until the current step is valid, and later steps can't be
 * reached from the nav before they've been visited. Copy it as a template for
 * other multi-step create flows.
 */
export const CreatePipelineWizard: React.FC<CreatePipelineWizardProps> = ({
  owners,
  onSubmit,
  onCancel,
  title = 'Create pipeline',
}) => {
  const [draft, setDraft] = useState<PipelineDraft>({
    name: '',
    owner: owners[0] ?? '',
    schedule: 'manual',
    dailyTime: '02:00',
  });
  const [nameTouched, setNameTouched] = useState(false);

  const set =
    <K extends keyof PipelineDraft>(field: K) =>
    (value: PipelineDraft[K]) =>
      setDraft((d) => ({ ...d, [field]: value }));

  const isDetailsValid = draft.name.trim() !== '' && draft.owner !== '';
  const isScheduleValid = draft.schedule !== 'daily' || /^\d{2}:\d{2}$/.test(draft.dailyTime);
  const nameError = nameTouched && !draft.name.trim() ? 'Name is required.' : '';

  return (
    <Wizard
      isVisitRequired
      navAriaLabel={`${title} steps`}
      onClose={onCancel}
      onSave={() => onSubmit({ ...draft, name: draft.name.trim() })}
      header={<WizardHeader title={title} onClose={onCancel} closeButtonAriaLabel={`Close ${title}`} />}
    >
      <WizardStep name="Details" id="pipeline-wizard-details" footer={{ isNextDisabled: !isDetailsValid }}>
        <Form onSubmit={(e) => e.preventDefault()}>
          <FormGroup label="Name" isRequired fieldId="pipeline-wizard-name">
            <TextInput
              id="pipeline-wizard-name"
              isRequired
              value={draft.name}
              onChange={(_e, v) => set('name')(v)}
              onBlur={() => setNameTouched(true)}
              validated={nameError ? 'error' : 'default'}
              aria-describedby="pipeline-wizard-name-helper"
            />
            <FormHelperText>
              <HelperText id="pipeline-wizard-name-helper">
                <HelperTextItem variant={nameError ? 'error' : 'default'}>
                  {nameError || 'Lowercase with dashes, e.g. nightly-sync.'}
                </HelperTextItem>
              </HelperText>
            </FormHelperText>
          </FormGroup>
          <FormGroup label="Owner" isRequired fieldId="pipeline-wizard-owner">
            <FormSelect id="pipeline-wizard-owner" value={draft.owner} onChange={(_e, v) => set('owner')(v)}>
              {owners.map((o) => (
                <FormSelectOption key={o} value={o} label={o} />
              ))}
            </FormSelect>
          </FormGroup>
        </Form>
      </WizardStep>

      <WizardStep name="Schedule" id="pipeline-wizard-schedule" footer={{ isNextDisabled: !isScheduleValid }}>
        <Form onSubmit={(e) => e.preventDefault()}>
          <FormGroup label="Run schedule" role="radiogroup" fieldId="pipeline-wizard-schedule-group" isStack>
            {SCHEDULE_OPTIONS.map((o) => (
              <Radio
                key={o.value}
                id={`pipeline-wizard-schedule-${o.value}`}
                name="pipeline-wizard-schedule"
                label={o.label}
                description={o.description}
                isChecked={draft.schedule === o.value}
                onChange={() => set('schedule')(o.value)}
              />
            ))}
          </FormGroup>
          {draft.schedule === 'daily' && (
            <FormGroup label="Time of day" isRequired fieldId="pipeline-wizard-time">
              <TextInput
                id="pipeline-wizard-time"
                type="time"
                isRequired
                value={draft.dailyTime}
                onChange={(_e, v) => set('dailyTime')(v)}
                validated={isScheduleValid ? 'default' : 'error'}
              />
            </FormGroup>
          )}
        </Form>
      </WizardStep>

      <WizardStep name="Review" id="pipeline-wizard-review" footer={{ nextButtonText: 'Create' }}>
        <KeyValueList
          ariaLabel="Pipeline to create"
          isHorizontal
          items={[
            { label: 'Name', value: draft.name.trim() },
            { label: 'Owner', value: draft.owner },
            { label: 'Schedule', value: describeSchedule(draft) },
          ]}
        />
      </WizardStep>
    </Wizard>
  );
};
