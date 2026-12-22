import { isAppRoute } from '@/lib/notifications/app-route';

it.each([
  ['/feed/12?tab=new', true],
  ['/', true],
  ['//evil.com', false],
  ['https://evil.com', false],
  ['javascript:alert(1)', false],
  ['feed', false],
  [undefined, false],
])('isAppRoute(%p) is %p', (route, expected) => {
  expect(isAppRoute(route)).toBe(expected);
});
