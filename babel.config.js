module.exports = function (api) {
  api.cache(true);
  let plugins = [];

  plugins.push([
    'react-native-reanimated/plugin',
    {
      strict: false,
    },
  ]);

  // Resolve the ~ path alias to ./src at bundle time.
  // This mirrors the tsconfig "~/*": ["./src/*"] setting so both the TypeScript
  // compiler and Metro bundler agree on where ~ points.
  plugins.push([
    'module-resolver',
    {
      root: ['./src'],
      extensions: ['.ios.js', '.android.js', '.js', '.jsx', '.ts', '.tsx', '.json'],
      alias: {
        '~': './src',
      },
    },
  ]);

  return {
    presets: ['babel-preset-expo'],
    plugins,
  };
};
