# Repository Guidelines

## Project Structure & Module Organization

This is a small Node.js ESM project for a LangChain-based customer service agent. Source files live in `src/`: `agent.js` contains chat orchestration, `server.js` exposes the HTTP API, `cli.js` runs the terminal client, and `config.js`, `model.js`, `knowledge.js`, and `memory.js` handle supporting concerns. Tests are in `test/` and use Node's built-in test runner. Local JSON state and fixtures live in `data/`, including `history.json` and `knowledge.json`. Environment configuration is copied from `.env.example` to `.env`.

## Build, Test, and Development Commands

- `npm install`: install runtime dependencies.
- `cp .env.example .env`: create local configuration; fill in `AI_API_KEY`, `AI_BASE_URL`, `AI_MODEL`, and `PORT`.
- `npm run cli`: start an interactive CLI conversation.
- `npm run dev`: start the HTTP API server, defaulting to `127.0.0.1:5188`.
- `npm test`: run all tests with `node --test`.

There is no separate build step; files run directly on Node.js `>=18`.

## Coding Style & Naming Conventions

Use modern ESM syntax with explicit `.js` import extensions. Keep indentation at 2 spaces and prefer double quotes, matching the existing code. Name files by responsibility using lowercase nouns, for example `memory.js` or `knowledge.js`. Keep functions focused and export only the small API needed by callers. Use `camelCase` for variables and functions, and reserve uppercase names for environment variables such as `AI_TIMEOUT_MS`.

## Testing Guidelines

Tests use `node:test` and `node:assert/strict`. Place tests under `test/` with the `*.test.js` suffix, such as `test/agent.test.js`. Prefer isolated tests that create temporary files with `fs.mkdtemp()` instead of mutating `data/history.json`. Run `npm test` before submitting changes. Add or update tests when changing chat behavior, memory persistence, configuration parsing, or API response handling.

## Commit & Pull Request Guidelines

No Git history is available in this checkout, so use clear, imperative commit messages such as `Add history clear endpoint` or `Fix model timeout handling`. Keep commits scoped to one logical change.

Pull requests should include a short summary, testing performed, and any configuration or data-file implications. For API changes, include example requests or responses. Link related issues when available and call out changes requiring `.env` updates.

## Security & Configuration Tips

Do not commit real API keys or secrets. Keep `.env` local and update `.env.example` when adding new configuration fields. Treat `data/history.json` as local conversation state; avoid checking in sensitive customer messages.
