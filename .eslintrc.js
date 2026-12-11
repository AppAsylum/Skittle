module.exports = {
  root: true,
  extends: '@react-native',
  ignorePatterns: ['ios/', 'android/', 'vendor/'],
  rules: {
    // Small one-off inline styles ({flex: 1}) are used on purpose.
    'react-native/no-inline-styles': 'off',
  },
  overrides: [{ files: ['__tests__/**', 'jest/**'], env: { jest: true } }],
};
