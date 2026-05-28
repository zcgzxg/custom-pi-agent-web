## ADDED Requirements

### Requirement: Protected web access
The system SHALL protect the web application and gateway APIs with Basic Auth or an equivalent server session established from Basic Auth credentials.

#### Scenario: Request lacks credentials
- **WHEN** a request for a protected page or API arrives without valid credentials
- **THEN** the system denies access and asks for authentication

#### Scenario: Request has valid credentials
- **WHEN** a request includes valid Basic Auth credentials or a valid server session created from them
- **THEN** the system allows access to the protected resource

### Requirement: Credential configuration
The system SHALL load accepted Basic Auth credentials from environment variables or local configuration outside committed source code.

#### Scenario: Credentials are configured
- **WHEN** the gateway starts with configured username and password values
- **THEN** the system uses those values to validate incoming authentication attempts

#### Scenario: Credentials are missing
- **WHEN** the gateway starts without required auth configuration in a protected mode
- **THEN** the system fails startup or reports a clear configuration error instead of allowing unauthenticated access

### Requirement: Authenticated streaming and uploads
The system SHALL enforce authentication on streaming chat endpoints and attachment upload endpoints.

#### Scenario: Unauthenticated stream request
- **WHEN** an unauthenticated request attempts to open a chat stream
- **THEN** the system rejects the stream before Pi Agent receives a prompt

#### Scenario: Unauthenticated upload request
- **WHEN** an unauthenticated request attempts to upload an attachment
- **THEN** the system rejects the upload before reading or storing file content
