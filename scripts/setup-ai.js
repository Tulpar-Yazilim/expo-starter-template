/* eslint-env node */
// Installs the Claude Code plugins that .claude/settings.json turns on. The
// setting alone doesn't download them, so everyone runs this once per clone.
const { execSync } = require('child_process');

const { enabledPlugins } = require('../.claude/settings.json');

const MARKETPLACE = 'anthropics/claude-plugins-official';

/** @param {string} args */
const claude = (args) =>
  execSync(`claude ${args}`, { stdio: ['ignore', 'inherit', 'inherit'] });

try {
  execSync('claude --version', { stdio: 'ignore' });
} catch {
  console.log(
    'Claude Code is not installed, so its plugins were skipped. Run "pnpm setup:ai" once you have it.',
  );
  process.exit(0);
}

try {
  // A computer where Claude Code was never opened doesn't know it yet
  claude(`plugin marketplace add ${MARKETPLACE}`);
  Object.keys(enabledPlugins)
    .filter((plugin) => enabledPlugins[plugin])
    .forEach((plugin) => claude(`plugin install ${plugin} --scope project`));
} catch {
  console.log('Some plugins were not installed. Run "pnpm setup:ai" again.');
  process.exit(1);
}
