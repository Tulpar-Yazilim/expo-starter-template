# Feature folders and shared infrastructure

## Why

Every new app starts from this template. It should come with the structure and the general pieces our apps end up needing, and none of the business code or branding of a particular app.

## Decisions

- Code is grouped by feature in `src/features`. `app/` holds thin routes. Shared code can't import from a feature; ESLint enforces it.
- The shared pieces come from a production app built on this template. Taken: screen shell, empty and error states, chips, tags, rows, skeletons, language switcher, error boundary, session renewal, API error messages, permission prompt, cursor paging and pull to refresh.
- Colours use the template's palette, in light and dark.
- Left out: branding, screens and components with one use, Firebase, feature flags, maintenance mode and API code generation. Add them per app.
- Checks for spoken names and translation keys are Jest tests, so CI runs them without extra steps.

## Approaches considered

- **Separate package for the shared components:** versioned on its own, but every app would need releases to change a button. Not worth it for a template that is copied.
- **Only copy components, keep the old folders:** a smaller change, but new apps would keep growing flat `components` and `api` folders.
- **Feature folders plus shared pieces (chosen):** more files move once, and every app starts with the same rules.
