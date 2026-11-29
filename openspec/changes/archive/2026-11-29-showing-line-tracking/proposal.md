## Why

The Showing line must stay on one line at 360 dp with 5000 cards (T-82). That needs 0.05em tracking on that line, but the Type scale says every 12 px label is letter-spaced 0.08em. The owner ruled (T-88) on a tracking exception for the Showing line only.

## What Changes

- The Type scale records one exception: the Showing line uses 0.05em tracking.
- DESIGN.md Label entry says the same.

## Impact

- Spec: app-theme (Type scale). The code is already in the branch (`.shown` in `src/app/app.css`).
