## Purpose

Lets the owner track how complete a card set is: he defines a set by its size or an imported checklist, sees how many of its numbers he owns, sees which numbers are missing, and turns a missing number into a wanted card.

## ADDED Requirements

### Requirement: Track a set
The system SHALL let the user track a set with a year, a manufacturer, a set name and a number of cards N, the cards then being numbered 1 to N. A set is identified by its year, manufacturer and set name together, and is shown as "year manufacturer set" (for example "2025 Topps Series 1"). The "Track a set" sheet SHALL hold the fields Year, Manufacturer, Set and Number of cards, the "Import checklist (CSV)" button, and a Save set button. Year SHALL follow the card form's year rule, Manufacturer and Set SHALL be required, and Number of cards SHALL be a whole number from 1 to 2000; a field that fails SHALL show its message and the set SHALL NOT be saved. A set whose year, manufacturer and set name all match another tracked set (not the one being edited, not a deleted one; case and spacing ignored) SHALL NOT be saved, with the message "You already track this set". The set screen SHALL offer Edit set, which opens the same sheet filled in, and Delete set, which asks in a centred dialog with Keep focused; deleting a set SHALL remove only the set, never a card. Saving, editing or deleting a set SHALL record its last-edited time and queue it for sync.

#### Scenario: Track a set by size
- **WHEN** the user taps "Track a set", enters year 2025, manufacturer "Topps", set "Series 1" and 350 cards, and taps Save set
- **THEN** the dashboard's Sets table shows a row "2025 Topps Series 1" with "0 / 350" when no matching card is owned

#### Scenario: Invalid size
- **WHEN** the user enters 0 or 2001 as the number of cards and taps Save set
- **THEN** the set is not saved and the Number of cards field shows its message

#### Scenario: Missing manufacturer
- **WHEN** the user enters year 2025, set "Series 1" and 350 cards, leaves Manufacturer empty and taps Save set
- **THEN** the set is not saved and the Manufacturer field shows its message

#### Scenario: Same set twice
- **GIVEN** a tracked set 2025 Topps "Series 1"
- **WHEN** the user tracks year 2025, manufacturer " topps " and set "series 1 " again
- **THEN** the set is not saved and the sheet shows "You already track this set"

#### Scenario: Same set name from another manufacturer
- **GIVEN** a tracked set 2025 Topps "Chrome"
- **WHEN** the user tracks year 2025, manufacturer "Bowman" and set "Chrome"
- **THEN** the set is saved and the Sets table shows both "2025 Bowman Chrome" and "2025 Topps Chrome"

#### Scenario: Rename onto another tracked set
- **GIVEN** tracked sets 2025 Topps "Series 1" and 2025 Topps "Series 2"
- **WHEN** the user opens 2025 Topps "Series 2", taps Edit set, changes the set to "series 1" and taps Save set
- **THEN** the set is not saved, the sheet shows "You already track this set", and both sets are unchanged

#### Scenario: Edit the size
- **GIVEN** a tracked set 2025 Topps "Series 1" with 350 cards
- **WHEN** the user opens it, taps Edit set, changes the number to 360 and saves
- **THEN** the set screen reads "of 360" and numbers 351 to 360 are listed as missing

#### Scenario: Delete a set keeps the cards
- **GIVEN** a tracked set 2025 Topps "Series 1" and 12 owned cards from it
- **WHEN** the user opens the set, taps Delete set and confirms
- **THEN** the set is gone from the dashboard and the 12 cards are still in the collection

#### Scenario: Keep in the delete dialog
- **WHEN** the user taps Delete set and then Keep, the scrim or Android back
- **THEN** the dialog closes and the set is unchanged

### Requirement: Import a checklist
The "Track a set" and "Edit set" sheets SHALL offer "Import checklist (CSV)", which opens the system file picker for one CSV file. Each line of the file SHALL be one card: the first cell its card number, the second cell (optional) its player; lines MAY end in LF or CRLF, each cell SHALL be trimmed of surrounding spaces, further cells SHALL be ignored, blank lines skipped, and a first line whose first cell is "number" or "#" (case ignored) SHALL be read as a header. A cell in double quotes MAY hold commas, and a doubled double quote inside it SHALL be read as one double quote. After a good import the sheet SHALL show "Checklist: M cards" and a "Remove checklist" button, and Number of cards SHALL show M and not be editable; the checklist's numbers, in file order, SHALL then be the set's numbers in place of 1 to N. A file with no card, with a blank number, with the same number twice (case and spacing ignored) or with more than 2000 cards SHALL be refused with a message naming the problem (and the line, where there is one), and the set SHALL stay as it was. "Remove checklist" SHALL return the set to numbers 1 to N with Number of cards editable again.

#### Scenario: Import a checklist with players
- **GIVEN** a CSV file with the lines `number,player`, `1,Shohei Ohtani`, `2,"Judge, Aaron"` and `US-3,Elly De La Cruz`
- **WHEN** the user imports it while tracking 2025 Topps "Update" and saves
- **THEN** the set has 3 cards, its numbers are 1, 2 and US-3, and the set screen lists number 2 with the player "Judge, Aaron"

#### Scenario: Duplicate number in the file
- **WHEN** the user imports a CSV file in which number 12 appears on lines 13 and 40
- **THEN** the import is refused with a message naming number 12 and line 40, and the set is unchanged

#### Scenario: Empty file
- **WHEN** the user imports a CSV file with only a header line
- **THEN** the import is refused with "No cards found in the file"

#### Scenario: Remove the checklist
- **GIVEN** a set with an imported checklist of 3 cards
- **WHEN** the user taps Edit set, Remove checklist, enters 5 cards and saves
- **THEN** the set's numbers are 1 to 5 and no player names are shown

