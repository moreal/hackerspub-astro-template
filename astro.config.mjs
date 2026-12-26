import { defineConfig } from 'astro/config'
import solid from '@astrojs/solid-js'
import sitemap from '@astrojs/sitemap'

export default defineConfig({
  site: 'https://moreal.github.io', // Change this to your actual site URL
  base: '/hackerspub-astro-template',
  output: 'static',
  compressHTML: true,
  integrations: [solid(), sitemap()],
})
