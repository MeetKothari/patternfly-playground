import React, { useState } from 'react';
import { Button, Flex, Gallery, PageSection, Stack, Title, ToolbarItem } from '@patternfly/react-core';
import {
  AppShell,
  type Column,
  ConfirmModal,
  CreatePipelineWizard,
  DataTable,
  DEFAULT_STATUS_MAP,
  describeSchedule,
  DetailDrawer,
  EmptyStateView,
  ErrorState,
  type FieldConfig,
  FieldForm,
  FilterToolbar,
  KeyValueList,
  type FilterSelections,
  type LabelStatus,
  LoadingState,
  type NavLink,
  PageHeader,
  PaginatedTable,
  SimpleForm,
  StatCard,
  StatusLabel,
  TabsPage,
  type TabsPageTab,
  ThemeToggle,
  ToastProvider,
  type UserMenuItem,
  useToast,
} from './components';
import { routeHref, useHashRoute } from './routing';

interface Pipeline {
  id: string;
  name: string;
  owner: string;
  status: 'Active' | 'Paused' | 'Failed';
  runs: number;
  schedule?: string;
}

/** Also the pipeline shown on the Tabs demo page. */
const NIGHTLY_SYNC: Pipeline = {
  id: '1',
  name: 'nightly-sync',
  owner: 'data-team',
  status: 'Active',
  runs: 412,
  schedule: 'Daily at 02:00',
};

const PIPELINES: Pipeline[] = [
  NIGHTLY_SYNC,
  { id: '2', name: 'backfill-2026', owner: 'data-team', status: 'Paused', runs: 37 },
  { id: '3', name: 'metrics-export', owner: 'platform-team', status: 'Failed', runs: 128 },
  { id: '4', name: 'schema-check', owner: 'data-team', status: 'Active', runs: 960, schedule: 'Hourly' },
];

const OWNERS = ['data-team', 'platform-team'];

type AccessRequestField = 'pipeline' | 'contact' | 'access' | 'reason' | 'days' | 'notify';

const ACCESS_REQUEST_FIELDS: FieldConfig<AccessRequestField>[] = [
  { name: 'pipeline', label: 'Pipeline', type: 'select', options: PIPELINES.map((p) => p.name) },
  { name: 'contact', label: 'Contact email', type: 'email', isRequired: true, placeholder: 'user@example.com' },
  { name: 'access', label: 'Access level', type: 'select', options: ['Read', 'Write', 'Admin'] },
  {
    name: 'reason',
    label: 'Reason',
    type: 'textarea',
    helperText: 'Required for Admin access.',
    validate: (value, values) =>
      values.access === 'Admin' && value.trim() === '' ? 'Give a reason for Admin access.' : undefined,
  },
  {
    name: 'days',
    label: 'Access for (days)',
    type: 'number',
    isRequired: true,
    defaultValue: '30',
    min: 1,
    max: 90,
    helperText: 'Between 1 and 90 days.',
  },
  { name: 'notify', label: 'Email me when the request is reviewed', type: 'checkbox' },
];

const STATUSES: Pipeline['status'][] = ['Active', 'Active', 'Paused', 'Active', 'Failed'];

/** 37 generated pipelines, enough to fill several pages on the Paginated table demo. */
const MANY_PIPELINES: Pipeline[] = Array.from({ length: 37 }, (_, i) => ({
  id: `gen-${i + 1}`,
  name: `pipeline-${String(i + 1).padStart(2, '0')}`,
  owner: OWNERS[i % OWNERS.length] ?? 'data-team',
  status: STATUSES[i % STATUSES.length] ?? 'Active',
  runs: (i * 47) % 500,
}));

const FILTER_CATEGORIES = [
  { id: 'status', label: 'Status', options: ['Active', 'Paused', 'Failed'] },
  { id: 'owner', label: 'Owner', options: OWNERS },
];

/** True when the pipeline matches the search text and every category with something checked. */
const matchesFilters = (p: Pipeline, search: string, selections: FilterSelections) => {
  const q = search.trim().toLowerCase();
  if (q && !p.name.toLowerCase().includes(q)) {
    return false;
  }
  return Object.entries(selections).every(
    ([id, values]) => values.length === 0 || values.includes(String(p[id as keyof Pipeline])),
  );
};

const COLUMNS: Column<Pipeline>[] = [
  { key: 'name', label: 'Name', sortable: true },
  { key: 'owner', label: 'Owner', sortable: true },
  { key: 'status', label: 'Status', render: (p) => <StatusLabel status={p.status} isCompact /> },
  { key: 'runs', label: 'Runs', sortable: true },
];

