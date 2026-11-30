# Delete Protection — frontend prototype

A locally runnable, presentation-ready prototype of **node-level Delete
Protection** for the Cast AI console. It recreates the flows from the
_OMNI small tasks → Delete protection_ design in the console’s visual language:
the node list, the node details page, the node actions menu, the delete /
enable / disable confirmations, snackbars and the audit log.

No backend is required — all reads and writes go through an in-memory mock API
with simulated latency and failure injection.

## Screens

| Node list                                     | Delete protected node                                         |
| --------------------------------------------- | ------------------------------------------------------------- |
| ![Node list](docs/screenshots/nodes-list.png) | ![Delete dialog](docs/screenshots/delete-dialog-disabled.png) |

| Node details                                       | After deletion                                     |
| -------------------------------------------------- | -------------------------------------------------- |
| ![Node details](docs/screenshots/node-details.png) | ![After delete](docs/screenshots/after-delete.png) |

More screenshots (row menu, enable dialog, audit log, narrow viewport) live in
[`docs/screenshots`](docs/screenshots) and are produced by the browser
walkthrough described under [Validation](#validation).

## Tech stack

Chosen to match **Cast Console Frontend** (`cast-console`):

| Concern            | Choice                                                                                     |
| ------------------ | ------------------------------------------------------------------------------------------ |
| UI                 | React 19.3, MUI 5.18, Emotion 11                                                           |
| Language           | TypeScript 6 (strict)                                                                      |
| Build / dev server | Vite 8                                                                                     |
| Routing            | React Router 6 (nested, `BrowserRouter` + `Routes`)                                        |
| Server state       | TanStack Query 5 (query keys per resource, invalidation on mutation)                       |
| Dialogs            | `mui-modal-provider` (`useModal` + `showModal`), like `useDeleteNodeDialog` in the console |
| Notifications      | `notistack` via a `notify` helper (same API shape as the design system)                    |
| Icons              | Phosphor (`phosphor-react`), the icon set behind `@cast/design-system`                     |
| Tests              | Vitest 4 + React Testing Library                                                           |
| Lint / format      | ESLint 9 flat config, Prettier 2.8 (2 spaces, single quotes, 80 cols)                      |

### Design system reuse

`@cast/design-system` is published to Cast’s private Artifact Registry, so it
cannot be installed in a standalone repository. To stay faithful without
copying the library:

- `src/design-system/tokens/` contains the **generated token CSS from the
  design system** (`tokens.css`, `app-tokens.css`, `typography.css`) — the same
  primitives, semantic light/dark theme variables, radii and type scale.
- `src/design-system/vendor/hex-icon/` contains the design-system **HexIcon**
  and **HexIconContainer** copied verbatim from
  `libs/design-system/src/components/hex-icons` — all eight colour variants,
  the inset-shadow layer and the animation keyframes. Only import paths were
  adapted (Phosphor icons instead of the DS re-export, local ports of
  `useThemeColors` and `mergeSx`), and `HexIcon` exposes the `opacity` prop its
  container already supports.
- `src/design-system/` provides the remaining DS component APIs actually used
  — `Button` (`primary | secondary | ghost | danger | text`), `Dialog`,
  `Banner`, `Chip`, `Checkbox`, `EntityActions`/`EntityAction`, `Tooltip`,
  `Typography` (`P10R … H1` variants), `SurfaceCard`, `SearchInput`,
  `SelectField`, `StatusChip`, `Skeleton`, `EmptyState`, `FailedToLoad`,
  `notify` — on the
  same MUI foundation, reading only DS tokens, with the DS names, variants and
  props. These stay API-compatible implementations because
  `@cast/design-system` resolves to the private registry and its full source
  pulls the chart/table/editor stack (see
  [docs/DESIGN-NOTES.md](docs/DESIGN-NOTES.md)).
- Fonts (Poppins, Bai Jamjuree, Space Mono) and the Cast mark are the assets
  bundled with the console, copied for offline fidelity.

See [docs/DESIGN-NOTES.md](docs/DESIGN-NOTES.md) for the Figma analysis, exact
copy and the complete list of assumptions.

## Prerequisites

- Node.js ≥ 22.12 (developed on Node 26, `.nvmrc` pins 24.13)
- npm ≥ 10 (the repo uses npm; the console monorepo itself uses Yarn/Nx)

## Install and run

```bash
npm install
npm run dev          # http://localhost:3000
```

The app boots on `/clusters/prod-us/nodes`. Use the **Demo** button in the
bottom-right corner to switch scenarios.

## Commands

| Command                  | Purpose                                                 |
| ------------------------ | ------------------------------------------------------- |
| `npm run dev`            | Start the Vite dev server on port 3000                  |
| `npm run build`          | Type-check and build the production bundle into `dist/` |
| `npm run preview`        | Serve the production build on port 4173                 |
| `npm run typecheck`      | `tsc` in strict mode, no emit                           |
| `npm run lint`           | ESLint, zero warnings allowed                           |
| `npm run format:check`   | Prettier check                                          |
| `npm run test`           | Vitest (unit + component tests)                         |
| `npm run test:watch`     | Vitest in watch mode                                    |
| `npm run verify:browser` | Headless-browser walkthrough (needs `npm run dev`)      |
| `npm run validate`       | typecheck → lint → format → tests → build               |

## Implemented flows

Flow letters match the Figma frames (A–D).

**A. Deleting a protected node from the list**
Row `⋯` → `Delete node` → destructive dialog with the protection warning,
impact list and acknowledgment checkbox. `Delete node` is disabled until the
checkbox is ticked, Cancel holds focus by default, the request shows a loading
state, and success removes the row, raises `Node deleted` with a working
`View audit log` link.

**B. Deleting a protected node from node details**
Same dialog from the details-page `⋯` menu; on success the app returns to the
node list.

**C. Enabling delete protection**
Details `⋯` → `Enable delete protection` → confirmation explains the autoscaler
effect → `Enable` → lock appears next to the title, short snackbar
`Delete protection enabled`.

**D. Disabling delete protection**
Details `⋯` → `Disable delete protection` → warning confirmation with the
removal impact → `Disable` → lock disappears, snackbar
`Delete protection disabled`.

**Supporting journeys**

- Standard delete confirmation for **unprotected** nodes (unchanged console
  behaviour).
- Manage protection only from the **node details** `⋯` menu. The node table row
  menu keeps `Drain node` and `Delete node` (per the design), and protected rows
  carry a lock marker with a tooltip.
- **Audit log** page listing protection changes and deletions; reachable from
  the deletion snackbar.
- **Node details**: status, type and spec chips; Overview (resources,
  pricing, workloads), Metadata (labels, taints) and Logs tabs.
- **List**: search, workload / managed-by / status filters, a delete-protection
  filter, sortable columns, column view presets (Default / Utilization /
  Pricing / Metadata), row selection, and an empty state.
- **States**: loading skeletons, request error with retry, inline dialog errors,
  empty cluster, no-results, disabled destructive actions, success snackbars.
- **Theme**: light/dark toggle wired to the design-system’s `data-theme`
  variables; responsive layout down to 390px with keyboard-operable menus,
  dialogs, tabs and tooltips.

## Demo controls (prototype only)

The floating **Demo** button opens:

- **Normal** — 450ms latency.
- **Slow network** — 2.5s latency, useful to show loading states.
- **API failure** — every request fails with 503 (list, details, mutations).
- **Empty cluster** — the node list returns no nodes.
- **Fail delete requests** / **Fail delete protection updates** — one-shot
  failure injection to demonstrate inline dialog errors.
- **Reset demo data** — restores the seeded nodes and audit events.

Mock data and mutations persist to `localStorage`
(`cast-delete-protection-prototype/db/v1`) so a walkthrough survives a reload.

## Project structure

```
src/
  api/                 mock API, fixtures, in-memory DB, demo scenario store
  design-system/       vendored tokens + DS-shaped components
  demo/                prototype-only scenario panel
  features/
    delete-protection/ dialogs, lock marker, copy constants
    nodes/             nodes table, chips, usage cells, actions menu
  hooks/               TanStack Query queries and mutations
  main-layout/         console shell: header, sidebar, page layout
  pages/               Nodes, Node details, Audit log
  test-utils/          test providers
```

## Accessibility

- Skip link, landmarks and a single `h1` per page.
- Dialogs use `aria-labelledby`, trap focus, restore focus and close on
  `Escape`; busy requests block dismissal.
- Menus are MUI menus (arrow keys, `Enter`, `Escape`); tabs implement
  arrow-key navigation with `aria-selected`.
- Lock markers, info icons and disabled bulk actions are focusable and carry
  descriptive accessible names plus tooltips.
- The acknowledgment checkbox is a real checkbox with an associated label.
- Colour pairs come from the design-system tokens; focus rings use
  `--theme-border-focus`; `prefers-reduced-motion` is respected.

## Known limitations and assumptions

- **Not a production feature.** No authentication, organization/cluster
  switching, RBAC/abilities or feature flags. The header’s org/cluster menus
  are static.
- **Design system is reimplemented, not imported** (private registry). Tokens,
  fonts and component APIs are reused; a future integration should swap
  `src/design-system` for `@cast/design-system` once registry access exists.
- **Jotai is not used** — the prototype has no cross-page client state beyond
  the demo panel and theme, which use small external stores. Server state stays
  in TanStack Query as in the console.
- **Figma URL not provided** — the design was read from the open Figma Desktop
  file. The “Bin packing ready” column semantics, and the Dashboard/Network
  topology tabs, are assumptions described in the design notes.
- **Node deletion is immediate** (with simulated latency); the real console
  drains the node first and reports progress asynchronously.
- **Bulk selection** supports draining (simulated) and deleting a single
  selected node; multi-node deletion is out of scope.
- **Node name links** use `RouterLink`, but the header search resets filters
  by navigating with a `?search=` query parameter.
- **Copy-to-clipboard** depends on the browser’s async clipboard API.

## Validation

Run everything locally with:

```bash
npm run validate          # typecheck, lint, format, tests, production build
npm run dev &             # in another terminal
npm run verify:browser    # real-browser walkthrough, writes .artifacts/
```

`verify:browser` drives headless Chrome over the DevTools Protocol (no extra
dependencies), walks all four flows plus the error/empty/loading states, and
writes screenshots and `results.json` to `.artifacts/browser-walkthrough/`. It
needs a Chrome/Chromium binary — set `CHROME_PATH` if it is not in a standard
location.

### Results of the last run

| Command                  | Result                                               |
| ------------------------ | ---------------------------------------------------- |
| `npm install`            | 451 packages installed                               |
| `npm run typecheck`      | passed (strict, no emit)                             |
| `npm run lint`           | passed, 0 warnings/errors                            |
| `npm run format:check`   | passed                                               |
| `npm run test`           | 32/32 tests passed (7 files)                         |
| `npm run build`          | passed — 782.58 kB JS (209.18 kB gzip), 67.10 kB CSS |
| `npm run verify:browser` | 13/13 checks passed, no console errors               |

Browser checks cover: clean list load, lock marker, row menu contents, details
lock, disable flow, enable flow, failed-update error state, delete dialog
gating, deletion + snackbar + audit link, audit log event, empty cluster,
loading skeletons (slow scenario) and the narrow viewport (no page-wide
horizontal scroll; the table scrolls internally).

`npm audit` reports 13 moderate advisories in transitive dependencies of the
MUI 5 line (the version the console uses); resolving them would require a MUI
major upgrade and is out of scope for the prototype.
