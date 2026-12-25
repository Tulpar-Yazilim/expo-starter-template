import fs from 'fs';
import os from 'os';
import path from 'path';

// The CLI has its own dependencies, which aren't installed here
const mockWarn = jest.fn();
jest.mock(
  'consola',
  () => ({
    consola: {
      start: jest.fn(),
      success: jest.fn(),
      warn: mockWarn,
      error: jest.fn(),
    },
  }),
  { virtual: true },
);
jest.mock(
  'fs-extra',
  () => {
    const actual = jest.requireActual('fs');
    return {
      ...actual,
      readJsonSync: (file: string) =>
        JSON.parse(actual.readFileSync(file, 'utf8')),
      writeJsonSync: (file: string, data: unknown) =>
        actual.writeFileSync(file, JSON.stringify(data, null, 2)),
      removeSync: (file: string) =>
        actual.rmSync(file, { recursive: true, force: true }),
      ensureDirSync: (dir: string) =>
        actual.mkdirSync(dir, { recursive: true }),
    };
  },
  { virtual: true },
);
jest.mock('../../cli/utils.js', () => ({ execShellCommand: jest.fn() }));

const { setupProject } = require('../../cli/setup-project.js');

const ROOT = path.resolve(__dirname, '../..');
const NAME = 'My-new_App';

let parent: string;
const read = (file: string): string =>
  fs.readFileSync(path.join(parent, NAME, file), 'utf8');

beforeAll(async () => {
  parent = fs.mkdtempSync(path.join(os.tmpdir(), 'starter-cli-'));
  [
    'env.js',
    'app.config.ts',
    'package.json',
    'README-project.md',
    '.github',
  ].forEach((file) =>
    fs.cpSync(path.join(ROOT, file), path.join(parent, NAME, file), {
      recursive: true,
    }),
  );
  jest.spyOn(process, 'cwd').mockReturnValue(parent);
  await setupProject(NAME, 'v9.8.7');
});

afterAll(() => {
  jest.restoreAllMocks();
  fs.rmSync(parent, { recursive: true, force: true });
});

it('gives the project its own identity', () => {
  const env = read('env.js');
  expect(env).toContain("const BUNDLE_ID = 'com.mynewapp'");
  expect(env).toContain("const PACKAGE = 'com.mynewapp'");
  expect(env).toContain("const SCHEME = 'mynewapp'");
  expect(env).toContain(`const NAME = '${NAME}'`);
  expect(env).toContain("const EAS_PROJECT_ID = ''");
  expect(read('app.config.ts')).toContain("slug: 'my-new_app'");
});

it('finds everything it replaces in the template', () => {
  const missed = mockWarn.mock.calls
    .map(([message]) => String(message))
    .filter((message) => !message.startsWith('Skipped missing file/folder'));
  expect(missed).toEqual([]);
});

it('leaves no template id behind', () => {
  const files = fs
    .readdirSync(path.join(parent, NAME, '.github/workflows'))
    .map((file) => `.github/workflows/${file}`);
  [...files, 'env.js', 'package.json'].forEach((file) => {
    expect(read(file)).not.toMatch(/com\.(expostarter|expoapp|obytes)/);
  });
});

it('records the release it was made from', () => {
  expect(JSON.parse(read('package.json'))).toMatchObject({
    version: '0.0.1',
    rsMetadata: { templateVersion: '9.8.7' },
  });
});

it('keeps only the workflows a project needs', () => {
  const workflows = fs.readdirSync(
    path.join(parent, NAME, '.github/workflows'),
  );
  expect(workflows).toContain('sync-with-template.yml');
  expect(workflows).not.toEqual(
    expect.arrayContaining([
      expect.stringMatching(/deploy-|new-template|upstream/),
    ]),
  );
  expect(
    fs.existsSync(path.join(parent, NAME, '.github/project-workflows')),
  ).toBe(false);
});
