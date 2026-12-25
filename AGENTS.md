# AGENTS.md

The rules of this repository for AI coding tools. Claude Code reads them through `CLAUDE.md`. This is the only copy: add new rules here.

README.md says what the app is for and which API it uses. Read it before you build a feature, and ask when it still has placeholders.

## Commands

```bash
# Start dev server (with environment)
pnpm start:development        # development
pnpm start:qa                 # qa
pnpm start:staging            # staging
pnpm start:production         # production

# Run on device
pnpm ios                      # iOS simulator
pnpm android                  # Android emulator
pnpm web                      # Web browser

# Linting and type checking
pnpm lint                     # ESLint
pnpm type-check               # TypeScript (tsc --noemit)
pnpm lint:translations        # Validate/sort i18n JSON keys
pnpm check-all                # All of the above + tests

# Testing
pnpm test                     # Run all tests
pnpm test:watch               # Watch mode
pnpm test --testPathPatterns="src/lib/utils"  # Single file/pattern
pnpm e2e-test                 # Maestro flows, on a running simulator or emulator

# Building (EAS)
pnpm build:development:ios
pnpm build:development:android
pnpm build:production:ios
pnpm build:production:android

# New packages — always use expo install to get compatible versions
npx expo install <package-name>

# Prebuild native folders
pnpm prebuild:development
```

## Environment Setup

The project uses `.env.<environment>` files (`.env.development`, `.env.qa`, `.env.staging`, `.env.production`). Only `.env.development` and `.env.sample` are committed; they must not hold secrets. The others do: don't read or print them. Required variables are validated by Zod in `env.js` at build/run time.

- **`env.js`** (root) — loads dotenv, validates, and exports `Env` (build-time) and `ClientEnv` (runtime). Import at build level only (used in `app.config.ts`).
- **`src/lib/env.js`** — exposes typed client env variables to the app source. Import via `@env` alias: `import Env from '@env'`.

Never import root `env.js` inside `src/`. Only `@env` / `@/lib/env` is safe in source code.

## Architecture

### Routing (`app/`)

Expo Router file-based routing:

- **Before signing in:** `onboarding`, `sign-in`, `sign-up`, `forgot-password`
- **`(app)/`**, the tabs, signed in: `index` (feed), `settings`, `style`
- **Other screens, signed in:** `feed/add-post`, `feed/[id]` (detail), `update-password`
- **Always:** `www`, a web page from `LINKS`

Authentication gating is handled in layouts — check `app/_layout.tsx` and `app/(app)/_layout.tsx`. List every new route outside `(app)/` under a guard in `app/_layout.tsx`; one that isn't listed opens by deep link without signing in.

### Source Layout (`src/`)

```
src/
├── features/      # One folder per feature: auth, feed, onboarding, settings, style-guide
│   └── <feature>/ # api/ (React Query hooks), components/, hooks/, lib/, stores/, types.ts — only what it needs
├── api/common/    # Shared axios client, interceptors, utils
├── components/    # UI shared by more than one feature
│   └── ui/        # Primitive components: Button, Input, Text, Modal, etc.
├── lib/
│   ├── env.js     # Client env variables (import via @env)
│   ├── hooks/     # Custom hooks (use-cursor-pages, use-is-first-time, etc.)
│   ├── i18n/      # i18next setup, resources, types, utils
│   ├── providers/ # React context providers (api-provider, auth-provider)
│   ├── stores/    # Zustand stores (auth-store, app-store)
│   ├── secure-storage.ts # Encrypted MMKV for tokens, key in Keychain/Keystore
│   ├── storage.tsx # MMKV storage wrapper, preferences only
│   ├── test-utils.tsx # Custom render() for tests
│   └── utils.ts   # Shared utilities (includes createSelectors)
├── translations/  # i18n JSON files (keys must stay sorted — enforced by lint)
└── types/         # Shared TypeScript types
```

**Feature rules**

