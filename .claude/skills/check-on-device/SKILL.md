---
name: check-on-device
description: Opens the app on an iOS simulator or Android emulator, goes through a change with Maestro and looks at screenshots. Use after changing something people can see, or when asked to try, test or show the app on a device.
---

# Check on a device

Unit tests don't show a cut-off text, a covered button or a crash at the start.

## 1. Get a device

`maestro list-devices` shows them; `xcrun simctl list devices booted` and `adb devices` show what is running. A device that is already running may be in use by someone else, so ask before using it, or boot another one. Close only what you opened.

Pass the device to every command below. Without it, the wrong one may answer.

## 2. Open the app

- **It isn't installed, or a native package or `app.config.ts` changed:** `APP_ENV=development pnpm ios --device <id>`, or `pnpm android --device <name>`. The first build takes several minutes and several GB of disk space: check `df -h` first and run it in the background.
- **Only JavaScript changed:** `pnpm start:development`, then open the installed app.

If port 8081 is taken, another project may be using it: add `--port 8082` instead of stopping it.

## 3. Go through the change

The app ID is `BUNDLE_ID` (iOS) or `PACKAGE` (Android) in `env.js`, plus `.development`.

Write a flow in a temporary folder, outside the repository, and use the test IDs of the screen:

```yaml
appId: ${APP_ID}
---
- launchApp
- runFlow: /absolute/path/to/repo/.maestro/utils/onboarding-and-login.yaml
- tapOn:
    id: 'settings-tab'
- takeScreenshot: settings
```

```bash
maestro --device <id> test flow.yaml -e APP_ID=<app id>
```

Then run the existing flow of that part from `.maestro/`, if there is one.

## 4. Look

Maestro saves the screenshots in `~/.maestro/tests/<time>/<flow>/takeScreenshot/`. Open each one and look at it; a passed flow says nothing about the layout. Check dark mode too when colors changed: `xcrun simctl ui <id> appearance dark`, or `adb -s <id> shell cmd uimode night yes`. Set it back afterwards.

## 5. Report

Say which device you used, what you went through, what you saw and what you didn't check, such as the other platform. Delete the temporary flow.
