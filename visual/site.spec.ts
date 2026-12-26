import { expect, type Page, test as base } from '@playwright/test'
import { articleContentVariants, NOW } from './fixtures.mjs'

const test = base.extend<{ browserErrors: string[] }>({
  browserErrors: [
    async ({ page }, use) => {
      const errors: string[] = []
      page.on('pageerror', (error) => errors.push(error.message))
      page.on('console', (message) => {
        if (message.type() === 'error' || message.type() === 'warning') {
          errors.push(message.text())
        }
      })
      await use(errors)
      expect(errors).toEqual([])
    },
    { auto: true },
  ],
})

async function open(page: Page, path: string) {
  await page.clock.setFixedTime(NOW)
  await page.goto(path)
  await expect(page.locator('astro-island[ssr]')).toHaveCount(0)
}

const pages = {
  about: 'about',
  tags: 'tags',
  tag: 'tag/web',
  'post-original': 'posts/2025/hello',
  'post-translation': 'posts/2025/hello/ko',
  'post-plain': 'posts/2025/yesterday',
}

for (const [name, path] of Object.entries(pages)) {
  test(`page: ${name}`, async ({ page }) => {
    await open(page, path)
    await expect(page).toHaveScreenshot(`page-${name}.png`, { fullPage: true })
  })
}

test('home lists articles with relative times', async ({ page }) => {
  await open(page, './')
  const times = page.locator('article time')
  await expect(times).toHaveText([
    '30 seconds ago',
    '15 minutes ago',
    '3 hours ago',
    'yesterday',
    '3 months ago',
    '3 years ago',
  ])
  await expect(times.first()).toHaveAttribute(
    'title',
    /^6\/15\/2025, 11:59:30\sAM$/,
  )
  await expect(times.first()).toHaveAttribute(
    'datetime',
    '2025-06-15T11:59:30Z',
  )
  await expect(page).toHaveScreenshot('page-home.png', { fullPage: true })
})

for (const variant of Object.keys(articleContentVariants)) {
  test(`ArticleContent: ${variant}`, async ({ page }) => {
    await open(page, `visual/article-content/${variant}`)
    await expect(page).toHaveScreenshot(`article-content-${variant}.png`, {
      fullPage: true,
    })
  })
}

test('ArticleContent switches languages', async ({ page }) => {
  await open(page, 'visual/article-content/translated')
  const select = page.getByLabel('Language:')
  const heading = page.getByRole('heading', { level: 1 })
  await expect(select).toHaveValue('en')
  await expect(select.locator('option')).toHaveText(['en (Original)', 'ko'])

  await select.selectOption('ko')
  await expect(heading).toHaveText('Translated title')
  await expect(page.getByText('Translated from en')).toBeVisible()
  await expect(page.locator('time')).toHaveAttribute(
    'datetime',
    '2025-06-14T09:00:00Z',
  )
  await expect(page).toHaveScreenshot('article-content-switched.png', {
    fullPage: true,
  })

  await select.selectOption('en')
  await expect(heading).toHaveText('Hello from the fediverse')
  await expect(page.getByText('Translated from')).toHaveCount(0)
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('home falls back to absolute dates', async ({ page }) => {
    await page.goto('./')
    await expect(page.locator('article time').first()).toHaveText('6/15/2025')
    await expect(page).toHaveScreenshot('no-js-home.png', { fullPage: true })
  })

  test('ArticleContent is server-rendered', async ({ page }) => {
    await page.goto('visual/article-content/default-language')
    await expect(page.getByLabel('Language:')).toHaveValue('ko')
    await expect(page).toHaveScreenshot('no-js-article-content.png', {
      fullPage: true,
    })
  })
})
