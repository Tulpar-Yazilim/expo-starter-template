import fs from 'fs';
import path from 'path';
import ts from 'typescript';

const ROOT = path.resolve(__dirname, '..');
const TOUCHABLES = ['Pressable', 'TouchableOpacity'];

/** Touchables with an onPress but no text inside and no spoken name. */
function unnamedTouchables(file: string, code: string): Array<string> {
  const source = ts.createSourceFile(
    file,
    code,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
  );
  const found: Array<string> = [];
  const visit = (node: ts.Node): void => {
    if (ts.isJsxElement(node) || ts.isJsxSelfClosingElement(node)) {
      const open = ts.isJsxElement(node) ? node.openingElement : node;
      const props = open.attributes.properties
        .filter(ts.isJsxAttribute)
        .map((prop) => prop.name.getText(source));
      const isNamed =
        props.includes('accessibilityLabel') ||
        /<Text[\s>]/.test(node.getText(source));
      if (
        TOUCHABLES.includes(open.tagName.getText(source)) &&
        props.includes('onPress') &&
        !isNamed
      ) {
        const { line } = source.getLineAndCharacterOfPosition(open.getStart());
        found.push(`${file}:${line + 1}`);
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return found;
}

describe('touchables', () => {
  it('finds an icon-only touchable without a label', () => {
    const icon = '<Pressable onPress={() => a > b}><Icon /></Pressable>';
    expect(unnamedTouchables('x.tsx', icon)).toEqual(['x.tsx:1']);
    expect(
      unnamedTouchables(
        'x.tsx',
        '<Pressable accessibilityLabel="a" onPress={f}><Icon /></Pressable>',
      ),
    ).toEqual([]);
  });

  it('all have a name a screen reader can say', () => {
    const unnamed = ['app', 'src'].flatMap((dir) =>
      (
        fs.readdirSync(path.join(ROOT, dir), {
          recursive: true,
        }) as Array<string>
      )
        .filter((file) => file.endsWith('.tsx'))
        .map((file) => path.join(dir, file))
        .flatMap((file) =>
          unnamedTouchables(
            file,
            fs.readFileSync(path.join(ROOT, file), 'utf8'),
          ),
        ),
    );
    expect(unnamed).toEqual([]);
  });
});