const PIPELINE_TABS: TabsPageTab[] = [
  {
    id: 'overview',
    title: 'Overview',
    content: (
      <KeyValueList
        ariaLabel="Pipeline overview"
        isHorizontal
        items={[
          { label: 'Name', value: NIGHTLY_SYNC.name },
          { label: 'Owner', value: NIGHTLY_SYNC.owner },
          { label: 'Status', value: <StatusLabel status={NIGHTLY_SYNC.status} isCompact /> },
          { label: 'Schedule', value: NIGHTLY_SYNC.schedule },
        ]}
      />
    ),
  },
  {
    id: 'runs',
    title: 'Runs',
    content: (
      <Gallery hasGutter minWidths={{ default: '220px' }}>
        <StatCard title="Total runs" value={NIGHTLY_SYNC.runs} footer="Since created" />
        <StatCard title="Failed runs" value={2} changePct={-50} footer="vs. last week" />
      </Gallery>
    ),
  },
  {
    id: 'settings',
    title: 'Settings',
    content: <EmptyStateView title="No settings yet" message="This tab is a placeholder to show a third panel." />,
  },
];

const LABEL_STATUSES: LabelStatus[] = ['success', 'warning', 'danger', 'info'];

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** The built-in status words, grouped by the label status they map to, for the Status labels demo page. */
const STATUS_WORDS_BY_LABEL = LABEL_STATUSES.map((labelStatus) => ({
  labelStatus,
  words: Object.entries(DEFAULT_STATUS_MAP)
    .filter(([, mapped]) => mapped === labelStatus)
    .map(([word]) => capitalize(word)),
}));

/** What the Confirm dialog demo page is asking about; `undefined` while no dialog is open. */
type ConfirmDemo = 'publish' | 'delete';

interface DemoPage extends NavLink {
  description: string;
}

const USER_MENU_ITEMS: UserMenuItem[] = [
  { id: 'profile', label: 'My profile' },
  { id: 'settings', label: 'Account settings' },
  { id: 'logout', label: 'Log out', isDanger: true, hasDividerBefore: true },
];

const LINKS: DemoPage[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    description: 'StatCard tiles, some with sparklines, in a responsive gallery.',
  },
  {
    id: 'table',
    label: 'Data table',
    description: 'DataTable with search, sorting, row selection with bulk actions and an empty state.',
  },
  {
    id: 'paginated',
    label: 'Paginated table',
    description: 'PaginatedTable: DataTable with paging and a per-page menu, here over 37 generated pipelines.',
  },
  {
    id: 'filters',
    label: 'Filters',
    description: 'FilterToolbar with a search box, checkbox selects and removable filter chips.',
  },
  {
    id: 'drawer',
    label: 'Detail drawer',
    description: 'DetailDrawer: click a table row (or press Enter on it) to see its fields in a KeyValueList.',
  },
  {
    id: 'wizard',
    label: 'Wizard',
    description: 'CreatePipelineWizard: a three-step create flow with per-step validation and a review step.',
  },
  {
    id: 'tabs',
    label: 'Tabs',
    description: 'TabsPage: tabs kept in the URL hash, so each one can be linked to and Back works.',
  },
  {
    id: 'status',
    label: 'Status labels',
    description: 'StatusLabel for every built-in status word, an unknown status (grey) and a custom statusMap entry.',
  },
  {
    id: 'confirm',
    label: 'Confirm dialog',
    description: 'ConfirmModal in its primary and danger variants; the danger one adds a warning icon.',
  },
  { id: 'form', label: 'Form', description: 'SimpleForm with required fields and inline validation.' },
  {
    id: 'field-form',
    label: 'Field form',
    description:
      'FieldForm built from a field config: select, email, textarea, number and checkbox fields, with a custom validator that reads another field.',
  },
  { id: 'empty', label: 'Empty state', description: 'EmptyStateView with a call-to-action button.' },
  { id: 'loading', label: 'Loading', description: 'LoadingState as a spinner, a skeleton table and skeleton cards.' },
  {
    id: 'error',
    label: 'Error state',
    description: 'ErrorState with a retry button that shows a spinner while it retries.',
  },
  { id: 'toasts', label: 'Toasts', description: 'ToastProvider and useToast() for top-right notifications.' },
];

/** Demo app: one page per component so each can be tried in isolation, with the page kept in the URL hash (`#/<page>`). */
export const App: React.FC = () => (
  <ToastProvider>
    <Demo />
  </ToastProvider>
);

