// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ['dist/*', 'src/web/**'],
  },
  {
    // The React Compiler diagnostics flag patterns the ported web logic relies on.
    rules: {
      'react-hooks/refs': 'off',
      'react-hooks/static-components': 'off',
      'react-hooks/set-state-in-effect': 'off',
      'react-hooks/immutability': 'off',
      'import/namespace': 'off',
    },
  },
  {
    files: ['tools/**'],
    languageOptions: { globals: { Buffer: 'readonly' } },
  },
]);
