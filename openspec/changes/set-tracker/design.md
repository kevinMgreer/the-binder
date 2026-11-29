## Context

See proposal.md for why. Today the Drive data file (`collection.json`) is `{ schemaVersion: 2, updatedAt, cards }` (`CollectionFile` in `src/domain/card.ts`), read without validation by `DriveRemoteStore.readCollection`. The device copy is Dexie (`src/adapters/db.ts`, version 2: `cards`, `outbox` keyed by `cardId`, photo tables, `meta`). `SyncEngine.pullMergePush` (`src/sync/engine.ts`) merges local and remote cards with `merge` (`src/sync/merge.ts`: union by id, latest `updatedAt` wins, tombstones via `deletedAt`, purged after 90 days), skips the write when the merged list equals the remote one, and clears the `outbox` rows it pushed. The Wanted mark (T-64) is `Card.wanted?: boolean`. Filters match the manufacturer and the set name with `key()` in `src/domain/query.ts` (trim, case-insensitive). `Card.manufacturer` is a plain string that may be empty (only player, year and set are required on a card). `CardForm` takes `card?: Card` and treats a given card as an edit. `App.tsx` routes with a `View` union; Android back is handled there.

## Goals / Non-Goals

**Goals:**
- One small set definition record that rides the existing sync path (one file, one outbox, one merge rule).
- Completion computed from the cards on the device, no stored counts.
- A missing number becomes a wanted card through the existing Add form.

**Non-Goals:**
- No change to the Card record or to how cards sync.
- No migration of existing data: files without sets stay valid.
- No new screen in the bottom navigation.

## Decisions

### D1. A set is its own record in the data file
`CardSet = { id, year, manufacturer, set, size, checklist: { number: string; player: string }[] | null, updatedAt, deletedAt }` in new `src/domain/sets.ts`, stored as `CollectionFile.sets?: CardSet[]`. The total is `checklist?.length ?? size`; with a checklist, `size` is kept equal to its length.
Alternatives: (a) a separate `sets.json` in the Drive folder: a second file to find, version and conflict-check, roughly doubling the remote store's file code; (b) a special Card with a marker: pollutes every card query, count and filter. One optional list in the one file is the least code and keeps "one human-readable file". $0: same Drive file, a few KB more.

### D2. Schema version stays 2, the list is optional
Like the Wanted mark, a missing `sets` means none. The engine's "same as remote" check treats a missing list and an empty one as equal, so no rewrite happens only to add `[]`.
Alternative: bump to version 3. Older installs do not check the version, and the engine rewrites any file whose version is not 2, so an older install would then rewrite the file on every start and drop the sets each time. Staying on 2 limits the loss to an older install that pushes a card change (see Risks). $0 either way.

### D3. Sets share the outbox with a `set:` prefix
`CollectionStore` gains `listSets()`, `putSet(set)` (writes the set and an outbox row `{ cardId: "set:" + id, updatedAt }` in one transaction) and `putSetsSynced(sets)`; `clear()` also clears `sets`. Dexie version 3 adds `sets: "id"`. The pending count, `clearPending` and the sync indicator then cover sets with no change. In `pullMergePush`, set rows pulled from remote clear their own `set:` outbox rows, as cards do.
Alternatives: a second outbox table (a second pending count to add up and clear) or a dirty flag in `meta` (loses per-set merge). Card ids are UUIDs, so the prefix cannot collide. $0.

### D4. One merge rule for cards and sets
`merge` and `purgeTombstones` become generic over `{ id; updatedAt; deletedAt }`; the tie-break already compares JSON, so it works for sets unchanged. The engine merges `local sets` with `remoteData.file.sets ?? []` next to the cards and writes both.
Alternative: whole-list last-writer-wins for sets: two devices tracking different sets would lose one. $0.

### D5. Completion is computed, never stored
`setProgress(cards, sets)` in `src/domain/sets.ts` makes one pass over the cards: for each owned base card (`!wanted && !parallel && !insert`; `subset` is not checked, so subset cards count), key `year|key(manufacturer)|key(set)` to a set of normalised numbers (the owner's ruling: a set is year + manufacturer + set name); wanted cards go to a second map (number to card id) for the Wanted tag. Each set then reads its numbers against the map. Number normalisation: trim, drop a leading `#`, lower-case, and strip leading zeros from an all-digit number. The dashboard calls it in a `useMemo` on `[cards, sets]`, separate from `collectionStats`, so the tile memo test is untouched. 5,000 cards and 20 sets is one pass plus 20 x 2,000 lookups at worst.
Alternative: store owned counts on the set: goes stale on every card edit and sync. $0.

### D6. Prefilled Add form, not a new form
`CardForm` gets an optional `start?: Partial<Pick<Card, "player" | "year" | "manufacturer" | "set" | "cardNumber" | "wanted">>` used only when `card` is absent; it seeds the draft, so the form is not dirty until the user types and Cancel leaves at once. `App.tsx` gets `{ name: "set"; id }` and lets the form and detail views return to it (their `from` widens to a return target that can name a set id). Back from the set screen goes to the dashboard.
Alternative: a separate "quick wanted" sheet: duplicates validation, the duplicate check and photos. $0.

### D7. CSV read in the WebView, parsed in the domain
"Import checklist (CSV)" is an outlined button that clicks a hidden `<input type="file" accept=".csv,text/csv,text/plain">`; the file is read with `File.text()`. `parseChecklist(text)` in `src/domain/sets.ts` returns the rows or the first error (`{ line, message }`), following the set-tracker spec (header, quotes, blank lines, duplicates, 2,000 cap). The parse is a small hand-written splitter (double quotes may wrap a cell with commas; a doubled quote inside is one quote; cells are trimmed; lines split on LF with a trailing CR dropped, so CRLF files read the same).
Alternatives: a CSV library (a dependency for 20 lines), or a Capacitor file-picker plugin (a native dependency; Capacitor's WebView already serves file inputs through the Android file chooser). $0.

### D8. Look
The Sets table reuses the Top teams/Top players ruled table markup and CSS (name left, Slab count right). The set screen reuses the card detail header block (`header.detail-head`), the ruled stat-table rows, the existing Tag for "Wanted", the empty-state keyline box, `ConfirmDialog` for Delete, and the Delete/Edit action-row pair. The Track/Edit sheet uses `Sheet` and `Field` (Year, Manufacturer, Set, Number of cards). A set's label everywhere is "year manufacturer set". DESIGN.md gains a "Sets" component paragraph. No new token.

## Risks / Trade-offs

- [An older install that pushes a card change writes the file without `sets`, dropping them] → One phone; updates are offered in the app. The device checklist line asks to update every install before tracking a set. The sets also stay on the newer device and come back with its next push, since its local copy still holds them and merge is a union.
- [The Android WebView file chooser may not open from a hidden file input on this phone] → Covered by the owner phone check; fallback is a native picker plugin in a follow-up.
- [The CSV from a checklist site may use semicolons or another encoding] → The error names the line; the owner can re-save as CSV. Not handled further.
- [A large checklist in the data file] → Capped at 2,000 rows, about 80 KB at worst.
- [Cards saved with an empty or differently spelled manufacturer ("Topps Inc.") never count toward a set] → By the ruling, manufacturer is part of the set's identity. The owner finds them with the Manufacturer filter and fixes them. No alias list.
- [Card numbers with letters ("US-3") never match a size-only set] → By design: size-only sets are numbers 1 to N; such sets need a checklist.

## Migration Plan

No data migration. Dexie version 3 only adds a table. Rollback: an older build ignores `sets` (see the first risk); deleting every set leaves tombstones that purge after 90 days.
