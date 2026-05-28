## ADDED Requirements

### Requirement: Markdown and table rendering
The system SHALL render assistant output as Markdown with GitHub-Flavored Markdown features including tables, task lists, inline code, and fenced code blocks.

#### Scenario: Assistant returns a Markdown table
- **WHEN** an assistant message contains a valid Markdown table
- **THEN** the system renders it as a readable table within the message content area

#### Scenario: Assistant returns a fenced code block
- **WHEN** an assistant message contains a fenced code block with a language hint
- **THEN** the system renders the code block with syntax highlighting and preserves copyable text

### Requirement: Safe HTML rendering
The system SHALL prevent unsafe raw HTML from executing in assistant output.

#### Scenario: Assistant returns script HTML
- **WHEN** an assistant message contains raw HTML with executable script content
- **THEN** the system does not execute the script and either sanitizes or escapes the unsafe content

#### Scenario: Sanitized HTML is enabled
- **WHEN** the renderer is configured to allow sanitized HTML
- **THEN** the system renders only allowed safe elements and attributes

### Requirement: Image output rendering
The system SHALL render image outputs from assistant or tool messages with constrained sizing and accessible metadata when available.

#### Scenario: Assistant returns an image URL
- **WHEN** an assistant message includes an image URL or supported image payload
- **THEN** the system displays the image inside the message without overflowing the chat column

### Requirement: Streaming scroll experience
The system SHALL keep streaming output readable by following new content only when the user is already near the bottom of the message stream.

#### Scenario: User is at bottom during streaming
- **WHEN** the user is near the bottom and new assistant content arrives
- **THEN** the system scrolls to keep the latest content visible

#### Scenario: User scrolls upward during streaming
- **WHEN** the user scrolls away from the bottom while content is still streaming
- **THEN** the system does not force the scroll position downward and provides a way to return to the latest content
