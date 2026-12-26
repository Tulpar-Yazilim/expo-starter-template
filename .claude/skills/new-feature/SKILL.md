---
name: new-feature
description: Adds a feature to the app the way src/features/feed is built, from the API call to the tests. Use when asked for a new screen, list, detail page or form, or to connect an API endpoint.
---

# New feature

`src/features/feed` is the example. Read the files you copy from; this list only says which ones and what to change.

## 1. Know the API

You need the path, the parameters and one real response of each endpoint. Look in README.md, then ask. Don't guess field names. Keys arrive in `camelCase`, whatever the API sends.

## 2. Copy what you need

| For | From `src/features/feed` |
| --- | --- |
| A paged list | `api/use-posts.ts`, `components/feed-screen.tsx`, `components/post-row.tsx` |
| A detail screen | `api/use-post.ts`, `components/post-screen.tsx` |
| A form | `api/use-add-post.ts`, `components/add-post-screen.tsx` |

Build the screen from what exists: follow "UI Rules" in AGENTS.md, and look in `src/components` before writing a component.

Leave out what only the demo API needs: `JSON.stringify` and `DEMO_USER_ID` in `use-add-post.ts`, and counting with `skip` when the API sends a cursor.

Keep the order: skeleton while loading, `LoadError` when it failed, then the empty state. Keep `encodeURIComponent` on ids in paths, as they can come from a deep link.

## 3. Connect it

- **Route:** a one-line file in `app/`, like `app/feed/[id].tsx`.
- **Guard:** list a route outside `app/(app)/` in `app/_layout.tsx` under the right guard. One that isn't listed opens without signing in.
- **Tab:** only if asked for, in `app/(app)/_layout.tsx`.
- **Texts:** in every file in `src/translations`, then `pnpm lint:translations`.

## 4. Test it

Copy the shape of `__tests__/features/feed/feed.test.tsx`: mock `client`, render the screen, and check what the user sees. Cover a failed load, an empty list and an invalid form, as far as the feature has them.

## 5. Finish

1. Run `pnpm check-all`.
2. Use the `check-on-device` skill.
3. For a path the app can't do without, add a flow to `.maestro/app/`.
