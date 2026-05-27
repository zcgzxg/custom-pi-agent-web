## Context

The repository is currently greenfield and contains OpenSpec/OpenCode configuration only. The change can therefore establish the application structure, frontend stack, backend gateway, and Pi Agent integration boundary without needing to migrate existing app code.

Pi Agent exposes usable integration surfaces through the TypeScript SDK and `pi --mode rpc`. The relevant capabilities include streaming prompts, abort, model switching, available model discovery, command discovery, session lifecycle operations, and session statistics such as token usage and cost. The browser application should not talk directly to a local Pi process; a Node.js gateway should protect credentials, normalize APIs, and stream runtime events to the frontend.

## Goals / Non-Goals

**Goals:**

- Build a React + TypeScript web client with a dark-theme-first customizable UI.
- Provide an OpenAI-like chat workspace with a session sidebar, central message stream, sticky composer, model selector, token usage display, and responsive layout.
- Integrate with Pi Agent through an internal gateway that can use either the SDK or RPC mode behind a stable browser API.
- Support streaming output, abort, model switching, session switching, and conversation continuation.
- Support file and image attachments with preview, removal, upload state, and association with outgoing messages.
- Render rich AI output safely, including Markdown, GFM tables, code blocks, images, and sanitized HTML.
- Provide inline slash command, skill, and file picker suggestions from the composer.
- Protect the web client and gateway with Basic Auth.

**Non-Goals:**

- Reimplement Pi Agent core, model provider logic, tool execution, or session storage internals.
- Depend directly on the official `@earendil-works/pi-web-ui` web components for the primary UI; they can be used as reference, but the product UI will be custom React components.
- Add multi-user collaboration, OAuth/SAML, billing, provider key management UI, or admin consoles in the first implementation.
- Implement every possible Pi command or skill UX; the first version needs generic discovery, filtering, selection, and insertion/execution behavior.

## Decisions

### Use React, Vite, and TypeScript for the application shell

Vite keeps the greenfield setup lightweight and fast, while React matches the requested frontend framework and the ecosystem around chat UI components, command palettes, markdown rendering, and state management. TypeScript is required to keep Pi gateway events, message models, and UI state explicit.

Alternatives considered: Next.js would add routing/server conventions that are not necessary for a local/custom Pi client; a static-only SPA would be too limited because Basic Auth, Pi process access, file handling, and streaming gateway behavior need a server boundary.

### Use Tailwind CSS with shadcn/Radix-style primitives for UI

The UI should be lightweight, dark-theme-friendly, and highly customizable. Tailwind plus shadcn/Radix-style primitives provides theme control through CSS variables, accessible primitives, tree-shakable icons via Lucide, and component code that can be adjusted for a ChatGPT-like composer and agent-specific controls.

Alternatives considered: Mantine is productive and includes Dropzone/notifications, but it adds more framework surface and is less flexible for a highly custom chat composer. MUI and Ant Design are heavier and visually opinionated. Ariakit is lightweight but would require more hand-written styling and composition.

### Split state into client state and server state

Zustand will hold local UI/client state such as active session, composer draft, theme, selected model, sidebar state, attachment draft state, and command picker state. TanStack Query will handle server state such as session list, model list, command/skill list, and session statistics.

Alternatives considered: Redux Toolkit is stronger for large enterprise state graphs but heavier for this app. Recoil is used by some mature chat projects but is less compelling for a greenfield app. Keeping everything in React context would become brittle once streaming, sessions, attachments, and picker state interact.

### Expose a stable backend gateway between the browser and Pi Agent

The backend gateway should own Basic Auth, Pi Agent process/session access, file intake, and event streaming. The first implementation should define stable HTTP/WebSocket/SSE routes such as session list, session create/switch/delete, model list, command list, message send, run abort, attachment upload, and stats refresh.

The gateway adapter should hide whether Pi is integrated through SDK or RPC. SDK mode offers richer in-process APIs and direct event subscription; RPC mode offers process isolation and a documented JSON protocol. The initial implementation may choose one adapter, but the browser API should not leak that choice.

Alternatives considered: Calling Pi APIs directly from the browser is not suitable because local process access, auth storage, OAuth/provider behavior, and filesystem-backed sessions belong on the server side. Embedding only official web components would reduce custom UX control.

### Use event streaming optimized for chat UX

