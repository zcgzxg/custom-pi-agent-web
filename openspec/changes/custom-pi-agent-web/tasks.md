## 1. Project Foundation

- [ ] 1.1 Scaffold a Vite React TypeScript application structure with package scripts for dev, build, typecheck, lint, and test.
- [ ] 1.2 Add Tailwind CSS, theme token CSS variables, dark default styling, and shared app styles.
- [ ] 1.3 Add shadcn/Radix-style UI primitives and Lucide icons needed for buttons, dialogs, dropdowns, tooltips, popovers, scroll areas, inputs, and badges.
- [ ] 1.4 Add Zustand and TanStack Query providers with initial store boundaries for app UI, sessions, chat runtime, models, attachments, and auth state.
- [ ] 1.5 Add routing for login and authenticated chat routes, including a default route that opens the chat workspace.

## 2. Backend Gateway and Auth

- [ ] 2.1 Create a Node.js gateway server with health check, config loading, request logging, and typed route registration.
- [ ] 2.2 Add Basic Auth configuration from environment or local config and fail clearly when required credentials are missing.
- [ ] 2.3 Protect page/API/static access as appropriate for the selected server architecture.
- [ ] 2.4 Protect streaming chat and attachment upload endpoints before any Pi Agent prompt or file processing occurs.
- [ ] 2.5 Implement frontend login/logout flow or browser Basic Auth handling with authenticated API requests.

## 3. Pi Agent Runtime Adapter

- [ ] 3.1 Define normalized TypeScript contracts for sessions, messages, runtime events, models, commands, attachments, and token statistics.
- [ ] 3.2 Implement a Pi Agent adapter interface that hides SDK vs RPC mode from browser-facing routes.
- [ ] 3.3 Implement the first concrete Pi adapter for prompt streaming, abort, model list, model switch, command discovery, session list, session creation, session switching, session deletion where supported, and session statistics.
- [ ] 3.4 Expose gateway endpoints or streams for runtime events, model operations, command discovery, session operations, and stats refresh.
- [ ] 3.5 Add adapter-level error mapping so Pi Agent failures become stable frontend error states.

## 4. Chat Shell and Sessions

- [ ] 4.1 Build the authenticated app shell with session sidebar, main chat column, composer dock, and responsive mobile navigation.
- [ ] 4.2 Implement session list loading, empty state, loading state, error state, and search filtering.
- [ ] 4.3 Implement new session, select session, delete session, and active-session continuation behavior.
- [ ] 4.4 Implement model selector UI with available model loading, selected model display, pinned/frequent model affordance if data is available, and switch handling.
- [ ] 4.5 Implement token usage display for the active session or latest completed turn.

## 5. Composer and Streaming Chat

- [ ] 5.1 Build an OpenAI-like composer with auto-resizing textarea, send button, stop button, disabled/loading states, and keyboard submit behavior.
- [ ] 5.2 Wire prompt submission to the runtime stream and append user/assistant messages to the active session.
- [ ] 5.3 Handle streamed text deltas in order and mark messages complete, stopped, or failed based on runtime events.
- [ ] 5.4 Implement abort behavior that stops the active run and preserves partial assistant output with a stopped state.
- [ ] 5.5 Implement sticky-scroll behavior that follows streaming output only when the user is near the bottom and exposes a return-to-bottom control.

## 6. Rich Message Rendering

- [ ] 6.1 Add a RichMessage renderer using Markdown and GFM plugins for paragraphs, lists, tables, links, inline code, and fenced code blocks.
- [ ] 6.2 Add syntax-highlighted code block rendering with copy controls and stable dark-theme styling.
- [ ] 6.3 Add safe HTML handling that escapes raw HTML by default or sanitizes it when explicitly enabled.
- [ ] 6.4 Add image output rendering with constrained layout, loading/error states, and accessible alt metadata when available.
- [ ] 6.5 Add message action controls such as copy text and retry/regenerate if supported by the runtime contract.

## 7. Attachments

- [ ] 7.1 Define attachment draft, upload, ready, failed, and removed states in the frontend model.
- [ ] 7.2 Implement composer attachment entry points for file picker button, drag-and-drop, paste image, and inline file-add picker action.
- [ ] 7.3 Implement attachment preview chips/cards with image thumbnails, filename, size, progress/error state, and remove action.
- [ ] 7.4 Add gateway upload or conversion handling for image attachments and return data compatible with the Pi adapter.
- [ ] 7.5 Add attachment type and size validation with visible error states for unsupported files.
- [ ] 7.6 Include ready attachments with outgoing prompts and clear sent drafts after successful submission.

## 8. Command, Skill, and File Picker

- [ ] 8.1 Implement a composer trigger parser that detects slash prefixes such as `/mo` and maintains the active filter range.
- [ ] 8.2 Load command and skill suggestions from the gateway and merge local UI commands such as model switch and add file.
- [ ] 8.3 Build the inline picker popover with grouped suggestions, descriptions, keyboard navigation, mouse selection, empty state, and escape handling.
- [ ] 8.4 Implement command selection behavior for inserting text, executing local actions, or sending selected Pi command metadata.
- [ ] 8.5 Implement file-add suggestions using the same picker interaction model.

## 9. Verification and Hardening

- [ ] 9.1 Add focused unit tests for auth validation, adapter event normalization, trigger parsing, attachment validation, and message rendering safety.
- [ ] 9.2 Add component tests or manual QA coverage for login, session switching, streaming chat, abort, model switching, attachment previews, and picker keyboard behavior.
- [ ] 9.3 Run typecheck, lint, test, and production build successfully.
- [ ] 9.4 Verify the app end-to-end against a real Pi Agent installation with at least one prompt, one model switch, one session switch, one slash command lookup, and one image attachment.
- [ ] 9.5 Document required environment variables, dev commands, Pi integration mode, and known limitations in project documentation.
