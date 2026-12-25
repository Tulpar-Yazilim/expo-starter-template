# Ready for AI coding tools

Agreed on 26 December 2026. The team mostly uses Claude Code.

## Why

- The rules were in three places (`CLAUDE.md`, Cursor rules, Copilot instructions) and contradicted each other: whether `.env.development` is committed, whether to memoize by hand.
- In a new project, the rules pointed to documentation the CLI removes, and nothing said what the app is for.
- Nothing told an assistant how to try a change on a device, or stopped it from skipping the Git hooks.

## Decisions

- **One file:** `AGENTS.md`, which most tools read. `CLAUDE.md` only imports it. The Cursor and Copilot copies are gone.
- **The app's purpose and API:** three lines to fill in in the project's README, so people read them too and the CLI needs no change.
- **Expo:** the official plugin, which brings Expo's skills and its MCP server. Signing in is optional.
- **Two skills:** `new-feature` points to `src/features/feed` instead of repeating its code, so it can't get out of date. `check-on-device` uses Maestro, which the project already has.
- **Limits:** permission rules in `.claude/settings.json`. They stop mistakes; they aren't a security boundary.

## Left out

- **The `expo-mcp` package:** it takes screenshots too, but behind an unstable flag and an Expo account. Maestro does it without either.
- **Automatic AI review of pull requests:** needs a paid key, so each project decides.
- **The original template's Pushgate, SonarQube hooks and `agent_docs`:** more to maintain, and their rules describe another structure.
