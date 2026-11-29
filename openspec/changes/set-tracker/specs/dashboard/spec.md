## MODIFIED Requirements

### Requirement: The app opens on the dashboard
The system SHALL show the dashboard as the first screen after sign-in, with a header whose one row holds the title, the sync state and Settings, then the stat tiles, then the Top teams group, the Top players group, the Sets group and last the Recently added group; Top teams, Top players and Recently added are shown when they have content, and the Sets group is always shown because it holds the "Track a set" button. Adding a card is done with the Add item of the bottom navigation, the same on the collection list. It SHALL NOT have a Browse collection button: the bottom navigation's Cards destination opens the list.

#### Scenario: Launch
- **WHEN** the signed-in user opens the app
- **THEN** the dashboard is shown, with the sync state in words on the title row and the stat tiles below the header

#### Scenario: No Browse collection button
- **WHEN** the dashboard is shown
- **THEN** no button named "Browse collection" exists, and tapping a tile or the Cards destination of the bottom navigation shows the collection list

#### Scenario: Add from the dashboard
- **WHEN** the user taps Add card (the Add item of the bottom navigation) on the dashboard and saves a card entered by hand
- **THEN** the dashboard is shown again with its counts including the new card, and the new card first in Recently added

#### Scenario: Recently added is last
- **WHEN** the dashboard is shown with cards that have teams and players and one tracked set
- **THEN** the groups appear in the order Top teams, Top players, Sets, Recently added, below the tiles

## ADDED Requirements

### Requirement: Sets on the dashboard
The dashboard SHALL show a "Sets" group: when at least one set is tracked, a ruled stat table with one row per tracked set, newest year first, then by manufacturer and then by set name A to Z, each row a button at least 56 dp high with the year, manufacturer and set name at the left (ellipsis when long) and "owned / total" in the slab face at the right, whose accessible name is "year manufacturer set, owned of total"; then a full-width outlined "Track a set" button of at least 48 dp, shown with or without tracked sets. The owned figure SHALL follow the set-tracker completion rule, so wanted cards never count. Tapping a row SHALL open that set's screen; tapping "Track a set" SHALL open the "Track a set" sheet. The Sets figures SHALL be recomputed only when the cards or the tracked sets change, and the dashboard's 1 second load budget for 5,000 cards SHALL still hold with 20 tracked sets.

#### Scenario: Set rows
- **GIVEN** tracked sets 2024 Topps "Series 1" (3 of 350 owned) and 2025 Bowman "Chrome" (0 of 100 owned)
- **WHEN** the dashboard is shown
- **THEN** the Sets table shows "2025 Bowman Chrome" with "0 / 100" first and "2024 Topps Series 1" with "3 / 350" second, and the first row's accessible name is "2025 Bowman Chrome, 0 of 100"

#### Scenario: No tracked set
- **WHEN** the dashboard is shown and no set is tracked
- **THEN** the Sets heading and the "Track a set" button are shown with no table

#### Scenario: A row opens the set
- **WHEN** the user taps the "2024 Topps Series 1" row
- **THEN** the set screen for 2024 Topps "Series 1" is shown

#### Scenario: Track a set from the dashboard
- **WHEN** the user taps "Track a set" under the Sets group
- **THEN** the "Track a set" sheet opens with Year, Manufacturer, Set and Number of cards empty
