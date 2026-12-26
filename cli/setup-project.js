const {
  execShellCommand,
  runCommand,
} = require('./utils.js');
const path = require('path');
const { consola } = require('consola');
const fs = require('fs-extra');
const ProjectFilesManager = require('./project-files-manager.js');

/**
 * @type {ProjectFilesManager}
 */
let projectFilesManager;

/**
 * Letters and digits only: Android refuses "-" in a package name, iOS refuses
 * "_" in a bundle id and a URL scheme allows no "_".
 * @param {string} projectName
 */
const toAppId = (projectName) =>
  projectName.toLowerCase().replace(/[^a-z0-9]/g, '');

const TEMPLATE_APP_ID = /com\.(expostarter|expoapp)/g;

const initializeProjectRepository = async (projectName) => {
  await execShellCommand(`cd ${projectName} && git init && cd ..`);
};

const installDependencies = async (projectName) => {
  await runCommand(`cd ${projectName} && pnpm install`, {
    loading: 'Installing project dependencies',
    success: 'Dependencies installed',
    error:
      'Failed to install dependencies. Make sure pnpm is installed (https://pnpm.io/installation)',
  });
};

// Optional: a project without the plugins works the same
const installAiTools = async (projectName) => {
  consola.start('Installing the Claude Code plugins 🤖');
  try {
    const output = await execShellCommand(
      `cd ${projectName} && node scripts/setup-ai.js`,
    );
    consola.success(output.trim());
  } catch {
    consola.warn(
      'The Claude Code plugins were not installed. Run "pnpm setup:ai" in the project to try again.',
    );
  }
};

const removeUnrelatedFiles = () => {
  projectFilesManager.removeFiles([
    '.git',
    'README.md',
    'docs',
    'cli',
    'LICENSE',
    '__tests__/cli',
    // These release the template itself
    '.github/workflows/deploy-cli.yml',
    '.github/workflows/deploy-docs.yml',
    '.github/workflows/new-template-version.yml',
  ]);
};

// GitHub only runs what is in .github/workflows
const enableProjectWorkflows = () => {
  projectFilesManager.renameFiles([
    {
      oldFileName: '.github/project-workflows/sync-with-template.yml',
      newFileName: '.github/workflows/sync-with-template.yml',
    },
  ]);
  projectFilesManager.removeFiles(['.github/project-workflows']);
};

// Update package.json infos, name and set version to 0.0.1 + add initial version to rsMetadata
const updatePackageJson = (projectName, release) => {
  const packageJsonPath =
    projectFilesManager.getAbsoluteFilePath('package.json');

  const packageJson = fs.readJsonSync(packageJsonPath);
  // The release that was cloned; package.json may lag behind its tag
  packageJson.rsMetadata = {
    templateVersion: /^v\d/.test(release)
      ? release.slice(1)
      : packageJson.version,
  };
  packageJson.version = '0.0.1';
  packageJson.name = projectName?.toLowerCase();
  packageJson.repository = {
    type: 'git',
    url: 'git+https://github.com/user/repo-name.git',
  };

  const appReleaseScript = packageJson.scripts['app-release'];
  packageJson.scripts['app-release'] = appReleaseScript.replace(
    'template',
    projectName,
  );
  fs.writeJsonSync(packageJsonPath, packageJson, { spaces: 2 });
};

const updateProjectConfig = (projectName) => {
  const appId = toAppId(projectName);
  const appIdReplacement = {
    searchValue: TEMPLATE_APP_ID,
    replaceValue: `com.${appId}`,
  };

  projectFilesManager.replaceFilesContent([
    {
      fileName: 'env.js',
      replacements: [
        appIdReplacement,
        {
          searchValue: "SCHEME = 'ExpoApp'",
          replaceValue: `SCHEME = '${appId}'`,
        },
        {
          searchValue: /ExpoApp/g,
          replaceValue: projectName,
        },
        // Builds would otherwise go to the template's EAS project
        {
          searchValue: /EAS_PROJECT_ID = '[^']*'/,
          replaceValue: "EAS_PROJECT_ID = ''",
        },
        {
          searchValue: /rsdevs/gi,
          replaceValue: 'expo-owner',
        },
      ],
    },
    {
      fileName: 'app.config.ts',
      replacements: [
        {
          searchValue: "slug: 'reactnativetemplate'",
          replaceValue: `slug: '${projectName.toLowerCase()}'`,
        },
      ],
    },
    ...[
      'package.json',
      '.github/workflows/e2e-android.yml',
      '.github/workflows/e2e-android-maestro.yml',
      '.github/workflows/e2e-android-eas-build.yml',
    ].map((fileName) => ({ fileName, replacements: [appIdReplacement] })),
  ]);
};

const updateProjectReadme = (projectName) => {
  projectFilesManager.renameFiles([
    {
      oldFileName: 'README-project.md',
      newFileName: 'README.md',
    },
  ]);

  projectFilesManager.replaceFilesContent([
    {
      fileName: 'README.md',
      replacements: [
        {
          searchValue: 'Mobile App',
          replaceValue: projectName,
        },
      ],
    },
  ]);
};

const setupProject = async (projectName, release) => {
  consola.start(`Clean up and setup your project 🧹`);

  const projectRoot = path.resolve(process.cwd(), projectName);
  projectFilesManager = ProjectFilesManager.withProjectRoot(projectRoot);

  try {
    removeUnrelatedFiles();
    await initializeProjectRepository(projectName);
    enableProjectWorkflows();
    updatePackageJson(projectName, release);
    updateProjectConfig(projectName);
    updateProjectReadme(projectName);
    consola.success(`Clean up and setup your project 🧹`);
  } catch (error) {
    consola.error(`Failed to clean up project folder`, error);
    process.exit(1);
  }
};

module.exports = {
  setupProject,
  installDependencies,
  installAiTools,
};
