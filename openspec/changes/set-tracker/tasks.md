## 1. Domain: set record, completion and CSV parse

- [ ] 1.1 Write `src/domain/sets.test.ts` first from the set-tracker scenarios "Owned base cards count", "Parallels, inserts, wanted cards, other years and other manufacturers do not count", "A number outside the set is ignored", "Import a checklist with players", "Duplicate number in the file", "Empty file", plus the 2,000-row cap and a blank number; verify they fail.
- [ ] 1.2 Add `src/domain/sets.ts`: the `CardSet` type, its zod schema (year as the card schema, manufacturer and set required, size whole 1..2000, checklist rows with non-blank number), `normalizeNumber`, `setNumbers(set)`, `setProgress(cards, sets)` (one pass, owned base cards and wanted cards per D5) and `parseChecklist(text)` (D7); add `sets?: CardSet[]` to `CollectionFile` in `src/domain/card.ts`. Verify `npx vitest run src/domain` passes.

## 2. Storage and sync

- [ ] 2.1 Write the tests first: in `src/sync/merge.test.ts` merge two set lists by id and `updatedAt` with a tombstone; in `src/sync/engine.test.ts` the drive-storage scenarios "Old data file without sets" (no write), "Track a set offline" (pending count +1, then in the file), "Same set edited on two devices", "Set deleted on one device"; in `src/adapters/dexie.test.ts` `putSet` queues a `set:` outbox row and `clear()` empties sets. Verify they fail.
- [ ] 2.2 Make `merge` and `purgeTombstones` in `src/sync/merge.ts` generic over `{ id; updatedAt; deletedAt }` (D4).
- [ ] 2.3 Add `listSets`, `putSet`, `putSetsSynced` to `CollectionStore` in `src/ports/index.ts`; implement them in `src/adapters/dexie.ts` (Dexie version 3 `sets: "id"` in `src/adapters/db.ts`, outbox row `set:<id>` per D3, `clear()` clears sets) and in `InMemoryCollectionStore` in `src/adapters/fakes.ts`.
- [ ] 2.4 In `src/sync/engine.ts` `pullMergePush` and `file()`: merge and purge sets next to cards, store pulled sets with `putSetsSynced` and clear their `set:` outbox rows, include sets in the "same as remote" check (missing list equals empty), write `sets` with the cards (D2, D4). Verify the repo check (`npm run build && npx vitest run --exclude "**/startup*"`) passes.

## 3. Dashboard Sets group and the Track a set sheet

- [ ] 3.1 Write tests first (new `src/app/set-tracker.test.tsx`): dashboard scenarios "Set rows", "No tracked set", "A row opens the set", "Track a set from the dashboard", "Recently added is last" (with a set); set-tracker scenarios "Track a set by size", "Invalid size", "Missing manufacturer", "Same set twice", "Same set name from another manufacturer". Verify they fail.
- [ ] 3.2 Add `src/app/useSets.ts` (list live sets, save, delete as tombstone, refresh after an idle sync, `sync.notifyChange()` after a save, like `useCards`), `src/app/SetSheet.tsx` (Year, Manufacturer, Set, Number of cards, Save set; validation and the duplicate message; edit mode filled in), the Sets group in `src/app/Dashboard.tsx` (ruled table reusing the Top teams markup, rows labelled "year manufacturer set" and sorted year descending then manufacturer then set, `useMemo` on cards and sets, outlined "Track a set"), and the `{ name: "set"; id }` view in `src/app/App.tsx` with back to the dashboard. Verify the 3.1 tests and the repo check (`npm run build && npx vitest run --exclude "**/startup*"`) pass.

## 4. Set screen and a missing number becomes wanted

- [ ] 4.1 Write tests first in `src/app/set-tracker.test.tsx`: "Open a set", "Complete set", "Back to the dashboard", "Edit the size", "Delete a set keeps the cards", "Keep in the delete dialog", "Add a missing number as wanted", "Open the wanted card from its row", "Cancel the add". Verify they fail.
- [ ] 4.2 Add `src/app/SetScreen.tsx` (header block, "N of M owned · K missing", Missing ruled rows with the Wanted tag, "Set complete" box, Delete set with `ConfirmDialog`, Edit set opening `SetSheet`), the `start` prop on `src/app/CardForm.tsx` (D6, seeds the draft so Cancel is not dirty), and the return-to-set routing for the form and detail views plus Android back in `src/app/App.tsx`; styles in `src/app/app.css` from existing classes. Verify the 4.1 tests, `src/app/back-button.test.tsx` and the repo check (`npm run build && npx vitest run --exclude "**/startup*"`) pass.

## 5. Import a checklist

- [ ] 5.1 Write tests first in `src/app/set-tracker.test.tsx`: "Import a checklist with players" through the sheet (a `File` on the hidden input), "Player filled from the checklist", "Remove the checklist", and a refused file leaving the sheet unchanged with the message shown. Verify they fail.
- [ ] 5.2 In `src/app/SetSheet.tsx` add the outlined "Import checklist (CSV)" button with a hidden file input, "Checklist: M cards", read-only Number of cards while a checklist is set, "Remove checklist", and the parse error message; in `src/app/SetScreen.tsx` show the checklist player on Missing rows. Verify the 5.1 tests and the repo check (`npm run build && npx vitest run --exclude "**/startup*"`) pass.

## 6. Docs

- [ ] 6.1 Add a "Sets" paragraph to the Components section of `DESIGN.md` (Sets table, Track a set button, set screen rows, the sheet's checklist line) and mention the Sets table in its Layout paragraph; verify it names only existing tokens.
- [ ] 6.2 Add one line under a "Sets (set-tracker, T-65)" heading in `docs/device-checklist.md`: update every install first; track 2025 Topps "Series 1" by size, add a missing number as wanted, mark it owned and see the count rise; import a CSV from the phone's Downloads through the file picker; see the set on a fresh install after sign-in. Verify the file renders as a checklist item.

## 7. Owner phone check

- [ ] 7.1 Owner runs the docs/device-checklist.md set-tracker line on a dev build of this branch on the phone (file picker opens and imports, rows and dialog look right in light and dark, the set syncs to Drive and survives a reinstall); tick only after it holds.
