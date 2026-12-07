# UI Spec: <Feature Title>
- Run ID: `<run-id>`
- Design System: `DESIGN.md`

## 1. Shell & Primitives to Reuse
- Layout Shell: `<AppShell / Header / Sidebar>` (no custom header)
- Existing UI Primitives: `<Button, Input, Card, Table, Modal, Toast...>`
- New Shared Primitive Needed (if any): `<name + why>`

## 2. Screen Layout & Hierarchy
- Route(s): `<e.g., /invoices/:id>`
- Layout structure: <top summary bar, main content grid, action area>

## 3. Interactive States (Mandatory)
- **Default**: <what renders with data>
- **Loading**: <skeleton / spinner placement>
- **Empty**: <empty state message + CTA>
- **Error**: <inline alert / retry action>
- **Disabled / Submitting**: <button lock + feedback>

## 4. Responsive & Accessibility
- Mobile (`< 768px`): <stacking, drawer, overflow behavior>
- Accessibility: <keyboard focus order, ARIA labels, contrast>
