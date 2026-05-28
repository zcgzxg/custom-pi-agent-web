## ADDED Requirements

### Requirement: E2E tests handle async data loading
E2E tests SHALL wait for data to load before making assertions on list content.

#### Scenario: Model list loads asynchronously
- **WHEN** the test navigates to the chat page
- **THEN** it SHALL wait for the /api/models response
- **AND** it SHALL wait for model items to appear in the DOM
- **AND** only then SHALL it assert on model content

#### Scenario: Session list loads asynchronously
- **WHEN** the test navigates to the chat page
- **THEN** it SHALL wait for the /api/sessions response
- **AND** it SHALL handle the case where sessions list is initially empty
- **AND** it SHALL create a session if needed before testing session interactions

### Requirement: E2E tests verify loading states
E2E tests SHALL verify that loading indicators are shown while data is being fetched.

#### Scenario: Model selector shows loading state
- **WHEN** the model selector is opened before models are loaded
- **THEN** the test SHALL verify a loading indicator is visible
- **AND** after loading completes, the test SHALL verify the indicator disappears

#### Scenario: Session list shows loading state
- **WHEN** the page loads
- **THEN** the test SHALL verify the session list shows loading skeleton
- **AND** after loading completes, the test SHALL verify the skeleton is replaced with data or empty state

### Requirement: E2E tests verify empty states
E2E tests SHALL verify that empty states are correctly displayed when no data exists.

#### Scenario: Session list displays empty state
- **WHEN** the session list is empty (no sessions exist)
- **THEN** the test SHALL verify the EmptyState component is rendered
- **AND** the test SHALL verify the empty state displays correct messaging

#### Scenario: Model selector handles empty models gracefully
- **WHEN** the models API returns an empty list
- **THEN** the test SHALL verify the model selector displays "暂无模型" or similar message
- **AND** the selector SHALL remain functional

### Requirement: Backend tests verify MockPiAdapter config loading
Backend unit tests SHALL verify that MockPiAdapter correctly loads data from configuration files.

#### Scenario: MockPiAdapter loads models from config
- **WHEN** the MockPiAdapter.getModels() is called
- **THEN** it SHALL read models from server/config/mock-data.json
- **AND** it SHALL return the configured models

#### Scenario: MockPiAdapter loads commands from config
- **WHEN** the MockPiAdapter.getCommands() is called
- **THEN** it SHALL read commands from server/config/mock-data.json
- **AND** it SHALL return the configured commands

#### Scenario: MockPiAdapter initializes with no sessions
- **WHEN** the MockPiAdapter is initialized
- **THEN** it SHALL start with an empty sessions list
- **AND** sessions SHALL only be created via createSession()