### Requirement: Set completion
Only base cards SHALL count toward a set. An owned card SHALL count toward a tracked set when its year equals the set's year, its manufacturer and its set name each match the set's with case and spacing ignored (as the Manufacturer and Set filters match), it has no parallel and no insert, and its card number is one of the set's numbers. A card with a subset SHALL count like any other base card, since subsets share the base numbering. Card numbers SHALL match with surrounding spaces, a leading "#" and case ignored, and a number made only of digits SHALL match the same number written with leading zeros. Each number SHALL count once, however many cards or copies fill it. Wanted cards SHALL NOT count. The set's total SHALL be N, or the checklist's card count when it has one; a card whose number is not one of the set's numbers SHALL be ignored.

#### Scenario: Owned base cards count
- **GIVEN** a tracked set 2025 Topps "Series 1" of 10 cards, and owned cards from 2025 "topps" "series 1" numbered "1", "#2", "003" and "3", and one numbered "4" with the subset "Rookie Debut"
- **WHEN** the set is shown
- **THEN** it reads 4 of 10 owned and the missing numbers are 5 to 10

#### Scenario: Parallels, inserts, wanted cards, other years and other manufacturers do not count
- **GIVEN** a tracked set 2025 Topps "Series 1" of 10 cards, an owned 2025 Topps "Series 1" number 5 with parallel "Gold", an owned 2025 Topps "Series 1" number 6 with insert "Stars of MLB", a wanted 2025 Topps "Series 1" number 7, an owned 2024 Topps "Series 1" number 8, and an owned 2025 Panini "Series 1" number 9
- **WHEN** the set is shown
- **THEN** it reads 0 of 10 owned and numbers 5, 6, 7, 8 and 9 are listed as missing

#### Scenario: A number outside the set is ignored
- **GIVEN** a tracked set 2025 Topps "Series 1" of 10 cards and an owned 2025 Topps "Series 1" card numbered "11"
- **WHEN** the set is shown
- **THEN** it reads 0 of 10 owned

### Requirement: Set screen
Tapping a row of the dashboard's Sets table SHALL open the set screen: a header block with the year, manufacturer and set name as the title and one muted line "N of M owned · K missing", a 1 px rule, then a "Missing" group as a ruled stat table with one row per missing number in the set's order (numbers 1 to N ascending, or the checklist's file order), each row at least 56 dp high with the number in the slab face at the left and the checklist's player, when there is one, after it; then the action row with Delete set (danger outlined) at the left and Edit set (filled) at the right, equal in width. With no number missing, the Missing group SHALL be replaced by a keyline box reading "Set complete". Android back SHALL return to the dashboard, and, like the card detail and settings screens, the set screen SHALL NOT show an on-screen Back button. The screen SHALL be drawn from the design tokens in both themes, with no text link.

#### Scenario: Open a set
- **GIVEN** a tracked set 2025 Topps "Series 1" of 5 cards and owned base cards numbered 1 and 3
- **WHEN** the user taps the "2025 Topps Series 1" row on the dashboard
- **THEN** the set screen shows "2025 Topps Series 1", "2 of 5 owned · 3 missing", and Missing rows 2, 4 and 5 in that order

#### Scenario: Complete set
- **GIVEN** a tracked set of 2 cards with both numbers owned
- **WHEN** the user opens it
- **THEN** the screen shows "2 of 2 owned · 0 missing" and "Set complete", and no Missing rows

#### Scenario: Back to the dashboard
- **GIVEN** the set screen is shown, with no button named Back
- **WHEN** the user presses Android back
- **THEN** the dashboard is shown

### Requirement: A missing number becomes a wanted card
Each Missing row SHALL be a button. When no wanted card fills the number (by the completion rule, with wanted cards in place of owned), tapping the row SHALL open the Add card form for a new card with Year, Manufacturer, Set and Card number filled from the set and the row, Player filled from the checklist when it names one, and "Wanted (I don't have it yet)" ticked; its accessible name SHALL be "Add number X as wanted". Saving SHALL return to the set screen, where the row then shows the "Wanted" tag; Cancel and Android back SHALL return to the set screen without a card. When a wanted card fills the number, the row SHALL show the "Wanted" tag at its right and tapping it SHALL open that card's detail screen, from which back returns to the set screen. When the user marks that card as owned, the number SHALL count as owned and leave the Missing list.

#### Scenario: Add a missing number as wanted
- **GIVEN** a tracked set 2025 Topps "Series 1" of 5 cards with number 4 missing and no wanted card for it
- **WHEN** the user taps "Add number 4 as wanted", types the player "Hank Aaron" and saves
- **THEN** a wanted card 2025 Topps "Series 1" number "4" for "Hank Aaron" is saved, the set screen is shown again, and row 4 shows the "Wanted" tag and still counts as missing

#### Scenario: Player filled from the checklist
- **GIVEN** a set with an imported checklist whose number 2 names "Aaron Judge"
- **WHEN** the user taps the missing row 2
- **THEN** the form shows Player "Aaron Judge", the set's Manufacturer and Set, Card number "2" and the Wanted box ticked

#### Scenario: Open the wanted card from its row
- **GIVEN** row 4 of a set shows the "Wanted" tag
- **WHEN** the user taps it and then taps "Mark as owned"
- **THEN** after going back to the set screen, number 4 is no longer missing and the owned count is one higher

#### Scenario: Cancel the add
- **WHEN** the user taps a missing row and then Cancel on the form, with nothing typed
- **THEN** the set screen is shown and no card was added
