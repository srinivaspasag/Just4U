// metro.config.js
const { getDefaultConfig } = require('expo/metro-config');

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

config.resolver.unstable_enablePackageExports = false;

// Add support for TypeScript extensions
config.resolver.sourceExts = [
  ...config.resolver.sourceExts,
  'tsx',
  'ts'
];

// Add platform-specific extensions for web
config.resolver.platforms = ['ios', 'android', 'native', 'web'];

// Add resolver to handle native modules on web
config.resolver.resolveRequest = (context, moduleName, platform) => {
  // Handle react-native-pager-view on web - use web-compatible version
  if (platform === 'web' && moduleName === 'react-native-pager-view') {
    const path = require('path');
    return {
      type: 'sourceFile',
      filePath: path.resolve(__dirname, 'react-native-pager-view.web.js'),
    };
  }
  
  // Use default resolution
  return context.resolveRequest(context, moduleName, platform);
};

module.exports = config;