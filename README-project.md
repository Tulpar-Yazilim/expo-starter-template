<h1 align="center">
  <img alt="logo" src="./assets/tulpar.jpg" width="124px" style="border-radius:10px"/><br/>
Mobile App </h1>

> This Project is based on [Expo Starter Template](https://github.com/Tulpar-Yazilim/expo-starter-template)

## 📱 The app

<!-- AI tools read this first. Replace the three placeholders. -->

- **What it does, and for whom:** TODO
- **API:** TODO (link to its documentation; the base URL is `API_URL` in the environment files)
- **Main screens:** TODO

## Requirements

- [React Native dev environment](https://reactnative.dev/docs/environment-setup)
- [Node.js LTS release](https://nodejs.org/en/)
- [Git](https://git-scm.com/)
- [Watchman](https://facebook.github.io/watchman/docs/install#buildinstall), required only for macOS or Linux users
- [pnpm](https://pnpm.io/installation)
- [Cursor](https://www.cursor.com/) or [VS Code Editor](https://code.visualstudio.com/download) ⚠️ Make sure to install all recommended extension from `.vscode/extensions.json`

## 👋 Quick start

Clone the repo to your machine and install deps :

```sh
git clone https://github.com/user/repo-name

cd ./repo-name

pnpm install
```

To run the app on ios

```sh
pnpm ios
```

To run the app on Android

```sh
pnpm android
```

To build your app locally you can run any of the build scripts with --local.

`pnpm build:development:ios --local`

The app starts against a demo API, sign in with `emilys` / `emilyspass`. Set your own `API_URL` in `.env.development`.

## 🤖 Working with AI

[AGENTS.md](/AGENTS.md) holds the rules. Fill in "The app" above first.

Run `pnpm setup:ai` once after cloning. It installs the Claude Code plugins of this project: Superpowers (design, plan, test first), Frontend Design and Expo. The command that created the project already did this on the first computer.

Then describe what you want in plain words; `AGENTS.md` says which skill fits which work. You can also call one yourself:

- `/new-feature` adds a feature the way `src/features/feed` is built.
- `/check-on-device` tries a change on a simulator or emulator. It needs [Maestro](https://maestro.mobile.dev/): `pnpm install-maestro`.
- `/mcp` signs in to Expo, for its documentation and your EAS builds. This is optional.

Claude can't read the environment files and signing keys that Git ignores, and can't skip the Git hooks. This stops mistakes; it isn't a security boundary.

## ☁️ Before the first build

1. In `env.js`, check `BUNDLE_ID` and `PACKAGE` (they can't change once the app is in a store) and set `EXPO_ACCOUNT_OWNER`.
2. Run `npx eas-cli@latest init` and put the project ID it gives you in `EAS_PROJECT_ID` in `env.js`.
3. In `eas.json`, replace the sample `ascAppId` values with your App Store Connect app ID.
4. In `src/lib/links.ts`, set your privacy policy, terms and website; the stores check the first two.
5. Create `.env.qa`, `.env.staging` and `.env.production` from `.env.sample`. Git ignores them; [EAS.md](/EAS.md) explains how to upload them.
6. For crash reports, create a Sentry project and set `SENTRY_DSN` in the environment files ([guide](https://tulpar-yazilim.github.io/expo-starter-template/recipes/sentry-setup/)).
7. For push notifications, send the token to your API in `src/lib/notifications/index.ts`. Android also needs a Firebase project: put its `google-services.json` in the project and set its path as `android.googleServicesFile` in `app.config.ts`.
8. If you publish the web build, check that your API [supports cookie sessions](https://tulpar-yazilim.github.io/expo-starter-template/guides/authentication/#web).
9. To get a pull request when the template has a new release, add the `UPDATE_FROM_TEMPLATE_PAT` secret described in `.github/workflows/sync-with-template.yml`.

## ✍️ Documentation

- [Rules and Conventions](https://tulpar-yazilim.github.io/expo-starter-template/getting-started/rules-and-conventions/)
- [Project structure](https://tulpar-yazilim.github.io/expo-starter-template/getting-started/project-structure)
- [Environment vars and config](https://tulpar-yazilim.github.io/expo-starter-template/getting-started/environment-vars-config)
- [UI and Theming](https://tulpar-yazilim.github.io/expo-starter-template/ui-and-theme/ui-theming)
- [Components](https://tulpar-yazilim.github.io/expo-starter-template/ui-and-theme/components)
- [Forms](https://tulpar-yazilim.github.io/expo-starter-template/ui-and-theme/forms/)
- [Data fetching](https://tulpar-yazilim.github.io/expo-starter-template/guides/data-fetching)
- [Contribute to starter](https://tulpar-yazilim.github.io/expo-starter-template/how-to-contribute/)
- [Distribute using EAS](/EAS.md)
