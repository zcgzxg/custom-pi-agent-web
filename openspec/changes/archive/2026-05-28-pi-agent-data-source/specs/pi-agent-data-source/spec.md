## MODIFIED Requirements

### Requirement: Model list data source
The system SHALL retrieve the model list exclusively from Pi Agent through the backend gateway API, eliminating all hardcoded model data at every layer.

#### Scenario: Frontend fetches model list on mount
- **WHEN** the frontend initializes or refreshes the model list
- **THEN** it SHALL call `/api/models` endpoint
- **AND** it SHALL use the response data as the single source of truth
- **AND** it SHALL NOT use any hardcoded default models

#### Scenario: Backend provides model list
- **WHEN** the backend receives a request for `/api/models`
- **THEN** it SHALL delegate to the Pi Adapter's `getModels()` method
- **AND** it SHALL return the models exactly as provided by Pi Agent

#### Scenario: Mock adapter provides models
- **WHEN** the MockPiAdapter's `getModels()` is called
- **THEN** it SHALL read model configuration from `server/config/mock-data.json` or environment variables
- **AND** it SHALL NOT contain hardcoded model arrays in the source code

## MODIFIED Requirements

### Requirement: Session list data source
The system SHALL retrieve the session list exclusively from Pi Agent through the backend gateway API, eliminating all hardcoded session data at every layer.

#### Scenario: Frontend fetches session list on mount
- **WHEN** the frontend initializes or refreshes the session list
- **THEN** it SHALL call `/api/sessions` endpoint
- **AND** it SHALL use the response data as the single source of truth
- **AND** it SHALL NOT use any hardcoded default sessions

#### Scenario: Backend provides session list
- **WHEN** the backend receives a request for `/api/sessions`
- **THEN** it SHALL delegate to the Pi Adapter's `listSessions()` method
- **AND** it SHALL return the sessions exactly as provided by Pi Agent

#### Scenario: Store initializes with empty data
- **WHEN** the modelStore or sessionStore initializes
- **THEN** the initial state SHALL be an empty array `[]`
- **AND** it SHALL wait for API response before populating the data
- **AND** it SHALL NOT contain any hardcoded seed data
