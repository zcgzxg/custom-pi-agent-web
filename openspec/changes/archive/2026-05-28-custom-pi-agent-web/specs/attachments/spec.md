## ADDED Requirements

### Requirement: Composer attachment selection
The system SHALL allow users to attach files and images from the composer through file selection, drag-and-drop, paste, or the inline file picker.

#### Scenario: User selects an image file
- **WHEN** the user adds a supported image file to the composer
- **THEN** the system shows the image as a pending attachment preview before the message is sent

#### Scenario: User pastes an image
- **WHEN** the user pastes an image from the clipboard into the composer
- **THEN** the system adds the pasted image as a pending attachment preview

### Requirement: Attachment lifecycle
The system SHALL track attachment status from local selection through upload or conversion, send association, failure, and removal.

#### Scenario: Attachment upload succeeds
- **WHEN** an attachment upload or conversion completes successfully
- **THEN** the system marks the attachment ready and includes its server reference or encoded payload with the outgoing message

#### Scenario: Attachment upload fails
- **WHEN** an attachment upload or conversion fails
- **THEN** the system shows the attachment error and prevents sending that failed attachment as ready content

#### Scenario: User removes attachment
- **WHEN** the user removes a pending attachment before sending
- **THEN** the system excludes that attachment from the outgoing message

### Requirement: Attachment type handling
The system SHALL validate attachment type and size before sending data to the Pi Agent gateway.

#### Scenario: Unsupported file type is selected
- **WHEN** the user selects a file type that is not accepted by the configured attachment policy
- **THEN** the system rejects the file and displays a clear error state

#### Scenario: Image is sent to Pi Agent
- **WHEN** a ready image attachment is included with a prompt
- **THEN** the gateway converts or forwards the image in the format required by the active Pi Agent adapter
