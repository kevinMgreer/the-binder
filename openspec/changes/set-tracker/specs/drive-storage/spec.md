## ADDED Requirements

### Requirement: Tracked sets sync with the collection
The system SHALL keep the tracked sets in the same Drive data file as the cards, as a list beside the card list, each set readable as text (year, manufacturer, set name, number of cards, and the checklist's numbers and players when it has one). The schema version SHALL stay 2. A data file without a set list, from Drive or on the device, SHALL load with no tracked sets and SHALL NOT be rewritten only to add an empty list. Tracked sets SHALL be kept on the device for offline use, a change to a set SHALL count as one pending change in the sync indicator until it is in Drive, and sets SHALL merge between devices per set by last-edited time, a deleted set included, the same way cards merge. Signing out SHALL remove the tracked sets from the device with the cards.

#### Scenario: Old data file without sets
- **GIVEN** a Drive data file with cards and no set list
- **WHEN** the app syncs
- **THEN** every card loads, no set is tracked, and the file is not rewritten because of the missing list

#### Scenario: Track a set offline
- **GIVEN** the device is offline
- **WHEN** the user tracks a set
- **THEN** the sync indicator counts one more pending change, and once online the set is in the Drive data file without user action

#### Scenario: Set restored on a fresh install
- **GIVEN** a tracked set with an imported checklist, synced to Drive
- **WHEN** the app is installed again and the user signs in
- **THEN** the set is tracked again with the same numbers and players

#### Scenario: Same set edited on two devices
- **GIVEN** a tracked set whose size was changed to 360 on the phone and later to 370 on a second device, both offline
- **WHEN** both devices sync
- **THEN** both devices and Drive have the size 370

#### Scenario: Set deleted on one device
- **GIVEN** a set deleted on the phone and not edited on the second device since
- **WHEN** both devices sync
- **THEN** the set is gone from both devices and from Drive, and no card changed
