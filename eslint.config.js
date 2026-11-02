import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'

/*
  Плоский конфиг ESLint 10. Запуск: npm run lint (автоправка: npm run lint:fix).
  Линтер ловит то, чего не видит компилятор: типы и неиспользованные переменные проверяет tsc,
  здесь они не дублируются.
*/

const reactHooksRecommended = reactHooks.configs.flat['recommended-latest']

export default defineConfig([
  globalIgnores(['dist/**', 'coverage/**']),

  {
    files: ['**/*.{js,mjs,ts,tsx}'],
    extends: [js.configs.recommended],
    rules: {
      'no-console': ['warn', { allow: ['warn', 'error'] }],
      // Неразрывный пробел в русской типографике ставится осознанно: в строках и разметке он разрешён
      'no-irregular-whitespace': ['error', { skipStrings: true, skipTemplates: true, skipJSXText: true }],
      eqeqeq: ['error', 'always', { null: 'ignore' }],
      'prefer-const': ['error', { destructuring: 'all' }],
    },
  },

  {
    files: ['*.config.{js,ts}'],
    languageOptions: { globals: globals.node },
  },

  {
    files: ['src/**/*.{ts,tsx}'],
    languageOptions: { globals: globals.browser },
  },

  {
    files: ['**/*.{ts,tsx}'],
    extends: [tseslint.configs.recommended],
    rules: {
      'no-undef': 'off',
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_', caughtErrorsIgnorePattern: '^_', ignoreRestSiblings: true },
      ],
    },
  },

  {
    files: ['src/**/*.tsx'],
    ...reactHooksRecommended,
  },
])
