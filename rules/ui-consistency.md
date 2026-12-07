# Rule: UI & Design System Consistency

Applies to every project that has a frontend / UI.

1. **`DESIGN.md` is the source of truth**: Read root `DESIGN.md` before writing or reviewing any UI code.
2. **Single canonical App Shell**: Every page must reuse the project's shared `AppShell`, `Header`, `Sidebar`, and `Footer`. Creating one-off headers or misaligned page frames is forbidden.
3. **Tokens over magic values**: Use defined color, typography, spacing, and radius tokens from `DESIGN.md`. Do not hardcode arbitrary hex colors or ad-hoc spacing.
4. **Complete UI states**: Every data-driven view or form must implement `default`, `loading`, `empty`, `error`, and `disabled` states.
5. **Responsive & accessible**: Respect breakpoints, keyboard focus states, semantic HTML, and accessible labels defined in `DESIGN.md`.
