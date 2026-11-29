## MODIFIED Requirements

### Requirement: Type scale
The system SHALL use these sizes and no others for text: 12 label (uppercase, letter-spaced 0.08em, sans 600, never small-caps variants, which shrink the capitals below 12; the Showing line alone is letter-spaced 0.05em so it fits one line at 360 dp with 5000 cards), 14 body (sans 400, list player name 500), 16 primary button label (sans 600), 18 table number and group heading (slab 700), 28 screen title (slab 700), 32 stat number (slab 700), each in CSS px scaled by the phone's text size setting.

#### Scenario: Sizes on the dashboard
- **WHEN** the dashboard is shown at the default text size
- **THEN** the title computes to 28 px, a stat number to 32 px, a stat label to a computed 12 px in uppercase with normal font-variant-caps, a group heading (Recently added, Top teams) to 18 px in the slab face, a Top teams count to 18 px and a Recently added caption to 12 px

#### Scenario: No stray sizes
- **WHEN** every text element on the dashboard, list, detail, form, Settings and filter sheet is measured at the default text size
- **THEN** each font size is one of 12, 14, 16, 18, 28 or 32 px

#### Scenario: Showing line tracking
- **WHEN** the cards grid shows the Showing line
- **THEN** its letter-spacing computes to 0.05em of 12 px, and it stays on one line at 360 dp with 5000 cards
