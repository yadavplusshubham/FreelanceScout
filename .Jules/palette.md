## 2025-05-14 - [AuthModal Accessibility and Entry Point Fix]
**Learning:** Modals in this application were missing basic accessibility features like `role="dialog"`, `aria-modal="true"`, and `Escape` key listeners. Adding a visible close button significantly improves discoverability for mouse users who may not realize the backdrop is clickable.
**Action:** Always implement full WAI-ARIA modal patterns and include a visible close button with an `aria-label`.

## 2025-05-14 - [Missing Entry Point in index.html]
**Learning:** The application was failing to mount because the `<script type="module" src="/index.tsx"></script>` tag was missing from `index.html`. This resulted in a blank page despite a "successful" build.
**Action:** Verify the React entry point is correctly linked in `index.html` before concluding a task.
