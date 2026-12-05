import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [react()],
  define: {
    __APP_COMMIT_DATE__: JSON.stringify('2026-01-01T12:00:00Z'),
    __APP_COMMIT_SHA__: JSON.stringify('test000'),
    __APP_RECENT_COMMITS__: JSON.stringify([
      {
        sha: 'test000000000000000000000000000000000000',
        shortSha: 'test000',
        author: 'Paul',
        date: '2026-01-01T12:00:00Z',
        message: 'Commit de test initial',
        url: 'https://github.com/Satrog/mes-plantes/commit/test000000000000000000000000000000000000',
      },
    ]),
    __APP_GITHUB_REPO__: JSON.stringify('Satrog/mes-plantes'),
  },
  test: {
    environment: 'jsdom',
    include: ['tests/unit/**/*.test.{ts,tsx}'],
    setupFiles: ['tests/unit/setup.ts'],
    clearMocks: true,
    restoreMocks: true,
  },
})