- Code used by one feature stays in that feature. Move it to `src/components` or `src/lib` when a second feature needs it.
- `src/api`, `src/components` and `src/lib` must not import from `src/features` (enforced by ESLint).
- No `index.ts` barrels in features: import by full path (`@/features/auth/components/login-form`).
- `app/` route files stay thin: they render a screen from a feature.

### Shared building blocks

Look here before writing a new one. The Style tab shows most of them.

- `src/components`: `SubShell` (detail screen with back button, title and footer), `LoadError`, `LoadMore`, `OfflineNotice` (already on every screen), `ToggleRow`, `LanguageSwitcher`, `ErrorBoundary`
- `src/components/ui`: `RichEmptyState`, `SkeletonDetail`, `SkeletonList`, `RowGroup`, `FilterChip`, `Tag`, `StepProgress`, `CircleBackButton`
- `src/lib`: `reportError` (Sentry, off without `SENTRY_DSN`), `LINKS` (pages `/www` may open), `useCursorPages` (spread its paging props into `LoadMore`), `usePullToRefresh`, `ensurePermission`, `errorDescription`, `hasErrorCode`

`src/features/feed` is the example to copy: a paged list, a detail screen and a form. The `new-feature` skill lists the steps.

### UI Rules

**Reuse first.** Before writing a component, stop at the first step that fits:

1. It exists in `src/components/ui`, `src/components` or the feature: use it.
2. It exists but lacks something small: add a prop to it. Don't copy it, and don't wrap it for one screen.
3. The same block is now needed a second time: extract it and replace both places. Within one feature it goes to that feature's `components/`, across features to `src/components`.
4. It is needed once: write it in the feature. No props or variants for later.

The same goes for hooks, helpers and zod schemas. A shared component takes text, data and callbacks as props; it doesn't fetch, navigate or know a feature.

**What to build screens from.** ESLint refuses the React Native originals of these, other icon sets and hex colors in `app/` and `src/features/`:

| For | Use |
| --- | --- |
| A detail or form screen | `SubShell`, with the main button in `footer` or as the last field |
| Text, images, icons | `Text`, `Image`, `Icon` |
| A list that can grow | `List`, not `.map()` in a `ScrollView` |
| A form field | `ControlledInput`, `ControlledSelect`; `react-hook-form` with a zod schema |
| A sheet | `Modal` with `useModal` |
| A short result message | `showMessage`; `confirmDestructive` before deleting |

**Every screen:**

- While data loads show a skeleton, when loading fails show `LoadError`, and only then an empty state.
- A button that sends something shows `loading` and is `disabled` until the answer arrives.
- Light and dark: every background, text and border color has its `dark:` pair.
- Spacing comes from the Tailwind scale; an arbitrary value such as `w-[137px]` needs a reason.
- Touch targets are at least 44 points (`min-h-11`), and an icon-only one has an `accessibilityLabel`.
- Text can grow and translations are longer: no fixed height around text, `numberOfLines` where a row must stay short.
- Every text comes from `src/translations`.

### State Management

**Zustand** with MMKV persistence for global state:

- `auth-store.ts` — token state (`signIn`, `signOut`), persisted via encrypted MMKV. Access via `useAuth.use.<selector>()` (generated by `createSelectors`).
- `app-store.ts` — app-level state (selected language/theme, first-time flag).

Use `createSelectors` wrapper from `@/lib/utils` when defining stores — it generates per-field selector hooks automatically.

### Data Fetching

Axios client in `src/api/common/client.ts` configured with `Env.API_URL`. React Query hooks live in the feature that uses them (`src/features/<feature>/api/`). Use `npx expo install` to add new dependencies so versions stay SDK-compatible.

The client sends keys in `snake_case` and returns them in `camelCase`. If your API uses `camelCase`, remove `toSnakeCase` from `src/api/common/interceptors.ts`.

A 401 renews the session once and repeats the request (`src/api/common/token-refresh.ts`; adapt the refresh path there). Only a refused refresh token signs the user out.

