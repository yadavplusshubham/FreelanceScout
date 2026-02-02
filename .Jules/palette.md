## 2024-03-20 - AuthModal Accessibility and Usability
**Learning:** Modals in this application may lack a visible close button and properly associated form labels, creating barriers for both keyboard/screen reader users and general users.
**Action:** Always verify that modals have a visible close button with an `aria-label` and that form fields use `useId` to link labels and inputs via `htmlFor` and `id`.
