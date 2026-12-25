// The CLI has its own dependencies, which aren't installed here
jest.mock(
  'consola',
  () => ({ consola: { start: jest.fn(), info: jest.fn() } }),
  { virtual: true },
);
jest.mock('../../cli/utils.js', () => ({
  runCommand: jest.fn(),
  TEMPLATE_REPOSITORY: 'org/template',
}));

const { cloneLatestTemplateRelease } = require('../../cli/clone-repo.js');
const { runCommand } = require('../../cli/utils.js');

it.each([
  ['v3.0.1', 'v3.0.1'],
  ['3.1.0-beta.1', '3.1.0-beta.1'],
  ['v1;touch /tmp/x', 'master'],
  ['$(id)', 'master'],
  ['--upload-pack=x', 'master'],
  [undefined, 'master'],
])('clones release %s from %s', async (tag, branch) => {
  jest.spyOn(console, 'warn').mockImplementation();
  globalThis.fetch = jest.fn(async () => ({
    json: async () => ({ tag_name: tag }),
  })) as never;
  await cloneLatestTemplateRelease('app');
  expect(jest.mocked(runCommand).mock.lastCall?.[0]).toContain(
    `git clone -b ${branch} --depth=1 `,
  );
});
