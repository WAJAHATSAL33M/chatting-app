const fs = require('node:fs');
const path = require('node:path');
const { withAppBuildGradle } = require('expo/config-plugins');

function withFirebaseAnalytics(config) {
  return withAppBuildGradle(config, (mod) => {
    const gradle = mod.modResults;
    const marker = '// Jaanify Firebase Analytics';
    if (gradle.contents.includes(marker)) return mod;

    const dependencies = /^dependencies\s*\{/m;
    if (gradle.language !== 'groovy' || !dependencies.test(gradle.contents)) {
      throw new Error('Android Firebase Analytics requires the Expo app Gradle dependencies block.');
    }
    gradle.contents = gradle.contents.replace(dependencies, (match) => [
      match,
      `    ${marker}`,
      '    implementation platform("com.google.firebase:firebase-bom:35.2.0")',
      '    implementation "com.google.firebase:firebase-analytics"',
    ].join('\n'));
    return mod;
  });
}

module.exports = ({ config }) => {
  const configuredFile = process.env.GOOGLE_SERVICES_JSON;
  const googleServicesFile = configuredFile || './google-services.json';
  const source = path.resolve(__dirname, googleServicesFile);

  if (!configuredFile && !fs.existsSync(source)) return config;

  const services = JSON.parse(fs.readFileSync(source, 'utf8'));
  const androidPackage = config.android?.package;
  const matchesPackage = services.client?.some(
    (client) => client.client_info?.android_client_info?.package_name === androidPackage,
  );

  if (!androidPackage || !matchesPackage) {
    throw new Error(`google-services.json must contain an Android client for ${androidPackage}.`);
  }

  return withFirebaseAnalytics({ ...config, android: { ...config.android, googleServicesFile } });
};
