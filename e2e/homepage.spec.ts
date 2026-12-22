import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'

async function layout(page: Page) {
  await page.evaluate(() => document.fonts.ready.then(() => undefined))
  return Promise.all([
    page.locator('.display').boundingBox(),
    page.getByRole('link', { name: 'About me' }).boundingBox(),
    page.getByRole('link', { name: 'Blog' }).boundingBox(),
    page.locator('.shard').boundingBox(),
  ])
}

for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
  test.describe(`navigation at ${viewport.width}px`, () => {
    test.use({ viewport })
    test('the homepage shows Samuel Cox and links to About me and Blog', async ({ page }) => {
      await page.route('**/api/v1/blogs', (route) => route.fulfill({
        json: { items: [{ id: 'b6f7e9f1-dc7c-40be-aaf0-6f492e780263', title: 'Getting started with OpenSearch' }] },
      }))
      await page.route('**/api/v1/blogs/b6f7e9f1-dc7c-40be-aaf0-6f492e780263', (route) => route.fulfill({
        json: {
          id: 'b6f7e9f1-dc7c-40be-aaf0-6f492e780263',
          title: 'Getting started with OpenSearch',
          bodyHtml: '<p>Article content</p>'.repeat(100),
        },
      }))
      const response = await page.goto('/')

      expect(response?.status()).toBe(200)
      await expect(
        page.getByRole('heading', { level: 1, name: 'Samuel Cox', exact: true }),
      ).toBeVisible()
      const homeLayout = await layout(page)
      const skyline = await page.locator('.skyline').elementHandle()

      await page.getByRole('link', { name: 'About me' }).click()
      await expect(page).toHaveURL('/about/')
      await expect(page.getByRole('heading', { level: 1, name: 'About me' })).toBeVisible()
      await expect(page.getByText("Hi, I'm Samuel Cox, a Senior Software Engineer at Cenosco.")).toBeVisible()
      await expect(page.getByRole('link', { name: 'opensearch-net' })).toHaveAttribute(
        'href', 'https://github.com/opensearch-project/opensearch-net',
      )
      await expect(page).toHaveTitle('About me | Samuel Cox')
      expect(await skyline.evaluate((element) => element === document.querySelector('.skyline'))).toBe(true)
      expect(await layout(page)).toEqual(homeLayout)

      await page.getByRole('link', { name: 'Home' }).click()
      await expect(page).toHaveURL('/')
      await page.getByRole('link', { name: 'Blog' }).click()
      await expect(page).toHaveURL('/blog/')
      await expect(page.getByRole('heading', { level: 1, name: 'Blog' })).toBeVisible()
      await expect(page.getByRole('searchbox', { name: 'Search posts' })).toBeVisible()
      const post = page.getByRole('list', { name: 'Blog posts' })
        .getByRole('button', { name: 'Getting started with OpenSearch' })
      const scene = page.locator('.night-scene')
      const riverHeight = await scene.evaluate((element) => getComputedStyle(element, '::after').height)
      await post.click()
      await expect(page.getByRole('heading', { level: 2, name: 'Getting started with OpenSearch' })).toBeVisible()
      expect(await scene.evaluate((element) => getComputedStyle(element, '::after').height)).toBe(riverHeight)
      expect(await skyline.evaluate((element) => element === document.querySelector('.skyline'))).toBe(true)

      await page.goBack()
      await expect(page.getByRole('heading', { level: 1, name: 'Samuel Cox' })).toBeVisible()
      await page.goBack()
      await expect(page.getByRole('heading', { level: 1, name: 'About me' })).toBeVisible()
      await page.goForward()
      await expect(page.getByRole('heading', { level: 1, name: 'Samuel Cox' })).toBeVisible()
      expect(await skyline.evaluate((element) => element === document.querySelector('.skyline'))).toBe(true)
    })
  })
}
