## Why

The owner wants to see how close he is to finishing a set and which numbers he still needs, and to carry those numbers to a card show. The app has no checklist data. Ruling T-59 (options 1 and 3): the owner types a set's size (cards numbered 1 to N), and can instead import a checklist from a CSV file. The Wanted mark from the wish list (T-64) already gives a missing card a home: it becomes a wanted card.

## What Changes

- New: the owner can track a set. A tracked set is a year, a manufacturer, a set name and a size N (numbers 1 to N), or a checklist imported from a CSV file (one row per card: number, and optionally the player). He adds one with a "Track a set" button on the dashboard, and edits or deletes it from the set's screen. Deleting a set never touches a card.
- New: the dashboard gets a "Sets" stat table (one row per tracked set, "owned / total" at the right) above Recently added, and the "Track a set" button under it.
- New: a set screen shows "N of M owned" and one ruled row per missing number (with the player when the checklist has one). An owned card counts when its year, manufacturer and set match the tracked set, its number is on the set's list, and it is a base card: no parallel and no insert (a subset counts).
- New: tapping a missing number opens the Add card form with year, manufacturer, set, number (and the player from the checklist) filled in and "Wanted" ticked. A missing number that already has a wanted card shows the "Wanted" tag, and tapping it opens that card.
- The Drive data file gains an optional `sets` list. Set definitions sync and merge per set like cards (latest edit wins, deletes carry over). Files without the list load as before. The schema version stays 2.

Out of scope:
- Checklists drafted by Claude (T-59 option 2, not chosen) or downloaded from any site.
- Parallel, insert or subset checklists as separate sets (a set is matched by year, manufacturer and set name only).
- Percent bars, charts, set value, set sorting choices on the dashboard.
- Adding every missing number as wanted in one tap, or exporting the missing list.
- A set filter chip in the collection list that shows set progress, or set progress on the card detail screen.
- Tracking sets from Settings or a new bottom navigation destination.

## Decisions

Owner rulings: T-59 (2026-11-24) picked how a checklist comes in; the rulings of 2026-11-28 settled the rest.

1. **Checklist source (T-59, options 1 and 3).** The owner types the set's size (numbers 1 to N), or imports a CSV checklist instead. In: set-tracker "Track a set", "Import a checklist".
2. **Which owned cards fill a number.** Base cards only: an owned card with no parallel and no insert. A card with a subset counts, since subsets share the base numbering. In: set-tracker "Set completion".
3. **What identifies a set.** Year, manufacturer and set name together, each name matched as the Manufacturer and Set filters match (case and spacing ignored). 2025 Topps "Chrome" and 2025 Bowman "Chrome" are two sets. Manufacturer is required on a tracked set: that is the author's call, not an owner ruling (it follows from the manufacturer being part of the set's identity); the owner can overrule it on the PR. In: set-tracker "Track a set", "Set completion"; dashboard "Sets on the dashboard".
4. **How missing numbers are shown.** One ruled row per missing number (number, the player when the checklist names one, the Wanted tag), the stat-table look the app already uses. In: set-tracker "Set screen".
5. **CSV format.** Column 1 is the card number, column 2 the player (optional); any further column is ignored; a first row whose first cell is "number" or "#" is a header; a cell in double quotes may hold commas. In: set-tracker "Import a checklist".
6. **Where "Track a set" lives.** An outlined button under the dashboard's Sets table, always shown. In: dashboard "Sets on the dashboard".

## Capabilities

### New Capabilities

- `set-tracker`: track a set by size or CSV checklist, the set screen with owned/total and the missing numbers, a missing number becomes a wanted card, edit and delete a set.

### Modified Capabilities

- `dashboard`: the dashboard's group order gains the Sets group before Recently added; new Sets table and "Track a set" button.
- `drive-storage`: the data file holds the set definitions; they sync and merge per set.

## Impact

- Domain: new `src/domain/sets.ts` (the `CardSet` type, its zod schema, number matching, `setProgress`, `parseChecklist`); `src/domain/card.ts` (`CollectionFile.sets?`).
- Storage and sync: `src/ports/index.ts` (`CollectionStore` set methods), `src/adapters/db.ts` (Dexie version 3, `sets` table), `src/adapters/dexie.ts`, `src/adapters/fakes.ts`, `src/sync/merge.ts` (generic over id/updatedAt/deletedAt), `src/sync/engine.ts`.
- UI: new `src/app/SetScreen.tsx`, `src/app/SetSheet.tsx`, `src/app/useSets.ts`; `src/app/Dashboard.tsx`, `src/app/App.tsx` (set view, back handling), `src/app/CardForm.tsx` (start values for a new card), `src/app/app.css`, `DESIGN.md`, `docs/device-checklist.md`.
- No new dependency, no Claude call, no cost. Drive file stays one JSON file.
