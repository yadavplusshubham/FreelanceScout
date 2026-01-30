## 2025-05-22 - Dynamic ARIA labels for stateful buttons
**Learning:** For stateful icon-only buttons like theme toggles or shortlist buttons, dynamic ARIA labels (e.g., "Switch to dark mode" vs "Switch to light mode") provide much better context for assistive technology users than static labels.
**Action:** Always implement dynamic `aria-label` attributes that reflect the *next* action or the *current* state change for such buttons.
