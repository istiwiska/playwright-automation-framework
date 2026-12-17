import eslint from '@eslint/js';
import playwright from 'eslint-plugin-playwright';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  { ignores: ['node_modules', 'playwright-report', 'test-results'] },
  eslint.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['**/*.ts'],
    languageOptions: { parserOptions: { projectService: true } },
    // A missing await is the most common cause of flaky Playwright tests.
    rules: { '@typescript-eslint/no-floating-promises': 'error' },
  },
  { files: ['tests/**/*.ts'], ...playwright.configs['flat/recommended'] },
);
