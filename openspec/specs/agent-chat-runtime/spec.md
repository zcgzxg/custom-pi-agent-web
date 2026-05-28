## ADDED Requirements

### Requirement: Pi Agent gateway abstraction
The system SHALL expose browser-facing API contracts for Pi Agent chat operations through a backend gateway that hides whether the implementation uses Pi SDK or Pi RPC mode.

#### Scenario: Frontend sends a prompt
- **WHEN** the frontend submits a message for the active session
- **THEN** the gateway forwards the prompt to Pi Agent and returns or streams normalized runtime events to the browser

#### Scenario: Pi adapter changes
- **WHEN** the gateway changes from SDK integration to RPC integration or from RPC to SDK
- **THEN** the frontend API contract remains unchanged

### Requirement: Streaming assistant response
The system SHALL stream assistant text deltas and runtime status events to the active conversation as Pi Agent produces them.

#### Scenario: Assistant emits text deltas
- **WHEN** Pi Agent emits incremental assistant text
- **THEN** the system appends each delta to the active assistant message in order

#### Scenario: Runtime emits completion
- **WHEN** Pi Agent reports that the turn has ended
- **THEN** the system marks the active assistant message as complete and refreshes available session statistics

### Requirement: Runtime controls
The system SHALL support aborting an active run, switching the active model, retrieving available models, and displaying token usage information.

#### Scenario: User aborts active generation
- **WHEN** the user activates stop while a response is streaming
- **THEN** the gateway sends an abort command to Pi Agent and the UI leaves the partial response visible with a stopped state

#### Scenario: User switches model
- **WHEN** the user selects a different model from the model selector
- **THEN** the gateway applies the selected model for subsequent prompts in the active session

#### Scenario: Token usage updates
- **WHEN** session statistics are available after a turn
- **THEN** the UI displays token usage information for the active session or latest turn
