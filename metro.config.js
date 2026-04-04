// metro.config.js
const path = require('path');
const { getDefaultConfig } = require('expo/metro-config');

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

config.resolver.unstable_enablePackageExports = false;

// TypeScript extensions
config.resolver.sourceExts = [
  ...config.resolver.sourceExts,
  'tsx',
  'ts',
];

// Platform-specific extensions
config.resolver.platforms = ['ios', 'android', 'native', 'web'];

// Resolve the ~ alias to src/ at the Metro layer (complements tsconfig paths)
config.resolver.extraNodeModules = {
  ...config.resolver.extraNodeModules,
  '~': path.resolve(__dirname, 'src'),
};

// Custom request resolver
config.resolver.resolveRequest = (context, moduleName, platform) => {
  // Handle react-native-pager-view on web - use web-compatible version
  if (platform === 'web' && moduleName === 'react-native-pager-view') {
    return {
      type: 'sourceFile',
      filePath: path.resolve(__dirname, 'react-native-pager-view.web.js'),
    };
  }

  // Use default resolution
  return context.resolveRequest(context, moduleName, platform);
};

module.exports = config;
