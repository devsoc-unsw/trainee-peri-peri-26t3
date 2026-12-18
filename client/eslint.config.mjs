import tseslint from 'typescript-eslint'
import oneStageValue, { noExhaustiveDepsDisable } from './scripts/lint-one-stage-value.mjs'

export default [
  {
    files: ['src/**/*.{ts,tsx}'],
    languageOptions: {
      parser: tseslint.parser,
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
    plugins: {
      '@typescript-eslint': tseslint.plugin,
      'state-machines': {
        rules: {
          'one-stage-value': oneStageValue,
          'no-exhaustive-deps-disable': noExhaustiveDepsDisable,
        },
      },
    },
    rules: {
      'state-machines/one-stage-value': ['error', { checkMultipleNullableStates: true }],
      'state-machines/no-exhaustive-deps-disable': 'error',
      '@typescript-eslint/switch-exhaustiveness-check': [
        'error', { considerDefaultExhaustiveForUnions: false },
      ],
    },
  },
]
