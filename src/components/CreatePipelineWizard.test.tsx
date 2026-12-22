import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { CreatePipelineWizard, describeSchedule, type PipelineDraft } from './CreatePipelineWizard';

const renderWizard = () => {
  const onSubmit = vi.fn<(draft: PipelineDraft) => void>();
  const onCancel = vi.fn<() => void>();
  render(<CreatePipelineWizard owners={['data-team', 'platform-team']} onSubmit={onSubmit} onCancel={onCancel} />);
  return { onSubmit, onCancel };
};

const next = () => screen.getByRole('button', { name: 'Next' });

describe('CreatePipelineWizard', () => {
  it('keeps Next disabled until a name is entered, and shows an error after blur', async () => {
    renderWizard();

    expect(next()).toBeDisabled();
    await userEvent.click(screen.getByRole('textbox', { name: /Name/ }));
    await userEvent.tab();
    expect(screen.getByText('Name is required.')).toBeInTheDocument();

    await userEvent.type(screen.getByRole('textbox', { name: /Name/ }), 'nightly-sync');
    expect(next()).toBeEnabled();
  });

  it('walks through all three steps and submits the draft', async () => {
    const { onSubmit } = renderWizard();

    await userEvent.type(screen.getByRole('textbox', { name: /Name/ }), '  nightly-sync ');
    await userEvent.selectOptions(screen.getByRole('combobox', { name: /Owner/ }), 'platform-team');
    await userEvent.click(next());

    await userEvent.click(screen.getByRole('radio', { name: /Daily/ }));
    expect(screen.getByLabelText(/Time of day/)).toHaveValue('02:00');
    await userEvent.click(next());

    expect(screen.getByText('Daily at 02:00')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Create' }));

    expect(onSubmit).toHaveBeenCalledWith({
      name: 'nightly-sync',
      owner: 'platform-team',
      schedule: 'daily',
      dailyTime: '02:00',
    });
  });

  it('calls onCancel from the Cancel link and the header close button', async () => {
    const { onCancel } = renderWizard();

    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    await userEvent.click(screen.getByRole('button', { name: 'Close Create pipeline' }));

    expect(onCancel).toHaveBeenCalledTimes(2);
  });

  it('describes schedules in plain words', () => {
    expect(describeSchedule({ schedule: 'hourly', dailyTime: '02:00' })).toBe('Hourly');
    expect(describeSchedule({ schedule: 'daily', dailyTime: '06:30' })).toBe('Daily at 06:30');
  });
});
