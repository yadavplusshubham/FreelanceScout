## 2024-07-30 - Stateful Buttons Need Stateful Labels

**Learning:** Icon-only buttons that change state (e.g., save/unsave, add/remove) are a common accessibility gap. A static `aria-label` like "Save" is insufficient because it doesn't reflect the button's current action when the state changes to "Unsave." This can confuse screen reader users, who won't know the button's new function.

**Action:** For stateful icon-only buttons, I will always implement dynamic `aria-label`s that clearly describe the action the button will perform. For example, instead of a static "Shortlist" label, the label should dynamically change from "Shortlist {item}" to "Remove {item} from shortlist" based on the item's state. This provides clear, context-aware feedback to assistive technologies.