const Demo: React.FC = () => {
  const [page, setPage] = useHashRoute(LINKS.map((l) => l.id));
  const [isModalOpen, setModalOpen] = useState(false);
  const [confirming, setConfirming] = useState<ConfirmDemo | undefined>();
  const [isRetrying, setRetrying] = useState(false);
  const [search, setSearch] = useState('');
  const [selections, setSelections] = useState<FilterSelections>({});
  const [selectedId, setSelectedId] = useState<string | undefined>();
  // Bumped after each submit or cancel so the wizard remounts empty.
  const [wizardKey, setWizardKey] = useState(0);
  const selected = PIPELINES.find((p) => p.id === selectedId);
  const filtered = PIPELINES.filter((p) => matchesFilters(p, search, selections));
  const { addToast } = useToast();
  const notify = (title: string) => addToast({ title, variant: 'success' });
  // Pretend retry: spin for a moment, then fail again.
  const retry = () => {
    setRetrying(true);
    setTimeout(() => {
      setRetrying(false);
      addToast({ title: 'Still failing', variant: 'danger', description: 'This demo never recovers.' });
    }, 1500);
  };
  const current = LINKS.find((l) => l.id === page);

  return (
    <AppShell
      appName="PatternFly Playground"
      links={LINKS}
      activeId={page}
      onNavigate={setPage}
      hrefFor={routeHref}
      headerTools={<ThemeToggle />}
      user={{
        userName: 'Alex Doe',
        items: USER_MENU_ITEMS,
        onSelect: (id) => notify(`${USER_MENU_ITEMS.find((i) => i.id === id)?.label} clicked`),
      }}
    >
      <PageSection>
        <PageHeader
          title={current?.label ?? ''}
          description={current?.description}
          breadcrumbs={[{ label: 'Playground', to: routeHref('dashboard') }, { label: current?.label ?? '' }]}
        />
      </PageSection>

      <PageSection>
        {page === 'dashboard' && (
          <Gallery hasGutter minWidths={{ default: '220px' }}>
            <StatCard title="Pipelines" value={PIPELINES.length} footer="Total configured" />
            <StatCard
              title="Runs this week"
              value="1,537"
              changePct={12}
              footer="vs. last week"
              sparkline={[180, 205, 190, 230, 214, 248, 270]}
              sparklineLabel="Daily runs over the last 7 days, trending up"
            />
            <StatCard
              title="Failures"
              value={3}
              changePct={-40}
              footer="vs. last week"
              sparkline={[2, 1, 1, 0, 0, 1, 0]}
              sparklineLabel="Daily failures over the last 7 days, trending down"
            />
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
              <ToolbarItem>
                <Button variant="danger" onClick={() => setModalOpen(true)}>
                  Delete all
                </Button>
              </ToolbarItem>
            }
            isSelectable
            renderBulkActions={(selectedRows, clearSelection) => (
              <ToolbarItem>
                <Button
                  variant="secondary"
                  onClick={() => {
                    notify(`Pretend-paused ${selectedRows.map((p) => p.name).join(', ')}`);
                    clearSelection();
                  }}
                >
                  Pause selected
                </Button>
              </ToolbarItem>
            )}
          />
        )}

        {page === 'paginated' && (
          <PaginatedTable
            ariaLabel="All pipelines"
            columns={COLUMNS}
            rows={MANY_PIPELINES}
            rowKey={(p) => p.id}
            searchKey="name"
          />
        )}

        {page === 'filters' && (
          <>
            <FilterToolbar
              ariaLabel="Pipeline filters"
              searchValue={search}
              onSearchChange={setSearch}
              searchPlaceholder="Search by name"
              categories={FILTER_CATEGORIES}
              selections={selections}
              onSelectionsChange={setSelections}
            />
            {filtered.length === 0 ? (
              <EmptyStateView
                title="No matching pipelines"
                message="Try removing a filter or changing the search."
                actionLabel="Clear all filters"
                onAction={() => {
                  setSearch('');
                  setSelections({});
                }}
              />
            ) : (
              <DataTable ariaLabel="Filtered pipelines" columns={COLUMNS} rows={filtered} rowKey={(p) => p.id} />
            )}
          </>
        )}

        {page === 'drawer' && (
          <DetailDrawer
            isOpen={selected !== undefined}
            title={selected?.name}
            onClose={() => setSelectedId(undefined)}
            details={
              selected && (
                <KeyValueList
                  ariaLabel="Pipeline details"
                  isCompact
                  items={[
                    { label: 'Owner', value: selected.owner },
                    { label: 'Status', value: <StatusLabel status={selected.status} isCompact /> },
                    { label: 'Runs', value: selected.runs },
                    { label: 'Schedule', value: selected.schedule },
                  ]}
                />
              )
            }
          >
            <DataTable
              ariaLabel="Pipelines with details"
              columns={COLUMNS}
              rows={PIPELINES}
              rowKey={(p) => p.id}
              onRowClick={(p) => setSelectedId(p.id)}
              selectedRowKey={selectedId}
            />
          </DetailDrawer>
        )}

        {page === 'wizard' && (
          <CreatePipelineWizard
            key={wizardKey}
            owners={OWNERS}
            onSubmit={(d) => {
              notify(`Created ${d.name} (${describeSchedule(d)})`);
              setWizardKey((k) => k + 1);
            }}
            onCancel={() => setWizardKey((k) => k + 1)}
          />
        )}

        {page === 'tabs' && <TabsPage ariaLabel="Pipeline sections" tabs={PIPELINE_TABS} hashPrefix="/tabs/" />}

        {page === 'status' && (
          <Stack hasGutter>
            {STATUS_WORDS_BY_LABEL.map(({ labelStatus, words }) => (
              <Stack key={labelStatus}>
                <Title headingLevel="h2" size="md">
                  {capitalize(labelStatus)}
                </Title>
                <Flex spaceItems={{ default: 'spaceItemsSm' }}>
                  {words.map((word) => (
                    <StatusLabel key={word} status={word} />
                  ))}
                </Flex>
              </Stack>
            ))}
            <Stack>
              <Title headingLevel="h2" size="md">
                Unknown and custom
              </Title>
              <Flex spaceItems={{ default: 'spaceItemsSm' }}>
                <StatusLabel status="Draft" />
                <StatusLabel status="Archived" statusMap={{ archived: 'info' }} />
                <StatusLabel status="Failed" isCompact />
              </Flex>
            </Stack>
          </Stack>
        )}

        {page === 'confirm' && (
          <Flex>
            <Button variant="primary" onClick={() => setConfirming('publish')}>
              Publish pipeline
            </Button>
            <Button variant="danger" onClick={() => setConfirming('delete')}>
              Delete pipeline
            </Button>
          </Flex>
        )}

        {page === 'form' && (
          <SimpleForm
            roles={['Viewer', 'Editor', 'Admin']}
            onSubmit={(v) => notify(`Saved ${v.name} as ${v.role}`)}
            onCancel={() => setPage('dashboard')}
          />
        )}

        {page === 'field-form' && (
          <FieldForm
            fields={ACCESS_REQUEST_FIELDS}
            idPrefix="access-request"
            submitLabel="Request access"
            onSubmit={(v) =>
              notify(
                `Requested ${v.access} access to ${v.pipeline} for ${v.days} days${v.notify === 'true' ? ' (you will be emailed)' : ''}`,
              )
            }
            onCancel={() => setPage('dashboard')}
          />
        )}

        {page === 'empty' && (
          <EmptyStateView
            title="No pipelines yet"
            message="Create your first pipeline to start syncing data."
            actionLabel="Create pipeline"
            onAction={() => notify('Create clicked')}
          />
        )}

        {page === 'loading' && (
          <Stack hasGutter>
            <Title headingLevel="h2">Spinner</Title>
            <LoadingState label="Loading page" />
            <Title headingLevel="h2">Table skeleton</Title>
            <LoadingState variant="table" label="Loading pipelines" rows={4} columns={4} />
            <Title headingLevel="h2">Card skeletons</Title>
            <Gallery hasGutter minWidths={{ default: '220px' }}>
              <LoadingState variant="card" label="Loading pipeline count" />
              <LoadingState variant="card" label="Loading weekly runs" />
              <LoadingState variant="card" label="Loading failures" />
            </Gallery>
          </Stack>
        )}

        {page === 'error' && (
          <ErrorState
            title="Pipelines failed to load"
            message="The pipelines service did not respond. Try again in a moment."
            onRetry={retry}
            isRetrying={isRetrying}
          />
        )}

        {page === 'toasts' && (
          <Flex>
            <Button variant="secondary" onClick={() => notify('Pipeline saved')}>
              Success toast
            </Button>
            <Button
              variant="secondary"
              onClick={() =>
                addToast({
                  title: 'Run failed',
                  variant: 'danger',
                  description: 'metrics-export stopped at step 3. This one stays until closed.',
                  timeout: false,
                })
              }
            >
              Danger toast (sticky)
            </Button>
            <Button
              variant="secondary"
              onClick={() => addToast({ title: 'Sync is queued', description: 'It starts in about a minute.' })}
            >
              Info toast
            </Button>
          </Flex>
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
          notify('Pretend-deleted everything');
        }}
        onCancel={() => setModalOpen(false)}
      />

      <ConfirmModal
        isOpen={confirming === 'publish'}
        title="Publish nightly-sync?"
        message="Its next run will use the new version. Nothing is actually published in this demo."
        confirmLabel="Publish"
        onConfirm={() => {
          setConfirming(undefined);
          notify('Pretend-published nightly-sync');
        }}
        onCancel={() => setConfirming(undefined)}
      />

      <ConfirmModal
        isOpen={confirming === 'delete'}
        title="Delete nightly-sync?"
        message="Its run history goes with it. Nothing is actually deleted in this demo."
        confirmLabel="Delete"
        variant="danger"
        onConfirm={() => {
          setConfirming(undefined);
          notify('Pretend-deleted nightly-sync');
        }}
        onCancel={() => setConfirming(undefined)}
      />
    </AppShell>
  );
};
