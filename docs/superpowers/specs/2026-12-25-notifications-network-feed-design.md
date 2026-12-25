# Notifications, network and an example feature

Last of three changes that make the template ready to start a project from.

## Why

- The app asked for notifications at the first start, before anyone knows what it is, and dropped the token.
- A request could hang for ten minutes, and nothing said that the phone was offline.
- The feed was two hard-coded products. `LoadError`, `LoadMore`, `useCursorPages` and `usePullToRefresh` had no screen that shows how to use them.
- The onboarding artwork came from another app.

## Decisions

- **Permission:** asked after signing in. An app with a better moment can move the one call.
- **Token:** `savePushToken` is an empty function with a TODO, as the demo API has no place for it.
- **Tapped notifications:** also handled when the tap starts the app, and only once the user is signed in.
- **Offline:** React Query already holds requests back while offline. A small notice above the tab bar says so.
- **Timeout:** 30 seconds. Uploads set their own.
- **Example feature:** posts of the demo API, as a list, a detail screen and a form. The demo API doesn't keep a new post.
- **Onboarding:** shows the splash logo, so replacing that file is enough.

## Approaches considered for the permission

- **A switch in Settings:** the politest, but most people never find it.
- **An explanation screen before the prompt:** the text depends on the app, so it can't be in the template.
- **After signing in (chosen):** one line, and the user already knows the app.
