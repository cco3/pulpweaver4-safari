// pulpweaver4's width tests (tests/widths) in Safari, driven over WebDriver
// (safaridriver). The workflow copies this file into the root of a
// pulpweaver4 checkout and runs it there:
//
//   npx vitest run --config vitest.safari.config.ts --project safari
//
// It repeats what pulpweaver4's vitest.config.ts gives its `webkit` project
// (the aliases, the test API's setup, the timeouts) with the WebdriverIO
// provider in place of Playwright, whose WebKit is Linux WPE, not Safari.
// If the main config's aliases or setup change, change them here too.
import { defineConfig } from 'vitest/config'
import { webdriverio } from '@vitest/browser-webdriverio'
import { fileURLToPath } from 'node:url'

const core = (path: string) => fileURLToPath(new URL(`packages/core/src/${path}`, import.meta.url))

export default defineConfig({
  resolve: {
    alias: [
      { find: /^pulpweaver4$/, replacement: core('index.ts') },
      { find: /^pulpweaver4\/test$/, replacement: core('test/index.ts') },
      { find: /^pulpweaver4\/test\/(runner|vitest)$/, replacement: core('test/$1.ts') },
    ],
  },
  test: {
    testTimeout: 60_000,
    hookTimeout: 60_000,
    projects: [
      {
        extends: true,
        test: {
          name: 'safari',
          include: ['tests/widths/**/*.test.ts'],
          globals: true,
          setupFiles: [core('test/vitest.ts')],
          // safaridriver drives one Safari window at a time.
          fileParallelism: false,
          browser: {
            enabled: true,
            // Safari has no headless mode.
            headless: false,
            provider: webdriverio(),
            instances: [{ browser: 'safari' }],
            screenshotFailures: false,
          },
        },
      },
    ],
  },
})
