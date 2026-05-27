## ADDED Requirements

### Requirement: Slash command and skill suggestions
The system SHALL show inline suggestions for commands and skills when the user types `/` followed by an optional filter in the composer.

#### Scenario: User types slash prefix
- **WHEN** the user types `/mo` in the composer
- **THEN** the system displays matching commands or skills such as model-related entries when available

#### Scenario: User selects a suggestion
- **WHEN** the user selects a command or skill suggestion
- **THEN** the system inserts the configured text or executes the configured action according to that suggestion's metadata

### Requirement: Command discovery integration
The system SHALL populate command and skill suggestions from Pi Agent command discovery where available and augment them with local UI commands.

#### Scenario: Gateway returns Pi commands
- **WHEN** the gateway returns a list of Pi Agent commands or skills
- **THEN** the picker includes those entries with names and descriptions

#### Scenario: Local UI command exists
- **WHEN** a local UI-only command such as model switching or add file is configured
- **THEN** the picker can show and execute that command without requiring Pi Agent to define it

### Requirement: File picker trigger behavior
The system SHALL support file-add suggestions using the same inline picker interaction model as slash commands.

#### Scenario: User opens file picker suggestion
- **WHEN** the user invokes the configured file-add trigger from the composer
- **THEN** the system displays available file-add actions such as upload file, upload image, or paste from clipboard when supported

### Requirement: Picker keyboard interaction
The system SHALL support keyboard navigation for picker suggestions.

#### Scenario: User navigates suggestions by keyboard
- **WHEN** picker suggestions are open and the user presses arrow keys, Enter, or Escape
- **THEN** the system moves selection, confirms the selected item, or closes the picker consistently
