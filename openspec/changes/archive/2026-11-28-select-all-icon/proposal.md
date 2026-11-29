## Why

Ruling T-80 gave the selection bar an X (Cancel), "N selected", a text "Select all" button, an icon-only trash (Delete) and a filled Edit. On a 360px phone the text button takes the room "N selected" needs, so "3 SELECTED" is cut off with an ellipsis.

## What Changes

- "Select all" in the selection bar becomes an icon-only 48px button with the accessible name "Select all", styled like the trash button (borderless, ink). The icon is the Material "select_all" glyph (a dashed square around a solid one), added as an aria-hidden inline SVG to the app's icon set. "done_all" (two checks) was the other candidate; it was not chosen because the "Select cards" button and the selected-card mark already use a check, so a double check would read as "select" again rather than "all".
- With the room this frees, "N selected" fits on one line with no ellipsis at 360px wide for the counts the phone test showed (3 cards).
- What "Select all" does is unchanged: it selects every card the current search and filters show.

## Capabilities

### Modified Capabilities

- `collection-list`: the requirement "Select several cards and change them together" says "Select all" is an icon-only button and adds a 360px scenario for the bar.

## Out of scope

- The other bar buttons (X, trash, Edit), their order, and the "Select cards" button that starts selection mode.
- Selection behaviour, Select all's scope, bulk edit and bulk delete.
- Shrinking or abbreviating the "N selected" text for very large counts.

## Impact

- `src/app/Icon.tsx` (new `selectAll` path), `src/app/CollectionScreen.tsx` (the selection bar's Select all button), `src/app/app.css` (only if the icon button needs a selection-bar rule), `DESIGN.md` (selection-mode paragraph and icon list).
- Tests: `src/app/bulk-edit.test.tsx`, `e2e/bulk-edit.spec.ts`.
- No data, storage or sync change; no new dependency, so the $0 constraint holds.
