import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { PageHeader } from './PageHeader';

describe('PageHeader', () => {
  it('renders the title as the page h1 and the description', () => {
    render(<PageHeader title="Pipelines" description="Everything that syncs data." />);

    expect(screen.getByRole('heading', { level: 1, name: 'Pipelines' })).toBeInTheDocument();
    expect(screen.getByText('Everything that syncs data.')).toBeInTheDocument();
  });

  it('links earlier breadcrumbs and marks the last as the current page', () => {
    render(
      <PageHeader
        title="nightly-sync"
        breadcrumbs={[
          { label: 'Home', to: '#/' },
          { label: 'Pipelines', to: '#/pipelines' },
          { label: 'nightly-sync' },
        ]}
      />,
    );

    expect(screen.getByRole('navigation', { name: 'Breadcrumb' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Pipelines' })).toHaveAttribute('href', '#/pipelines');
    expect(screen.queryByRole('link', { name: 'nightly-sync' })).not.toBeInTheDocument();
    expect(screen.getByText('nightly-sync', { selector: 'li[aria-current="page"]' })).toBeInTheDocument();
  });

  it('omits the breadcrumb when none are given', () => {
    render(<PageHeader title="Pipelines" />);

    expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
  });

  it('renders the actions', () => {
    render(<PageHeader title="Pipelines" actions={<button type="button">Create</button>} />);

    expect(screen.getByRole('button', { name: 'Create' })).toBeInTheDocument();
  });
});
