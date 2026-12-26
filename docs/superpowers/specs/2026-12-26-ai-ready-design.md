# Ready for AI coding tools

Agreed on 26 December 2026. The team mostly uses Claude Code.

## Why

- The rules were in three places (`CLAUDE.md`, Cursor rules, Copilot instructions) and contradicted each other: whether `.env.development` is committed, whether to memoize by hand.
- In a new project, the rules pointed to documentation the CLI removes, and nothing said what the app is for.
- Nothing told an assistant how to try a change on a device, or stopped it from skipping the Git hooks.

## Decisions

- **One file:** `AGENTS.md`, which most tools read. `CLAUDE.md` only imports it. The Cursor and Copilot copies are gone.
- **The app's purpose and API:** three lines to fill in in the project's README, so people read them too and the CLI needs no change.
- **Plugins:** Superpowers, Frontend Design and Expo, all from Anthropic's official list. Expo's brings its MCP server too; signing in is optional.
- **Installing them:** the setting only turns a plugin on, so `pnpm setup:ai` installs what it lists. The CLI runs it for a new project; everyone else runs it once per clone. It isn't part of `pnpm install`, as plugins can run code and CI doesn't need them.
- **Which skill when:** a table in `AGENTS.md`, with the points where the project's rules win over a plugin's advice.
- **UI rules:** "UI Rules" in `AGENTS.md` (reuse before writing, which component for what, what every screen has). ESLint checks the part it can: no React Native originals, other icon sets or hex colors in screens.
- **React Native performance:** Callstack's skill, copied without the rest of its plugin, which assumes React Navigation and a bare app.
- **Two skills:** `new-feature` points to `src/features/feed` instead of repeating its code, so it can't get out of date. `check-on-device` uses Maestro, which the project already has.
- **Limits:** permission rules in `.claude/settings.json`. They stop mistakes; they aren't a security boundary.

## Left out

- **The `prompts/` folder:** deleted. The rules and skills cover tests, screens and Expo Doctor, and its texts still named an `icons` folder that isn't used.
- **The `mobile-app-ui-design` skill:** its repository has no licence file, and it tells the assistant to recommend the author's other package.
- **The `expo-mcp` package:** it takes screenshots too, but behind an unstable flag and an Expo account. Maestro does it without either.
- **Automatic AI review of pull requests:** needs a paid key, so each project decides.
- **The original template's Pushgate, SonarQube hooks and `agent_docs`:** more to maintain, and their rules describe another structure.
