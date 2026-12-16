import React, { useState } from 'react';
import { Alert, AlertActionCloseButton, Button, Gallery, Label, PageSection, Title } from '@patternfly/react-core';
import {
  AppShell,
  type Column,
  ConfirmModal,
  DataTable,
  EmptyStateView,
  type NavLink,
  SimpleForm,
  StatCard,
} from './components';

interface Pipeline {
  id: string;
  name: string;
  owner: string;
  status: 'Active' | 'Paused' | 'Failed';
  runs: number;
}

const PIPELINES: Pipeline[] = [
  { id: '1', name: 'nightly-sync', owner: 'data-team', status: 'Active', runs: 412 },
  { id: '2', name: 'backfill-2026', owner: 'data-team', status: 'Paused', runs: 37 },
  { id: '3', name: 'metrics-export', owner: 'platform-team', status: 'Failed', runs: 128 },
  { id: '4', name: 'schema-check', owner: 'data-team', status: 'Active', runs: 960 },
];

const STATUS_COLOR = { Active: 'green', Paused: 'orange', Failed: 'red' } as const;

const COLUMNS: Column<Pipeline>[] = [
  { key: 'name', label: 'Name', sortable: true },
  { key: 'owner', label: 'Owner', sortable: true },
  { key: 'status', label: 'Status', render: (p) => <Label color={STATUS_COLOR[p.status]}>{p.status}</Label> },
  { key: 'runs', label: 'Runs', sortable: true },
];

const LINKS: NavLink[] = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'table', label: 'Data table' },
  { id: 'form', label: 'Form' },
  { id: 'empty', label: 'Empty state' },
];

/** Demo app: one page per component so each can be tried in isolation. */
export const App: React.FC = () => {
  const [page, setPage] = useState('dashboard');
  const [isModalOpen, setModalOpen] = useState(false);
  const [notice, setNotice] = useState('');

  return (
    <AppShell appName="PatternFly Playground" links={LINKS} activeId={page} onNavigate={setPage}>
      <PageSection>
        <Title headingLevel="h1">{LINKS.find((l) => l.id === page)?.label}</Title>
      </PageSection>

      <PageSection>
        {notice && (
          <Alert
            variant="success"
            title={notice}
            actionClose={<AlertActionCloseButton onClose={() => setNotice('')} />}
            style={{ marginBottom: 'var(--pf-t--global--spacer--md)' }}
          />
        )}

        {page === 'dashboard' && (
          <Gallery hasGutter minWidths={{ default: '220px' }}>
            <StatCard title="Pipelines" value={PIPELINES.length} footer="Total configured" />
            <StatCard title="Runs this week" value="1,537" changePct={12} footer="vs. last week" />
            <StatCard title="Failures" value={3} changePct={-40} footer="vs. last week" />
          </Gallery>
        )}

        {page === 'table' && (
          <DataTable
            ariaLabel="Pipelines"
            columns={COLUMNS}
            rows={PIPELINES}
            rowKey={(p) => p.id}
            searchKey="name"
            toolbarItems={
              <Button variant="danger" onClick={() => setModalOpen(true)}>
                Delete all
              </Button>
            }
          />
        )}

        {page === 'form' && (
          <SimpleForm
            roles={['Viewer', 'Editor', 'Admin']}
            onSubmit={(v) => setNotice(`Saved ${v.name} as ${v.role}`)}
            onCancel={() => setPage('dashboard')}
          />
        )}

        {page === 'empty' && (
          <EmptyStateView
            title="No pipelines yet"
            message="Create your first pipeline to start syncing data."
            actionLabel="Create pipeline"
            onAction={() => setNotice('Create clicked')}
          />
        )}
      </PageSection>

      <ConfirmModal
        isOpen={isModalOpen}
        title="Delete all pipelines?"
        message="This is a demo, so nothing is actually deleted."
        confirmLabel="Delete"
        variant="danger"
        onConfirm={() => {
          setModalOpen(false);
          setNotice('Pretend-deleted everything');
        }}
        onCancel={() => setModalOpen(false)}
      />
    </AppShell>
  );
};
