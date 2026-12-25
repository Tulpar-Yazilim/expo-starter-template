import { spawnSync } from 'child_process';
import fs from 'fs';
import os from 'os';
import path from 'path';

import { enabledPlugins } from '../.claude/settings.json';

const SCRIPT = path.resolve(__dirname, '../scripts/setup-ai.js');

let bin: string;
beforeEach(() => {
  bin = fs.mkdtempSync(path.join(os.tmpdir(), 'setup-ai-'));
});
afterEach(() => fs.rmSync(bin, { recursive: true }));

function fakeClaude(body: string): void {
  fs.writeFileSync(path.join(bin, 'claude'), `#!/bin/sh\n${body}\n`, {
    mode: 0o755,
  });
}

function runSetup(): { status: number | null; stdout: string } {
  return spawnSync(process.execPath, [SCRIPT], {
    env: { ...process.env, PATH: `${bin}:/bin` },
    encoding: 'utf8',
  });
}

describe('setup:ai', () => {
  it('installs every plugin the project turns on', () => {
    fakeClaude('echo "$@"');
    const { status, stdout } = runSetup();
    expect(status).toBe(0);
    expect(stdout.trim().split('\n')).toEqual([
      'plugin marketplace add anthropics/claude-plugins-official',
      ...Object.keys(enabledPlugins).map(
        (plugin) => `plugin install ${plugin} --scope project`,
      ),
    ]);
  });

  it('is skipped without Claude Code', () => {
    const { status, stdout } = runSetup();
    expect(status).toBe(0);
    expect(stdout).toContain('pnpm setup:ai');
  });

  it('fails when a plugin could not be installed', () => {
    fakeClaude('[ "$2" != install ]');
    expect(runSetup().status).toBe(1);
  });
});
