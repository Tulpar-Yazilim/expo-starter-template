const APP_ROUTE = /^\/(?!\/)[\w/\-[\]?=&.%]*$/;

/** Whether a notification's route is a path inside the app, not another scheme or host. */
export function isAppRoute(route: unknown): route is string {
  return typeof route === 'string' && APP_ROUTE.test(route);
}