Streaming assistant output should flow from Pi Agent events through the gateway to the browser. The frontend message store should append text deltas to the active assistant message and preserve runtime events for tool/status rendering when available. The message list should use sticky-scroll behavior: follow new output only when the user is already near the bottom, and expose a scroll-to-bottom affordance when the user is reading older messages.

For long conversations, the implementation should be compatible with virtualization using `@tanstack/react-virtual`; however, the first implementation can start with native scroll plus sticky-scroll if performance remains acceptable. The message component API should not prevent later virtualization.

### Render rich output with secure defaults

Use `react-markdown` with `remark-gfm` for Markdown tables and common AI output. Code blocks should be rendered through a dedicated component with syntax highlighting and copy controls. Raw HTML must be disabled by default or passed through `rehype-sanitize`/DOMPurify before rendering. Images from model or tool output should use safe URL/base64 handling and constrained layout.

Alternatives considered: Direct HTML rendering is unsafe for arbitrary model output. Specialized streaming markdown renderers can be evaluated later if token throughput causes visible reparse issues; the first version should keep the renderer simple but isolated behind a `RichMessage` component.

### Use an attachment adapter model

Composer attachments should be represented as draft attachment records with id, file metadata, preview URL, upload status, server reference, and error state. Upload handling should be decoupled from the composer UI so later backends can support local files, image base64 conversion for Pi RPC, or object storage without changing the input component.

Images should be supported first because Pi prompt APIs expose image input directly. Other files can initially be uploaded and displayed as attachments, with backend behavior depending on Pi/tool support.

### Use one inline trigger architecture for slash commands, skills, and files

The composer should use a single suggestion system driven by trigger tokens. Typing `/` opens command/skill suggestions, filtering by the current token such as `/mo`. A file-add trigger should use the same popover/list behavior so adding files feels like part of the composer flow. Keyboard navigation, enter-to-select, escape-to-close, and mouse selection must be consistent.

The command/skill list should be sourced from Pi Agent command discovery where available, then augmented by local UI commands such as model switch, clear draft, or add file.

### Use Basic Auth at the gateway boundary

The gateway should validate Basic Auth credentials for both page/API access and streaming endpoints. Credentials should come from environment variables or local configuration, not from hard-coded source. The frontend may present a custom login screen that stores a short-lived authenticated session/token, or the gateway may require `Authorization: Basic` on every request; the implementation should choose the simplest secure path for local deployment.

## Risks / Trade-offs

- Pi Agent SDK/RPC behavior may differ across versions -> isolate all Pi calls behind a small adapter and keep browser APIs stable.
- Streaming Markdown can flicker or become expensive on long outputs -> isolate rendering behind `RichMessage`, debounce expensive rendering if needed, and leave room for a streaming-specific renderer later.
- Auto-scroll can fight user reading behavior -> implement bottom proximity detection and never force-scroll when the user has intentionally scrolled away.
- Raw HTML output is an XSS risk -> disable raw HTML by default and sanitize any explicitly enabled HTML path.
- Basic Auth is simple but limited -> document it as the first protection layer for a personal/local project, with room for stronger auth later.
- File handling can grow quickly across images, PDFs, and arbitrary documents -> implement the attachment adapter and prioritize images plus safe metadata display first.
- A custom UI requires more work than using `@earendil-works/pi-web-ui` -> accept this trade-off to satisfy theme, composer, picker, and product layout requirements.

## Migration Plan

1. Scaffold the greenfield React + TypeScript app and Node.js gateway in this repository.
2. Add environment/config conventions for Basic Auth credentials and Pi integration mode.
3. Implement the gateway adapter and stub/mock-compatible frontend API contracts before wiring full UI behavior.
4. Build the shell, auth, sessions, chat runtime, message rendering, attachments, and picker capabilities incrementally.
5. Verify each capability with focused tests or manual flows, then run the app end-to-end against a real Pi Agent installation.

Rollback is straightforward during initial development because there is no existing production code. If a Pi adapter choice fails, keep the browser contract and replace only the gateway adapter implementation.

## Open Questions

- Should the first adapter use Pi SDK mode or RPC mode by default? SDK offers direct integration; RPC offers process isolation.
- Where should persistent session metadata live for the web app: Pi Agent session storage only, local gateway storage, browser cache, or a combination?
- Which exact non-image file types should be accepted in the first release, and should unsupported files be blocked or uploaded as context references?
- Should Basic Auth use browser-native prompts, a custom login page with server session cookie, or per-request Authorization headers from the frontend?
