## 1. Tests first (red)

- [x] 1.1 `src/app/bulk-edit.test.tsx`: in a new test (or the "Select all takes the cards the search shows" test), assert the bar's button named "Select all" has empty `textContent`, holds an `svg` with `aria-hidden="true"`, and still selects the 2 cards the search shows. The existing `click("Select all")` calls keep working because they look the button up by name. Verify: `npx vitest run src/app/bulk-edit.test.tsx` fails on the base on the new assertions only.
- [x] 1.2 `e2e/bulk-edit.spec.ts` (already 360x800): add a test that selects 3 rows, checks the bar contains "3 selected", the bar is at most 56px high, the "Select all" button is at least 48 by 48 px, and the `.shown` text is not truncated (`scrollWidth <= clientWidth` on each span of `.selection-bar .shown`). Verify: `npx playwright test e2e/bulk-edit.spec.ts` fails on the base on the truncation check.

## 2. Build

- [x] 2.1 `src/app/Icon.tsx`: add a `selectAll` entry to `PATHS` with the Material "select_all" 24px path (copied from the Material Icons source, not redrawn).
- [x] 2.2 `src/app/CollectionScreen.tsx`: in the selection bar replace `<button onClick={selection.selectAll}>Select all</button>` with `<button className="icon-button" aria-label="Select all" onClick={selection.selectAll}><Icon name="selectAll" /></button>`, the same markup as the trash button. Behaviour unchanged.
- [x] 2.3 `src/app/app.css`: check that `.selection-bar button:not(.primary)` (transparent border) and `.icon-button` already give it the trash button's look; add a rule only if the screenshot shows a difference. Verify 1.1 and 1.2 pass, `npx openspec validate select-all-icon --strict` exits 0, and the repo check passes.

## 3. Docs

- [x] 3.1 `DESIGN.md`: in the selection-mode paragraph change "Select all" to an icon-only "Select all" button (select-all glyph, 48px, ink, like the trash), and add `selectAll` to the icon list in the icon-button paragraph (the list also misses the shipped `trash`, `check` and `close`; add them in the same line).
