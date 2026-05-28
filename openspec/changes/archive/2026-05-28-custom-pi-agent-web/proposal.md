## Why

This repository is a greenfield project for a custom Pi Agent web client, so it needs a clear product and integration contract before implementation starts. Pi Agent already exposes SDK and RPC integration surfaces for streaming chat, model switching, session operations, token statistics, and command discovery; a tailored React web UI can make those capabilities usable from a browser while preserving full control over theme, layout, and interaction design.

## What Changes

- Introduce a React-based web application for Pi Agent conversations with a dark-theme-first, customizable product UI.
- Add an OpenAI-like chat workspace with session sidebar, message stream, composer, model selector, token usage display, and smooth streaming scroll behavior.
- Add file and image attachment support from the composer, including previews and upload/removal states.
- Add rich AI output rendering for Markdown, tables, code blocks, images, and sanitized HTML where supported.
- Add session management for listing, creating, switching, deleting, and continuing conversations.
- Add Basic Auth login for protecting the web client and backend gateway.
- Add slash command and skill selection from the composer, including filtered suggestions when typing prefixes such as `/mo`.
- Add a file-add picker using the same inline suggestion pattern so attachments can be selected without leaving the composer flow.
- Add a backend gateway that adapts the browser UI to Pi Agent SDK or RPC capabilities without exposing local agent process details directly to the browser.

## Capabilities

### New Capabilities

- `web-chat-shell`: Browser application shell, layout, theme system, responsive behavior, and authenticated route structure.
- `agent-chat-runtime`: Pi Agent gateway integration for streaming chat, abort, model switching, token statistics, and runtime state.
- `rich-message-rendering`: Rendering of streamed and completed AI output including Markdown, tables, code, images, and sanitized HTML.
- `attachments`: File and image attachment selection, preview, upload lifecycle, and message association.
- `sessions`: Session listing, creation, switching, deletion, and conversation continuation.
- `command-skill-picker`: Inline slash command, skill, and file picker suggestions from the composer.
- `basic-auth`: Basic Auth login, credential handling, protected API access, and logout.

### Modified Capabilities

- None.

## Impact

- Adds a new React + TypeScript frontend application, preferably built with Vite for a lightweight greenfield setup.
- Adds a Node.js backend gateway, preferably Fastify or Express, to enforce Basic Auth and bridge browser requests to Pi Agent SDK or RPC.
- Adds UI dependencies for a lightweight themeable component system, recommended as Tailwind CSS plus shadcn/Radix-style primitives, with Zustand and TanStack Query for state/data boundaries.
- Adds rendering and interaction dependencies for Markdown/GFM, sanitized HTML, code highlighting, virtualized or sticky chat scrolling, file drop/paste handling, and inline command suggestions.
- Depends on Pi Agent integration behavior exposed by `@earendil-works/pi-coding-agent` SDK or `pi --mode rpc`, including commands such as prompt, abort, set model, get commands, get available models, get session stats, and session lifecycle commands.
