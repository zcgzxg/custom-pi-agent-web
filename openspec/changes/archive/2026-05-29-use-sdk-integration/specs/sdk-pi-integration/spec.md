## ADDED Requirements

### Requirement: SDK-based Pi Agent integration
The system SHALL use the @earendil-works/pi-coding-agent SDK (AgentSession class) to interact with Pi Agent directly, without spawning CLI subprocesses.

#### Scenario: SDK loads dynamically
- **WHEN** the RealSdkAdapter is first used
- **THEN** the SDK is loaded via dynamic import() and cached for subsequent use

#### Scenario: SDK load failure
- **WHEN** the SDK package is not installed or fails to load
- **THEN** the adapter throws an SDK_NOT_LOADED error with a clear message

### Requirement: Session management via AgentSession
The system SHALL create and manage Pi Agent sessions using createAgentSession() and AgentSession instances.

#### Scenario: Create new session
- **WHEN** createSession() is called
- **THEN** a new AgentSession is created via createAgentSession() and stored in memory

#### Scenario: List sessions
- **WHEN** listSessions() is called
- **THEN** all stored sessions are returned, sorted by updatedAt descending

#### Scenario: Delete session
- **WHEN** deleteSession() is called
- **THEN** the AgentSession is disposed() and removed from memory

### Requirement: Streaming chat via SDK subscription
The system SHALL stream assistant responses by subscribing to AgentSession events using session.subscribe().

#### Scenario: Send user message
- **WHEN** prompt() is called with a message
- **THEN** session.sendUserMessage() is invoked to send the prompt to Pi Agent

#### Scenario: Stream text deltas
- **WHEN** AgentSession emits message_update events with text_delta
- **THEN** the adapter yields RuntimeEvent with type 'text_delta' to the caller

#### Scenario: Stream completion
- **WHEN** the agent turn ends and streaming stops
- **THEN** the adapter yields a RuntimeEvent with type 'complete' including token usage

#### Scenario: Abort streaming
- **WHEN** abort() is called during streaming
- **THEN** session.abort() is invoked and a 'stop' event is yielded

### Requirement: Model management via SDK
The system SHALL retrieve and switch models using the SDK's ModelRegistry and AgentSession.

#### Scenario: Get available models
- **WHEN** getModels() is called
- **THEN** ModelRegistry.getAvailableModels() is used to retrieve the model list

#### Scenario: Switch model
- **WHEN** setModel() is called with a model ID
- **THEN** session.setModel() is invoked with the matching model object
