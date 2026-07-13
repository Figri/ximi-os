import { expect, test } from '@playwright/test'

const routes = ['/', '/timeline', '/table', '/import', '/stats']

test.beforeEach(async ({ page }) => {
  await page.route('https://example.supabase.co/**', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: '[]',
      headers: { 'content-range': '0-0/0' },
    })
  })
})

for (const route of routes) {
  test(`${route} renders without page overflow`, async ({ page }) => {
    await page.goto(route)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()

    const overflows = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    )
    expect(overflows).toBe(false)
  })
}
