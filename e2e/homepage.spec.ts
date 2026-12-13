import { expect, test } from '@playwright/test'

test('the homepage loads and shows the work in progress heading', async ({ page }) => {
  const response = await page.goto('/')

  expect(response?.status()).toBe(200)
  await expect(
    page.getByRole('heading', { level: 1, name: 'work in progress', exact: true }),
  ).toBeVisible()
})
