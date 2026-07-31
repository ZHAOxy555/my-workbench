module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: [
      // Reanimated 必须放在最前面
      'react-native-reanimated/plugin',
    ],
  };
};
