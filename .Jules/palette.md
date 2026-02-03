## 2025-05-14 - [Modal Accessibility and State Sync]
**Learning:** React state initialized with props (e.g., `useState(initialMode)`) doesn't automatically update when the prop changes on subsequent renders. This is especially problematic for modals that are hidden/shown without being unmounted, as they might retain the state from their first appearance.
**Action:** Use a `useEffect` hook to sync state with props when the modal becomes visible, ensuring a consistent user experience every time it opens.

**Learning:** Accessible modals must have a visible close button and handle the Escape key. Relying solely on backdrop clicks for closing is a poor UX pattern that excludes keyboard users and can confuse others.
**Action:** Always include a clearly labeled (`aria-label="Close modal"`) close button and a global keydown listener for the 'Escape' key when implementing custom modals.
