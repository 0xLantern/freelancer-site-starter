import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist', '.ssr-dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
    },
  },
  {
    // The server entry is never hot-reloaded, and these pages share their
    // copy objects with the Arabic pages on purpose.
    files: ['src/entry-server.tsx', 'src/pages/CaseStudyPage.tsx', 'src/pages/InsightPost.tsx', 'src/pages/InsightPostAr.tsx'],
    rules: {
      'react-refresh/only-export-components': 'off',
    },
  },
])
