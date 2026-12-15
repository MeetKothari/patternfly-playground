# PatternFly Playground

Starter components built on [PatternFly 6](https://www.patternfly.org/) and React, meant to be copied into other projects or tweaked here.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check + production build
```

## Components

All live in `src/components/` and are exported from `src/components/index.ts`.

| Component | What it does |
| --- | --- |
| `AppShell` | Page layout: masthead, collapsible sidebar nav, content area |
| `StatCard` | One big number with an optional up/down trend label |
| `DataTable` | Generic table with search, sortable columns and an empty state |
| `EmptyStateView` | "Nothing here yet" screen with an optional action button |
| `ConfirmModal` | "Are you sure?" dialog, with a `danger` variant for deletes |
| `SimpleForm` | Form with required fields and inline validation |

`src/App.tsx` is a demo with one page per component.

## Quick examples

```tsx
<StatCard title="Runs this week" value="1,537" changePct={12} footer="vs. last week" />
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

## Related

Design decisions for this live in my [ADR repo](https://github.com/MeetKothari/ADR/tree/main/ADRs/front-end).
