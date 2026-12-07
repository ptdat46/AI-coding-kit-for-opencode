# DESIGN.md — <Project Name> Design System

> Single source of truth for visual consistency across every page.
> Inspired by Google Stitch & `VoltAgent/awesome-design-md`.
> Reference style (if adapted): `<brand or URL | custom>`

## 1. Visual Theme & Atmosphere
- **Mood**: <e.g., Crisp developer-focused SaaS, calm editorial, high-contrast minimal>
- **Density**: <compact | balanced | spacious>
- **Color Mode**: <light-first | dark-first | dual with CSS variables>

## 2. Color Palette & Semantic Roles
| Semantic Role | Token / Variable | Light Hex | Dark Hex | Usage |
| --- | --- | --- | --- | --- |
| Background Canvas | `--bg-canvas` | `#FFFFFF` | `#0B0C0E` | Main page background |
| Surface / Card | `--bg-surface` | `#F8FAFC` | `#14161A` | Cards, panels, modals |
| Border Subtle | `--border-subtle` | `#E2E8F0` | `#262930` | Dividers, card borders |
| Text Primary | `--text-primary` | `#0F172A` | `#F8FAFC` | Headings, primary copy |
| Text Muted | `--text-muted` | `#64748B` | `#94A3B8` | Captions, metadata |
| Primary Accent | `--accent-primary` | `#2563EB` | `#3B82F6` | Primary CTA, active states |
| Danger | `--status-danger` | `#DC2626` | `#EF4444` | Errors, destructive actions |
| Success | `--status-success` | `#16A34A` | `#22C55E` | Positive status |
| Warning | `--status-warning` | `#D97706` | `#F59E0B` | Warnings |

## 3. Typography Rules
- **Font Sans**: `<e.g., Inter, system-ui, sans-serif>`
- **Font Mono**: `<e.g., JetBrains Mono, monospace>`
- **Type Scale**:
  - Page Title (`h1`): `24px–28px` / weight `600` / line-height `1.25` / tracking `-0.02em`
  - Section Heading (`h2`): `18px–20px` / weight `600` / line-height `1.3`
  - Card Title (`h3`): `15px–16px` / weight `600` / line-height `1.4`
  - Body: `14px` / weight `400` / line-height `1.5`
  - Caption / Label: `12px` / weight `500` / line-height `1.4`

## 4. Component Stylings
- **Buttons**: Primary (filled `--accent-primary`, radius `8px`, height `36px`/`40px`), Secondary (surface + subtle border), Ghost, Danger. Always include `hover`, `focus-visible` ring, and `disabled` states.
- **Inputs & Selects**: Height `36px`/`40px`, radius `8px`, 1px `--border-subtle`, focus ring `--accent-primary`, explicit inline error message below field.
- **Cards**: `--bg-surface`, 1px `--border-subtle`, radius `12px`, padding `16px–24px`.
- **Tables & Lists**: Consistent row height `44px–48px`, sticky header where scrollable, explicit empty state.

## 5. Layout Principles & Shared App Shell Contract (MANDATORY)
- **Canonical Shell**: Every authenticated/app page MUST render inside the single shared `AppShell` (`Header` + `Sidebar` + `MainContent`).
- **Canonical Header**: Fixed height `56px` (or `64px`), sticky top, 1px bottom border, consistent left brand/breadcrumbs and right user/action slot. **Pages are FORBIDDEN from creating custom one-off headers.**
- **Container & Spacing**: Max content width `1200px` (or `1280px`), page horizontal padding `24px` desktop / `16px` mobile. Spacing scale strictly in `4px` increments (`4, 8, 12, 16, 24, 32, 48`).

## 6. Depth & Elevation
- Prefer `1px` crisp borders and subtle surface contrast over heavy drop shadows.
- Elevation levels: `0` (flat canvas), `1` (card), `2` (dropdown/popover), `3` (modal/drawer).

## 7. Do's and Don'ts
- **DO**: Reuse shared `AppShell`, `Header`, `Button`, `Input`, `Card`, `Modal` primitives.
- **DO**: Implement `loading`, `empty`, and `error` states on every data view.
- **DON'T**: Hardcode random hex colors, arbitrary pixel spacings, or duplicate header markup per page.
- **DON'T**: Mix multiple icon libraries or conflicting border radii.

## 8. Responsive Behavior
- Breakpoints: `sm: 640px`, `md: 768px`, `lg: 1024px`, `xl: 1280px`.
- Sidebar collapses to a mobile drawer below `md`.
- Interactive touch targets minimum `40px x 40px` on mobile.

## 9. Agent Prompt Guide (Cheat Sheet for `frontend-dev`)
- Always import layout from `<canonical AppShell path>` and UI primitives from `<canonical UI primitives path>`.
- Check every new page against Section 2 (tokens), Section 5 (shared header/shell), and Section 7 (Do's/Don'ts).
