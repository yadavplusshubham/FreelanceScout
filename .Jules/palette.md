## 2026-01-31 - [Accessibility & Usability Improvements]
**Learning:** Icon-only buttons (theme toggles, action icons) and modal interfaces often lack essential accessibility features like ARIA labels and visible close mechanisms. Dynamic labels are crucial for stateful buttons.
**Action:** Always check for `aria-label` on icon-only buttons and ensure modals have a clear, visible way to close them. Use `htmlFor`/`id` for all form labels.
