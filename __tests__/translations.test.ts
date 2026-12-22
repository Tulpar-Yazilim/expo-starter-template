import fs from 'fs';
import path from 'path';

import { resources } from '@/lib/i18n/resources';

const ROOT = path.resolve(__dirname, '..');

type Messages = Map<string, string>;

function flatten(node: object, prefix = ''): Array<[string, string]> {
  return Object.entries(node).flatMap(([key, value]) =>
    typeof value === 'object'
      ? flatten(value, `${prefix}${key}.`)
      : [[`${prefix}${key}`, String(value)] as [string, string]],
  );
}

const locales = Object.entries(resources).map(
  ([name, { translation }]) =>
    [name, new Map(flatten(translation))] as [string, Messages],
);

const sources = ['app', 'src'].flatMap((dir) =>
  (fs.readdirSync(path.join(ROOT, dir), { recursive: true }) as Array<string>)
    .filter((file) => /\.tsx?$/.test(file))
    .map((file) => path.join(dir, file)),
);

// Literal keys only: translate('a.b'), t('a.b'), tx="a.b" and the props that take a key.
const USES = [
  /\b(?:translate|t)\(\s*'(\w+(?:\.\w+)+)'/g,
  /\b(?:tx|text|title|label|placeholder)="(\w+(?:\.\w+)+)"/g,
];

const variablesOf = (message: string): Array<string> =>
  [...message.matchAll(/{{\s*([\w.]+)[^}]*}}/g)].map((m) => m[1]).sort();

describe.each(locales)('%s translations', (_name, messages) => {
  it('has every key the code uses', () => {
    const missing = sources.flatMap((file) => {
      const code = fs.readFileSync(path.join(ROOT, file), 'utf8');
      return USES.flatMap((use) => [...code.matchAll(use)].map((m) => m[1]))
        .filter((key) => !messages.has(key) && !messages.has(`${key}_other`))
        .map((key) => `${file}: ${key}`);
    });
    expect(missing).toEqual([]);
  });

  it('uses the same variables as English', () => {
    const [, english] = locales[0];
    const different = [...english]
      .filter(
        ([key, message]) =>
          String(variablesOf(message)) !==
          String(variablesOf(messages.get(key) ?? '')),
      )
      .map(([key]) => key);
    expect(different).toEqual([]);
  });
});
