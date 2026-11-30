# Delete Protection — design notes

Source design: Figma file **OMNI small tasks** → page **✨ Delete protection**
(section _“🛡️ Delete protection — simplified flow finalized”_).

No Figma URL was supplied with the task; the file was read from the Figma
Desktop instance that had the page open. Everything below was extracted from
that page (frames, text layers, fills, radii) rather than reconstructed from
screenshots alone.

## Screens in the design

| Flow | Step | Screen                                      | Intent                                                                                           |
| ---- | ---- | ------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| A    | 1    | `Step 1 · Node list`                        | Protected rows carry a lock marker (tooltip on hover); `Delete` stays available in the row menu. |
| A    | 2    | `Step 2 · Confirm: acknowledgment required` | Destructive dialog explains the impact; `Delete node` disabled until the checkbox is ticked.     |
| A    | 3    | `Step 3 · Confirm: ready to delete`         | Checkbox ticked → `Delete node` enabled; Cancel keeps focus by default.                          |
| B    | 1    | `Step 1 · Menu open (protected)`            | Node details: lock next to the title (tooltip), `Delete node` available in the `⋯` menu.         |
| B    | 2–3  | Same dialog as A                            | Deleting a protected node from the details page.                                                 |
| C    | 1    | `Step 1 · Menu open (unprotected)`          | `Enable delete protection` sits between `Drain node` and `Delete node`.                          |
| C    | 2    | `Step 2 · Confirm enabling`                 | Info banner: “The autoscaler won’t remove this node”; explains the effect.                       |
| C    | 3    | `Step 3 · Protection enabled`               | Lock appears next to the title; short snackbar confirms.                                         |
| D    | 1    | `Step 1 · Menu open (protected)`            | `Disable delete protection` sits between `Drain node` and `Delete node`.                         |
| D    | 2    | `Step 2 · Confirm disabling`                | Warning banner: “The autoscaler may remove this node”.                                           |
| D    | 3    | `Step 3 · Protection disabled`              | Lock disappears; short snackbar confirms.                                                        |

## Design decisions recorded in the file

- Protection is **node-level only** — not cluster-wide, not in node templates.
- Today it is set only for **manually provisioned (edge) nodes**; the autoscaler
  does not set it.
- Deleting = deprovisioning. Reassigning nodes to another cluster is future work.
- Why it matters: OCI capacity can take ~4h to come back; a past deletion caused
  customer data loss.
- Dialog = acknowledge + delete. No radios, choice cards or type-to-confirm.
- Delete stays enabled in the row menu; protected nodes get a lock marker.
- Node details manages protection from the `⋯` menu — **no Switch in the header**.
- Enable and Disable both confirm and explain the autoscaler impact.
- Snackbars after Enable / Disable stay short, with no punctuation.
- Snackbar after deletion points to the audit log (events already tracked).
- Unprotected nodes keep today’s standard delete confirmation.
- Out of scope: node templates / autoscaler protection, cluster-wide protection,
  reassigning nodes to another cluster.

## Copy (implemented verbatim)

- `Delete protected node?`
- `This node is protected from deletion` — “Delete protection is on to prevent accidental deletion. Continuing will override it and delete the node. This can’t be undone.”
- `Deleting this node will:` — drain and reschedule; permanently erase any data; release capacity (getting it back can take hours, e.g. ~4h on OCI).
- `I understand this node is delete protected and want to delete it`
- `Enable delete protection?` / `The autoscaler won’t remove this node` / `While delete protection is on:` (extra acknowledgment; can be disabled from the `⋯` menu)
- `Disable delete protection?` / `The autoscaler may remove this node` / `If the autoscaler removes this node, it will:` (same three impact bullets)
- Snackbars: `Delete protection enabled`, `Delete protection disabled`, `Node deleted` + `View audit log`
- Tooltips: `Delete protection is on` (list), `Delete protection is enabled` / `This node cannot be deleted while protection is enabled. To change this setting, use the node actions menu.` (details)

## Visual tokens measured from Figma

| Element                     | Value                                                                                             |
| --------------------------- | ------------------------------------------------------------------------------------------------- |
| Dialog width / radius       | 560px (standard delete: 440px) / 10px                                                             |
| Dialog surface / title      | `#ffffff` / `#051922` (grey-900)                                                                  |
| Warning alert               | bg `#fef6e1` (yellow-50), border `#fad983` (yellow-200), text `#a5541e` (yellow-1100), radius 6px |
| Secondary button            | bg `#e1e7ea` (grey-200), text `#051922`, radius 5px, 32px height                                  |
| Disabled destructive button | bg `#e7ebef`, text `#bac3c8`                                                                      |
| Nav bar                     | `#ffffff`, bottom border `#e1e7ea`, 56px                                                          |
| Sidebar                     | `#fcfcfe` (grey-50), right border `#e1e7ea`                                                       |
| Page background             | `--theme-bg-structural-page` (grey-100)                                                           |

