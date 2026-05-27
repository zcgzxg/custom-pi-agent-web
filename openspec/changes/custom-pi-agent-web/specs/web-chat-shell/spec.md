## ADDED Requirements

### Requirement: Authenticated chat shell layout
The system SHALL provide an authenticated React web application shell with a session sidebar, central chat workspace, sticky composer area, and optional controls area that works in dark theme by default.

#### Scenario: Authenticated user opens the app
- **WHEN** an authenticated user navigates to the web client
- **THEN** the system displays the session sidebar, active chat workspace, composer, and top-level model/status controls without requiring additional navigation

#### Scenario: Unauthenticated user opens the app
- **WHEN** a user without valid authentication navigates to a protected route
- **THEN** the system redirects to the login flow or requests Basic Auth credentials before showing chat data

### Requirement: Theme customization
The system SHALL support a dark default theme and allow theme tokens such as background, foreground, border, accent, and muted colors to be customized centrally.

#### Scenario: Dark theme is active
- **WHEN** the app loads with no saved theme preference
- **THEN** the system renders the interface using the dark theme tokens

#### Scenario: Theme tokens change
- **WHEN** theme token values are updated in the theme configuration
- **THEN** shared UI primitives render with the updated colors without changing each component individually

### Requirement: Responsive workspace behavior
The system SHALL adapt the chat shell for desktop and mobile viewports without overlapping controls or hiding the primary composer.

#### Scenario: Desktop viewport
- **WHEN** the viewport has enough horizontal space for navigation and content
- **THEN** the system shows the session sidebar beside the chat workspace

#### Scenario: Mobile viewport
- **WHEN** the viewport is narrow
- **THEN** the system collapses secondary navigation behind a reachable control while keeping the message stream and composer usable
