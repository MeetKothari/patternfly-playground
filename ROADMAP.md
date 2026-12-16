# Roadmap

Small, self-contained steps, done roughly in order. Each one should leave the project building (`npm run build`). Tick an item off (`- [x]`) in the same commit that finishes it, and add new ideas at the bottom.

## Foundations

- [x] Add linter (oxlint, ESLint can't parse TS 7 yet) + Prettier config and `lint` / `format` scripts
- [x] Add Vitest + React Testing Library setup and a `test` script
- [ ] Rendering test for `StatCard`
- [ ] Rendering test for `EmptyStateView`
- [ ] Rendering test for `DataTable` (search, sort, empty state)
- [ ] Rendering test for `ConfirmModal`
- [ ] Rendering test for `SimpleForm` (validation)
- [ ] GitHub Actions workflow: install, lint, test, build on push

## More components

- [ ] `PageHeader`: title, description, breadcrumb and action buttons
- [ ] `StatusLabel`: maps a status string to a colored PatternFly `Label`
- [ ] `ThemeToggle`: light/dark switch using PatternFly's dark theme class
- [ ] `ToastProvider`: alert-group notifications with a `useToast()` hook
- [ ] `LoadingState`: skeleton/spinner placeholder for tables and cards
- [ ] `ErrorState`: error empty state with a retry button
- [ ] `FilterToolbar`: search + select filter + clear-all chips
- [ ] `DetailDrawer`: side drawer that opens with row details
- [ ] `KeyValueList`: description list for showing an item's fields
- [ ] `Wizard` example: three-step create flow
- [ ] `TabsPage`: page layout with tabs synced to the URL hash
- [ ] `PaginatedTable`: `DataTable` variant with pagination

## Upgrades to existing components

- [ ] `DataTable`: row selection with bulk actions
- [ ] `DataTable`: pagination
- [ ] `StatCard`: optional sparkline
- [ ] `AppShell`: user dropdown in the masthead
- [ ] `SimpleForm`: generalize into a field-config driven form

## Demo app and docs

- [ ] Simple hash-based routing in the demo app
- [ ] Demo page for each new component as it lands
- [ ] Usage section in the README for each new component
- [ ] Screenshot of the demo in the README
