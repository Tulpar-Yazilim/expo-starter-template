const { runCommand, TEMPLATE_REPOSITORY } = require('./utils.js');
const { consola } = require('consola');

const getLatestRelease = async () => {
  try {
    const repoData = await fetch(
      `https://api.github.com/repos/${TEMPLATE_REPOSITORY}/releases/latest`
    );
    const releaseData = await repoData.json();
    // It ends up in a shell command
    if (!/^v?\d[\w.-]*$/.test(releaseData.tag_name)) {
      throw new Error('Not a version');
    }
    return releaseData.tag_name;
  } catch (error) {
    console.warn(
      'Failed to retrieve the latest release; will use the master branch instead'
    );
    return 'master';
  }
};

const cloneLatestTemplateRelease = async (projectName) => {
  consola.start('Extracting last release number 👀');
  const latest_release = await getLatestRelease();
  consola.info(`Using Expo Starter Template ${latest_release}`);

  // create a new project based on expo starter template
  const cloneStarter = `git clone -b ${latest_release} --depth=1 https://github.com/${TEMPLATE_REPOSITORY}.git ${projectName}`;
  await runCommand(cloneStarter, {
    loading: 'Extracting the template...',
    success: 'Template extracted successfully',
    error: 'Failed to download and extract template',
  });
  return latest_release;
};

module.exports = {
  cloneLatestTemplateRelease,
};
