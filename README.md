# PatternFly Playground

[![CI](https://github.com/MeetKothari/patternfly-playground/actions/workflows/ci.yml/badge.svg)](https://github.com/MeetKothari/patternfly-playground/actions/workflows/ci.yml)

Starter components built on [PatternFly 6](https://www.patternfly.org/) and React, meant to be copied into other projects or tweaked here.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check + production build
npm run lint     # oxlint (correctness errors, suspicious warnings, React hooks, jsx-a11y)
npm run format   # Prettier, rewrites files in place
npm run format:check
npm test         # Vitest + React Testing Library, run once
npm run test:watch
npm run check    # typecheck + lint + format check + tests, all at once
```

A pre-commit hook ([simple-git-hooks](https://github.com/toplenboren/simple-git-hooks) + [lint-staged](https://github.com/lint-staged/lint-staged)) runs oxlint and Prettier on staged files. It installs itself on `npm install`.

Linting uses [oxlint](https://oxc.rs/docs/guide/usage/linter) (`.oxlintrc.json`) rather than ESLint, because the project is on TypeScript 7, which typescript-eslint can't parse with yet. Formatting is [Prettier](https://prettier.io/) (`.prettierrc.json`). See [ADR 0002](https://github.com/MeetKothari/ADR/blob/main/ADRs/front-end/0002-lint-with-oxlint-and-prettier.md).

## Components

All live in `src/components/` and are exported from `src/components/index.ts`.

| Component              | What it does                                                     |
| ---------------------- | ---------------------------------------------------------------- |
| `AppShell`             | Page layout: masthead, collapsible sidebar nav, content area     |
| `UserMenu`             | Masthead user dropdown (also via `AppShell`'s `user` prop)       |
| `StatCard`             | One big number with an optional trend label and sparkline        |
| `DataTable`            | Table with search, sorting, pagination, selection, empty state   |
| `PaginatedTable`       | `DataTable` that always paginates (10 rows per page by default)  |
| `EmptyStateView`       | "Nothing here yet" screen with an optional action button         |
| `ConfirmModal`         | "Are you sure?" dialog, with a `danger` variant for deletes      |
| `FieldForm`            | Form built from a field config, with required and custom checks  |
| `SimpleForm`           | Name, email and role form (a fixed `FieldForm`)                  |
| `PageHeader`           | Page title with description, breadcrumb and action buttons       |
| `StatusLabel`          | Status text as a colored label (success, warning, danger, info)  |
| `ThemeToggle`          | Light/dark switch using PatternFly's dark theme class            |
| `ToastProvider`        | Toast notifications in a top-right alert group, via `useToast()` |
| `LoadingState`         | Spinner, or a skeleton table or card, while data loads           |
| `ErrorState`           | Error screen with a danger icon and a retry button               |
| `FilterToolbar`        | Search box, checkbox select filters and removable filter chips   |
| `DetailDrawer`         | Side panel with one item's details, beside a table or list       |
| `KeyValueList`         | An item's fields as label/value pairs (a description list)       |
| `CreatePipelineWizard` | Three-step create flow: details, schedule, review                |
| `TabsPage`             | Optional header plus tabs whose selection lives in the URL hash  |

`src/App.tsx` is a demo with one page per component.

Tests sit next to the code as `*.test.tsx` and run in jsdom. `src/test/setup.ts` adds the jest-dom matchers (`toBeInTheDocument()` and friends) and cleans up between tests.

## Quick examples

```tsx
<StatCard title="Runs this week" value="1,537" changePct={12} footer="vs. last week" />

// Optional sparkline: recent values, oldest first (needs two or more points)
<StatCard
  title="Runs this week"
  value="1,537"
  sparkline={[180, 205, 190, 230, 214, 248, 270]}
  sparklineLabel="Daily runs over the last 7 days"
/>
```

```tsx
<DataTable
  ariaLabel="Pipelines"
  columns={[
    { key: 'name', label: 'Name', sortable: true },
    { key: 'runs', label: 'Runs', sortable: true },
  ]}
  rows={pipelines}
  rowKey={(p) => p.id}
  searchKey="name"
/>
```

Pass `perPage={10}` to paginate: a compact pager sits in the toolbar and a full one under the table, with a per-page menu (`perPageOptions`, default 5/10/20/50). Searching or re-sorting goes back to page 1.

Pass `isSelectable` to add row checkboxes. The header checkbox selects (or clears) every row matching the search, across pages. While rows are selected the toolbar shows an "N selected" count and whatever `renderBulkActions` returns; it gets the selected rows and a function that clears the selection. Ticking a checkbox doesn't trigger `onRowClick`.

```tsx
<DataTable
  ariaLabel="Pipelines"
  columns={columns}
  rows={pipelines}
  rowKey={(p) => p.id}
  isSelectable
  renderBulkActions={(selected, clearSelection) => (
    <ToolbarItem>
      <Button
        variant="secondary"
        onClick={() => {
          pause(selected);
          clearSelection();
        }}
      >
        Pause selected
      </Button>
    </ToolbarItem>
  )}
/>
```

```tsx
<PaginatedTable ariaLabel="All pipelines" columns={columns} rows={pipelines} rowKey={(p) => p.id} searchKey="name" />
```

`PaginatedTable` takes the same props as `DataTable` but always paginates, starting at 10 rows per page (`perPage` changes that).

```tsx
const [isOpen, setOpen] = useState(false);

<>
  <Button variant="danger" onClick={() => setOpen(true)}>
    Delete pipeline
  </Button>
  <ConfirmModal
    isOpen={isOpen}
    title="Delete nightly-sync?"
    message="Its run history goes with it."
    confirmLabel="Delete"
    variant="danger" // red confirm button and a warning icon in the title
    onConfirm={() => {
      setOpen(false);
      remove();
    }}
    onCancel={() => setOpen(false)} // also runs on Escape and the close button
  />
</>;
```

`ConfirmModal` keeps no state of its own: the parent decides when it's open and closes it in both callbacks. The confirm label defaults to "Confirm".

```tsx
<EmptyStateView
  title="No pipelines yet"
  message="Create your first pipeline to start syncing data."
  icon={SearchIcon} // optional, any PatternFly icon; defaults to a cube
  actionLabel="Create pipeline"
  onAction={openWizard}
/>
```

The button only shows when both `actionLabel` and `onAction` are set, so leave them out for a plain message.

```tsx
<SimpleForm roles={['Viewer', 'Editor', 'Admin']} onSubmit={(v) => save(v)} onCancel={close} />
// onSubmit gets { name, email, role }
```

`SimpleForm` is a fixed name / email / role `FieldForm`: name and email are required and the email is checked. Reach for `FieldForm` when you need other fields.

```tsx
<PageHeader
  title="Pipelines"
  description="Everything that syncs data into the warehouse."
  breadcrumbs={[{ label: 'Home', to: '#/' }, { label: 'Pipelines' }]}
  actions={<Button variant="primary">Create pipeline</Button>}
/>
```

```tsx
<StatusLabel status="Failed" />                                   // red, danger icon
<StatusLabel status="Archived" statusMap={{ archived: 'info' }} /> // custom mapping
```

Unknown statuses fall back to a neutral grey label. See `DEFAULT_STATUS_MAP` for the built-in words.

```tsx
<AppShell appName="My app" links={links} activeId={page} onNavigate={setPage} headerTools={<ThemeToggle />}>
```

Pass `user` to put a user dropdown at the far right of the masthead (or render `<UserMenu>` yourself):

```tsx
<AppShell
  appName="My app"
  links={links}
  activeId={page}
  onNavigate={setPage}
  user={{
    userName: 'Alex Doe',
    items: [
      { id: 'profile', label: 'My profile' },
      { id: 'logout', label: 'Log out', isDanger: true, hasDividerBefore: true },
    ],
    onSelect: (id) => (id === 'logout' ? signOut() : setPage(id)),
  }}
>
```

`ThemeToggle` adds or removes `pf-v6-theme-dark` on `<html>`, so every PatternFly component and token follows. The choice is saved in localStorage; with nothing saved it follows the OS `prefers-color-scheme`. Use the `useTheme()` hook if you need the current theme elsewhere. See [ADR 0005](https://github.com/MeetKothari/ADR/blob/main/ADRs/front-end/0005-dark-theme-via-patternfly-class.md).

```tsx
// Once, near the root:
<ToastProvider>
  <App />
</ToastProvider>;

// Anywhere below it:
const { addToast } = useToast();
addToast({ title: 'Pipeline saved', variant: 'success' });
addToast({ title: 'Run failed', variant: 'danger', description: 'Step 3 timed out.', timeout: false });
```

Toasts close themselves after 8 seconds (`defaultTimeout`) unless they set `timeout: false`; PatternFly pauses the countdown while the pointer or focus is on one. Only the newest 4 (`maxVisible`) are shown, with a "Dismiss N older notifications" link for the rest. The group is a live region, so screen readers announce new toasts. State lives in React context, no extra library; see [ADR 0006](https://github.com/MeetKothari/ADR/blob/main/ADRs/front-end/0006-toast-state-in-react-context.md).

```tsx
<LoadingState label="Loading pipelines" />                                // centered spinner
<LoadingState variant="table" label="Loading pipelines" rows={5} columns={4} />
<LoadingState variant="card" label="Loading weekly runs" />               // shaped like a StatCard
```

The skeleton variants are one `role="status"` region with `aria-busy` and the `label` as its name, so screen readers hear one "Loading…" rather than every placeholder block.

```tsx
<ErrorState
  title="Pipelines failed to load"
  message="The pipelines service did not respond. Try again in a moment."
  onRetry={refetch}
  isRetrying={isFetching} // spinner in the button, and it can't be double-clicked
/>
```

Leave out `onRetry` for errors a retry can't fix; the button is hidden then.

```tsx
const [search, setSearch] = useState('');
const [selections, setSelections] = useState<FilterSelections>({});

<FilterToolbar
  searchValue={search}
  onSearchChange={setSearch}
  categories={[
    { id: 'status', label: 'Status', options: ['Active', 'Paused', 'Failed'] },
    { id: 'owner', label: 'Owner', options: ['data-team', 'platform-team'] },
  ]}
  selections={selections} // e.g. { status: ['Failed'] }
  onSelectionsChange={setSelections}
/>;
```

`FilterToolbar` is controlled and doesn't filter anything itself: you get the search text and the checked options per category, and filter your rows however fits. Checked options show as chips grouped by category; "Clear all filters" resets both the chips and the search box. The Filters demo page shows it driving a `DataTable`.

```tsx
const [selectedId, setSelectedId] = useState<string>();
const selected = pipelines.find((p) => p.id === selectedId);

<DetailDrawer
  isOpen={selected !== undefined}
  title={selected?.name}
  onClose={() => setSelectedId(undefined)}
  details={selected && <p>Owner: {selected.owner}</p>}
>
  <DataTable
    ariaLabel="Pipelines"
    columns={columns}
    rows={pipelines}
    rowKey={(p) => p.id}
    onRowClick={(p) => setSelectedId(p.id)}
    selectedRowKey={selectedId}
  />
</DetailDrawer>;
```

`DataTable`'s `onRowClick` makes rows clickable and keyboard-focusable (Enter or Space opens them), and `selectedRowKey` highlights the open one. The drawer overlays the content by default (`isInline` pushes it aside instead), moves focus to its heading when it opens (and back to the row when it closes), and closes with Escape or the close button. On small screens it takes the full width.

```tsx
<KeyValueList
  ariaLabel="Pipeline details"
  isCompact
  items={[
    { label: 'Owner', value: pipeline.owner },
    { label: 'Status', value: <StatusLabel status={pipeline.status} isCompact /> },
    { label: 'Schedule', value: pipeline.schedule }, // "Not set" when empty
  ]}
/>
```

`KeyValueList` renders a PatternFly `DescriptionList`, so it's a real `<dl>` with `<dt>`/`<dd>` pairs. `isHorizontal` puts labels beside values, `columns={2}` splits long lists into two columns from the md breakpoint up, and `emptyText` changes the "Not set" placeholder for null, undefined or empty values (a value of 0 still shows). The Detail drawer demo page uses it for the drawer body.

```tsx
<CreatePipelineWizard
  owners={['data-team', 'platform-team']}
  onSubmit={(draft) => save(draft)} // { name, owner, schedule: 'manual' | 'hourly' | 'daily', dailyTime }
  onCancel={close}
/>
```

`CreatePipelineWizard` is PatternFly's `Wizard` with three steps: Details (required name, owner select), Schedule (radio group, plus a time field for "Daily") and Review (a `KeyValueList` of the choices, with a Create button). Next stays disabled until the current step is valid, and `isVisitRequired` stops the nav from jumping ahead to steps not yet reached. The draft lives in the wizard's own state; remount it (change its `key`) to start over, as the Wizard demo page does after Create or Cancel. `describeSchedule(draft)` turns the schedule into text like "Daily at 02:00". Use it as a template for other multi-step create flows.

```tsx
<TabsPage
  ariaLabel="Pipeline sections"
  header={<PageHeader title="nightly-sync" />}
  tabs={[
    { id: 'overview', title: 'Overview', content: <Overview /> },
    { id: 'runs', title: 'Runs', content: <RunsTable /> },
  ]}
/>
```

`TabsPage` keeps the selected tab in the URL hash (`#runs`), so a tab can be linked to, survives a reload and works with Back and Forward; an unknown hash falls back to the first tab. Panels mount the first time they're opened (`mountOnEnter`). Pass `syncWithHash={false}` when something else owns the hash, or `hashPrefix` when the hash also carries a route: with `hashPrefix="/tabs/"` the hash is `#/tabs/runs`, which is how the demo app uses it. The `useHashTab(ids)` hook behind it is exported too, for tabs-like UI that isn't PatternFly `Tabs`.

```tsx
const fields: FieldConfig<'contact' | 'access' | 'reason' | 'days' | 'notify'>[] = [
  { name: 'contact', label: 'Contact email', type: 'email', isRequired: true },
  { name: 'access', label: 'Access level', type: 'select', options: ['Read', 'Write', 'Admin'] },
  {
    name: 'reason',
    label: 'Reason',
    type: 'textarea',
    validate: (value, values) =>
      values.access === 'Admin' && !value.trim() ? 'Give a reason for Admin access.' : undefined,
  },
  { name: 'days', label: 'Access for (days)', type: 'number', defaultValue: '30', min: 1, max: 90 },
  { name: 'notify', label: 'Email me when reviewed', type: 'checkbox' },
];

<FieldForm fields={fields} submitLabel="Request access" onSubmit={(values) => save(values)} />;
```

`FieldForm` renders one PatternFly `FormGroup` per field config (`text`, `email`, `textarea`, `select`, `number` or `checkbox`) and keeps all values as strings keyed by `name`, so `onSubmit` gets a typed object. A checkbox is `'true'` or `'false'` (required means it must be checked); a number is the typed text, checked against `min`, `max` and whole numbers unless `step` is fractional, so parse it with `Number()`. Errors show inline once a field is blurred, and all at once on submit. Required fields and emails are checked for you; `validate` adds any other rule and sees the other values. Form state is plain `useState` inside the component, with no form library; see [ADR 0007](https://github.com/MeetKothari/ADR/blob/main/ADRs/front-end/0007-config-driven-forms-without-a-form-library.md). `SimpleForm` is now just a fixed field list on top of it.

## Demo app routing

Each demo page has its own URL: `#/table`, `#/wizard`, `#/tabs/runs`. `src/routing.ts` is a tiny hash router with no dependency; the page lives in the hash, so it can be linked to, survives a reload (and static hosting needs no rewrite rules) and works with Back and Forward. Unknown pages fall back to the first one. See [ADR 0008](https://github.com/MeetKothari/ADR/blob/main/ADRs/front-end/0008-hash-routing-without-a-router-library.md).

```tsx
const [page, navigate] = useHashRoute(['dashboard', 'table', 'tabs']);

<AppShell links={links} activeId={page} onNavigate={navigate} hrefFor={routeHref}>
  {page === 'table' && <DataTable /* … */ />}
  {page === 'tabs' && <TabsPage tabs={tabs} ariaLabel="Sections" hashPrefix="/tabs/" />}
</AppShell>;
```

`parseRoute('#/tabs/runs')` gives `{ page: 'tabs', rest: 'runs' }` and `routeHref('table')` gives `#/table`. `AppShell`'s optional `hrefFor` turns the nav items into real links, so a page can be opened in a new tab.

## Related

Design decisions for this live in my [ADR repo](https://github.com/MeetKothari/ADR/tree/main/ADRs/front-end).
