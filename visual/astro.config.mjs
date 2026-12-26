import baseConfig from '../astro.config.mjs'

const fixturePages = {
  name: 'visual-fixture-pages',
  hooks: {
    'astro:config:setup': ({ injectRoute }) => {
      injectRoute({
        pattern: '/visual/article-content/[variant]',
        entrypoint: './visual/pages/articleContentFixture.astro',
      })
    },
  },
}

export default {
  ...baseConfig,
  outDir: './node_modules/.tmp/visual-site',
  integrations: [...baseConfig.integrations, fixturePages],
}