All of the above map onto the vendored design-system tokens
(`src/design-system/tokens/tokens.css`), not to ad-hoc hex values in component
code.

### Dialog internal metrics

Measured from the dialog instances (`1476:134293`, `1476:134806`) and used as
exact targets in the browser walkthrough:

| Region         | Value                                                                                  |
| -------------- | -------------------------------------------------------------------------------------- |
| Dialog         | 560×(418 delete / 380 disable / 356 enable), radius 10px, 1px inset stroke             |
| Header         | 84px tall, padding 16/16/16/24, title 20/28, metadata 24px row (14/22, icon 16px)      |
| Content        | padding 0/24, 16px gaps between alert, impact panel and acknowledgment                 |
| Alert          | 82px tall, padding 12, icon column 20px + 8px gap, title 14/22, body 12/18, radius 6px |
| Impact panel   | 126px (3 items) / 102px (2 items), padding 16, heading 14/22, 6px gaps, items 12/18    |
| Acknowledgment | 22px row: 20px checkbox + 8px gap, label 14/22                                         |
| Footer         | 72px tall, padding 20/24, action gap 12px, buttons 32px high, radius 5px, padding 0/12 |

CSS `border` was replaced with `inset` box shadows for the dialog, alert and
impact panel because the design strokes sit inside the frame box (a plain
border would add 2px per element).

### Node details cards

Measured from `1476:157569` (Resources) and `1476:157585` (Pricing) and asserted
in the browser walkthrough:

| Region         | Value                                                                                                                                                                                                               |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Card shell     | white, radius 10px, no outer stroke; header 46px (padding 12/16, title 14/22 weight 600), 1px `#e1e7ea` divider                                                                                                     |
| Resources card | 305px tall, content padding 16/16/32; 4-up grid with 16px gaps                                                                                                                                                      |
| Resource card  | 259×210 in the design, radius 6px, inset stroke grey-100 (`#f4f6f9`), padding 16, gap 16                                                                                                                            |
| Resource text  | label 12/18 weight 600 grey-900; value 28/36 weight 600; unit 12/18 weight 400 grey-500                                                                                                                             |
| Usage bar      | 8px tall, radius 999: requested `#5294f7`, allocatable `#e1e7ea`, 1px spacer, overhead `#40545d`                                                                                                                    |
| Legend         | 8×8 radius-2 swatches, label 10/12 weight 500 uppercase grey-500, value 12/18 grey-900, 18px rows with 6px gaps                                                                                                     |
| Empty state    | Design-system HexIcon (vendored, size 40, static, `variant="success"`): `#82b4ff` hexagon with the library's `#417ae9` filled check-circle badge (knocked-out check) and its 15% halo layer; caption 12/18 grey-500 |
| Pricing card   | 270px tall; labels 10/12 weight 600 grey-500 with 12px info icons; values 14/22 weight 600 + `/h` 12/18 grey-500                                                                                                    |
| Pricing layout | 24px gaps, 20px arrow between list/effective price, two 1×40 vertical dividers, full-width divider before the empty state                                                                                           |

All colors map to design-system tokens (`blue-400`, `grey-100/200/500/600/900`,
`blue-300`, `blue-500`); no ad-hoc hex values are used in components.

### Node list section ratios

Measured from frame `1476:134241` (node list page) and asserted in the browser
walkthrough:

| Region         | Value                                                                                                                                                                                                                                                                                                              |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Page container | max-width **1920px**, min-width **400px**, width 100%, padding **26px 40px**, centred, flex column, border-box (matches the console page CSS)                                                                                                                                                                      |
| Page rhythm    | 24px between header, filter toolbar, tabs and table card; title 28/36 weight 600                                                                                                                                                                                                                                   |
| Filter row     | 32px tall, 8px gaps: search fills the row, three selects 144px, Filter button 87px; inputs radius 5px                                                                                                                                                                                                              |
| Tabs           | 30px tall, 32px gaps, 14/22 labels (500 inactive, 600 active blue-500), 2px active indicator                                                                                                                                                                                                                       |
| Table card     | radius 10px, header 52px (12/16 padding, 14/22 weight 600 title), 28px view switch, **40px header cells** on `#fcfcfe` with 10/12 weight-600 grey-900 labels, sort arrows on every column and info icons on CPU/MEM/GPU/EPH; 40px rows                                                                             |
| Row controls   | DS checkboxes from the console theme (20px, radius 4, white body, `--theme-border-action-control` grey-300 `#bac3c8` border, `--theme-border-action-control-hover` on hover, `#417ae9` checked / `#2a5cbb` hover, white check), copy icon, globe marker for extended nodes, lock for delete-protected nodes        |
| Table columns  | fixed layout: **checkbox 72 (centered)**, name 170, type 140, managed by 90, offering 118, price 120, CPU 90, MEM 94, GPU 64, EPH 64, status 82, actions 40; the table uses `width:100%` with `min-width:400px` and fills the 1920px-max content column; header and row checkbox share the same centred x-position |

