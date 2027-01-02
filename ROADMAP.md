# Roadmap

Small, self-contained steps, done roughly in order. Each one should leave the project building (`npm run build`). Tick an item off (`- [x]`) in the same commit that finishes it, and add new ideas at the bottom.

## Foundations

- [x] Add linter (oxlint, ESLint can't parse TS 7 yet) + Prettier config and `lint` / `format` scripts
- [x] Add Vitest + React Testing Library setup and a `test` script
- [x] Rendering test for `StatCard`
- [x] Rendering test for `EmptyStateView`
- [x] Rendering test for `DataTable` (search, sort, empty state)
- [x] Rendering test for `ConfirmModal`
- [x] Rendering test for `SimpleForm` (validation)
- [x] GitHub Actions workflow: install, lint, test, build on push

## More components

- [x] `PageHeader`: title, description, breadcrumb and action buttons
- [x] `StatusLabel`: maps a status string to a colored PatternFly `Label`
- [x] `ThemeToggle`: light/dark switch using PatternFly's dark theme class
- [x] `ToastProvider`: alert-group notifications with a `useToast()` hook
- [x] `LoadingState`: skeleton/spinner placeholder for tables and cards
- [x] `ErrorState`: error empty state with a retry button
- [x] `FilterToolbar`: search + select filter + clear-all chips
- [x] `DetailDrawer`: side drawer that opens with row details
- [x] `KeyValueList`: description list for showing an item's fields
- [x] `Wizard` example: three-step create flow
- [x] `TabsPage`: page layout with tabs synced to the URL hash
- [x] `PaginatedTable`: `DataTable` variant with pagination

## Upgrades to existing components

- [x] `DataTable`: row selection with bulk actions
- [x] `DataTable`: pagination
- [x] `StatCard`: optional sparkline
- [x] `AppShell`: user dropdown in the masthead
- [x] `FieldForm`: field-config driven form (text, email, textarea, select; required and custom validators), with `SimpleForm` rebuilt on it
- [x] `FieldForm`: checkbox and number field types

## Demo app and docs

- [x] Simple hash-based routing in the demo app
- [x] Demo page for each new component as it lands
- [x] Usage section in the README for each new component
- [ ] Screenshot of the demo in the README