On web the session is an `httpOnly` cookie and no token is saved; the [authentication guide](https://tulpar-yazilim.github.io/expo-starter-template/guides/authentication/#web) lists what the API needs. `Alert` does nothing on web, so confirm with `confirmDestructive` from `@/lib/confirm`.

### Styling

**NativeWind** (Tailwind for React Native). Use `className` props on components. Colors and fonts come from `tailwind.config.js` — do not use hardcoded values. Import primitive components from `@/components/ui` rather than React Native directly.

Prefer gap/padding on container views over asymmetric margins.

### Internationalization

i18next + react-i18next. Translation keys live in `src/translations/*.json`. JSON keys **must stay sorted** (enforced by `pnpm lint:translations`). Access strings via `useTranslation()` hook. Language preference is stored in `app-store`.

## Code Conventions

ESLint checks most of these:

- **Files/directories**: kebab-case
- **Exports**: named exports preferred
- **Types over interfaces**; no enums — use `const` objects with `as const`
- **No `any`**; explicit return types on all functions; no `as` or `!` to silence the compiler
- **No `useMemo`, `useCallback` or `memo` for speed**: React Compiler is on
- **Max 3 function params**, max 70 lines per function, max 120 lines per component
- **No `console.error`** — use proper error boundaries or logging utilities
- **Absolute imports** via `@/...` path alias (maps to `src/`)
- Inline type imports: `import { type Foo } from '...'`
- Pure functions use the `function` keyword; component props defined as a `type` at the top of the file

## Before You Finish

1. `pnpm check-all` passes.
2. A change people can see was looked at on a simulator or emulator (the `check-on-device` skill).
3. Say what you didn't check.

## Git Workflow

Commit messages follow Conventional Commits (enforced by commitlint):

```
fix: | feat: | perf: | docs: | style: | refactor: | test: | chore:
```

The pre-commit hook blocks direct commits to `main`/`master`, runs `tsc --noemit` and ESLint. The commit-msg hook validates format. Fix hook failures — do not bypass with `--no-verify`.

The pre-push hook runs the tests.

## Skills

Work with these skills. The plugins that bring them are listed in `.claude/settings.json`; when one is missing, ask the user to run `pnpm setup:ai` and go on with the rules in this file.

| Work | Skills, in this order |
| --- | --- |
| A new feature, or a change in how something works | `superpowers:brainstorming`, `superpowers:writing-plans`, `new-feature`, `superpowers:test-driven-development` |
| A bug | `superpowers:systematic-debugging`, `superpowers:test-driven-development` |
| A new screen design or a new look | `frontend-design` for the direction, `expo:expo-native-ui` for what feels right on a phone |
| Something slow, janky or too big | `react-native-best-practices` |
| Routes, animations, native modules, EAS, an SDK upgrade | the `expo:` skill of that name |
| Before saying it is done | `check-on-device`, `superpowers:verification-before-completion` |

A small fix needs no design or plan. For bigger work, agree on the design first and commit it to `docs/superpowers/specs/YYYY-MM-DD-<topic>-design.md`, then write the plan to `docs/superpowers/plans/YYYY-MM-DD-<topic>.md`.

The plugins are written for any app. **Where they differ from this file, this file wins:**

- Requests go through the axios `client` and React Query hooks, not `fetch`.
- Styles are NativeWind classes, with colors and fonts from `tailwind.config.js`; no `StyleSheet`, CSS files or web fonts.
- Icons come from `Icon` in `@/components/ui`.
- Tests live in `__tests__/`, not next to the code.
- The app needs a development build; it doesn't run in Expo Go.

## Testing Patterns

- Test files: `component-name.test.tsx` under `__tests__/`, mirroring the source path (`__tests__/features/auth/login-form.test.tsx`)
- Import `render` and `screen` from `@/lib/test-utils`, not from the library. A component that loads data also needs a `QueryClientProvider` around it, as in `__tests__/features/feed/feed.test.tsx`
- `__tests__/a11y.test.ts` fails for a touchable without text or an `accessibilityLabel`; `__tests__/translations.test.ts` fails for a translation key that doesn't exist
- Skip tests for simple display-only components
- Jest preset: `jest-expo`