Inputs and selects use the shared `SearchInput` and `SelectField` design-system
components, and the view presets use the DS `ToggleButtonGroup` /
`ToggleButton` (grey-125 track, 2px padding/gaps, 24px white selected chip,
12/18 semibold labels).

Control states from the Figma components:

| Control    | Default                                  | Hover           | Focus/Selected                                   |
| ---------- | ---------------------------------------- | --------------- | ------------------------------------------------ |
| Search     | stroke #e1e7ea, radius 5                 | stroke #bac3c8  | stroke #417ae9 (blue-500)                        |
| Checkbox   | white, stroke grey-300 #bac3c8, radius 4 | stroke grey-400 | checked #417ae9, hover #2a5cbb, 14px white check |
| Table head | 40px, #fcfcfe, 10/12 600 grey-500        | —               | —                                                |

## Design-system Storybook review

Controls and chips were reviewed against the deployed DS Storybook
(`storybook.dev.castai.co`) and corrected:

| Component                          | Match    | Notes                                                                                                                                                                                                                                                       |
| ---------------------------------- | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `StatusChip`                       | new      | Implemented to the DS API: `label`, `color` (success/info/neutral/warning/error), `size` (small 20px / medium 28px / large 32px), `variant` (subtle/strong), `caption`, `loading`, `slots.icon`; used for node statuses (`Ready`, `Draining`, `Not ready`). |
| `Checkbox`                         | fixed    | DS checkboxes have no built-in label and expose only MUI props + `error`/`testId`; the custom `label` prop was removed and rows/header pass `inputProps['aria-label']` instead.                                                                             |
| `ToggleButtonGroup`                | fixed    | Added the documented `allowUnselect` behaviour: `null` changes are filtered unless unselecting is enabled. `size` sm/md/lg and `ToggleButton` `text`/`icon` props already match.                                                                            |
| `Search`, `Select`, `ToggleButton` | verified | Heights, radii, hover and focus states match the DS tokens (`#e1e7ea` default, `#bac3c8` hover, `#417ae9` focus).                                                                                                                                           |
| `HexIcon`                          | verified | Vendored component used with its `success` variant for empty states.                                                                                                                                                                                        |

## Follow-up design clarifications

Two details were confirmed against the linked Figma nodes after the first
review pass:

1. **Node table row menu has two actions only** — `Drain node` and
   `Delete node` ([node 1476:134203](https://www.figma.com/design/YB0ehLGwrVfnzL4K1WDylM/OMNI-small-tasks?node-id=1476-134203)).
   `Enable / Disable delete protection` appear **only** in the node-details
   `⋯` menu, never in a list row.
2. **Node details header lock uses a light multiline tooltip with a caret**
   ([node 1535:275192](https://www.figma.com/design/YB0ehLGwrVfnzL4K1WDylM/OMNI-small-tasks?node-id=1535-275192)):
   254px wide, grey-200 (`#e1e7ea`) surface, grey-700 (`#243b45`) text, 16px
   lock icon, 12px bold title over 12px body, 4px radius and a caret pointing
   at the lock. The compact dark tooltip remains for the list lock marker.

## Implementation assumptions

1. **Design-system package.** `@cast/design-system` is published to Cast’s
   private GCP registry and is not installable here. The prototype vendors the
   generated token CSS verbatim and reimplements the DS component APIs it uses
   (`Button`, `Dialog`, `Banner`, `Chip`, `EntityActions`, `notify`, …) on the
   same MUI 5 foundation and with the same variant names.
2. **Bulk actions.** The design shows the selection column and a table header,
   but every delete-protection journey is single-node. Selection supports
   “Drain nodes” (simulated) and enabling “Delete node” only for a single
   selected row.
3. **Workloads table.** “Bin packing ready” is rendered as `Ready` / `Blocked`
   chips with explanatory tooltips; the design frame only hints at the column
   with placeholder values.
4. **Audit log.** The snackbar links to a minimal audit log page so the journey
   can be completed end to end; the production console already records the
   events.
5. **Dashboard / Network topology tabs.** Rendered as lightweight summaries /
   an explicit “not part of this prototype” panel instead of dead links.
