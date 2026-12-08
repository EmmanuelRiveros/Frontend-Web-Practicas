const { withAppBuildGradle } = require('expo/config-plugins');

// Evita que Ninja exceda 260 caracteres al generar objetos C++ en Windows.
module.exports = function withShortCmakePaths(config) {
  if (process.platform !== 'win32') return config;
  return withAppBuildGradle(config, (mod) => {
    if (!mod.modResults.contents.includes('P25_SHORT_CMAKE_PATHS')) {
      mod.modResults.contents += `
// P25_SHORT_CMAKE_PATHS
android {
    defaultConfig {
        externalNativeBuild {
            cmake {
                arguments "-DCMAKE_OBJECT_PATH_MAX=240"
            }
        }
    }
}
`;
    }
    return mod;
  });
};
