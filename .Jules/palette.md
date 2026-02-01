## 2024-05-22 - [Accessibility Polish]
**Learning:** Placeholders are not a substitute for labels. Even when the UI uses icons and placeholders for a clean look, screen-reader-only labels (`sr-only`) are essential for accessibility. Additionally, modals must always have a visible close button to ensure usability for all users.
**Action:** Always check for `sr-only` labels on icon-only inputs and ensure modals have an explicit close button with an ARIA label.
