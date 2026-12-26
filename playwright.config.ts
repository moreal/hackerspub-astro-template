import { defineConfig } from '@playwright/test'

const SITE_PORT = 4331
const GRAPHQL_PORT = 4332
const siteUrl = `http://127.0.0.1:${SITE_PORT}/hackerspub-astro-template/`
const graphqlUrl = `http://127.0.0.1:${GRAPHQL_PORT}/graphql`

export default defineConfig({
  expect: { toHaveScreenshot: { maxDiffPixels: 0 } },
  forbidOnly: Boolean(process.env.CI),
  fullyParallel: true,
  outputDir: 'node_modules/.tmp/visual-results',
  projects: [
    { name: 'mobile', use: { viewport: { height: 844, width: 390 } } },
    { name: 'desktop', use: { viewport: { height: 900, width: 1280 } } },
  ],
  reporter: 'list',
  snapshotPathTemplate:
    '{testDir}/baselines/{projectName}/{arg}-{platform}{ext}',
  testDir: 'visual',
  use: {
    baseURL: siteUrl,
    browserName: 'chromium',
    deviceScaleFactor: 1,
    locale: 'en-US',
    timezoneId: 'UTC',
  },
  webServer: [
    {
      command: 'node visual/graphqlServer.mjs',
      env: { PORT: String(GRAPHQL_PORT) },
      reuseExistingServer: false,
      url: graphqlUrl,
    },
    {
      command: `yarn astro build --config visual/astro.config.mjs && yarn astro preview --config visual/astro.config.mjs --host 127.0.0.1 --port ${SITE_PORT} --ignore-lock`,
      env: {
        GRAPHQL_ENDPOINT: graphqlUrl,
        HACKERSPUB_HANDLE: 'visual',
        LANG: 'en_US.UTF-8',
        MINIMUM_VISIBILITY: 'PUBLIC',
        SITE_DESCRIPTION: 'Visual regression fixtures',
        SITE_TITLE: 'Visual Blog',
        TZ: 'UTC',
      },
      reuseExistingServer: false,
      timeout: 120_000,
      url: siteUrl,
    },
  ],
})
