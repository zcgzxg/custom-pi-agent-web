## ADDED Requirements

### Requirement: Session list management
The system SHALL display available Pi Agent sessions and allow users to create, select, rename when supported, and delete sessions.

#### Scenario: User opens session sidebar
- **WHEN** session data has loaded
- **THEN** the sidebar lists available sessions with enough metadata to identify recent conversations

#### Scenario: User creates a new session
- **WHEN** the user activates new chat
- **THEN** the system creates a new session and makes it the active conversation

#### Scenario: User deletes a session
- **WHEN** the user confirms deletion of a session
- **THEN** the system removes the session from the list and switches away from it if it was active

### Requirement: Session switching and continuation
The system SHALL allow users to switch between sessions and continue conversation history in the selected session.

#### Scenario: User switches session
- **WHEN** the user selects a different session from the sidebar
- **THEN** the system loads that session's messages, stats, selected model state when available, and composer context

#### Scenario: User continues an existing session
- **WHEN** the user sends a prompt in an existing session
- **THEN** the gateway sends the prompt to Pi Agent in the context of that session rather than starting a separate conversation

### Requirement: Session search and empty states
The system SHALL provide usable empty, loading, error, and search states for the session list.

#### Scenario: No sessions exist
- **WHEN** the session list is empty
- **THEN** the system offers a visible way to start a new chat

#### Scenario: User searches sessions
- **WHEN** the user enters text in session search
- **THEN** the system filters the visible session list by matching session title or metadata
