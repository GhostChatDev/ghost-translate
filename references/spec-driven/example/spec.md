# Feature: Saved recipes

**Folder**: `specs/001-saved-recipes/` · **Status**: Ready for plan · **Asked for**: "let people keep recipes they like"

## User stories

### User story 1: Save a recipe (P1)

A cook opens a recipe and taps Save; it appears in their Saved list, and is still there tomorrow.

**Why P1**: it is the whole point; the list is useless without it.

**Independent test**: save a recipe, reload the app, the recipe is in Saved.

**Acceptance scenarios**:

1. **Given** a recipe that is not saved, **When** the cook taps Save, **Then** the button reads Saved and the recipe is at the top of the Saved list
2. **Given** a saved recipe, **When** the app is closed and opened again, **Then** the recipe is still in the Saved list

### User story 2: Remove a saved recipe (P2)

A cook taps Saved on a recipe to take it off the list, and can undo for a few seconds.

**Why P2**: lists grow; without removal the list stops being useful.

**Independent test**: save a recipe, remove it, it is gone; undo brings it back.

**Acceptance scenarios**:

1. **Given** a saved recipe, **When** the cook taps Saved, **Then** it leaves the list and an Undo message shows for 5 seconds
2. **Given** the Undo message, **When** the cook taps Undo, **Then** the recipe is back in the same place

### Edge cases

- No network: saving works and is kept on the device until it can sync.
- The Saved list is empty: it says how to save a recipe instead of showing nothing.

## Requirements

- **FR-001**: The app MUST let a cook save and unsave any recipe from the recipe screen.
- **FR-002**: The app MUST keep saved recipes on the device across restarts, with or without network.
- **FR-003**: The Saved list MUST show the newest first and an empty state with a hint.
- **FR-004**: Removing MUST offer Undo for 5 seconds.

## Success criteria

- **SC-001**: A first-time cook saves a recipe in under 10 seconds without help.
- **SC-002**: No saved recipe is lost across 100 restarts in testing.

## Assumptions

- One cook per device; sharing lists between people is out of scope.
