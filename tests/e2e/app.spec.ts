import { expect, test } from '@playwright/test'

const routes = ['/', '/timeline', '/table', '/import', '/stats']

const sampleLog = {
  record_id: 'rec_test',
  date: '2026-07-13',
  start_time: '23:30',
  end_time: '00:30',
  title: '测试记录',
  description: '用于自动测试',
  category: ['工作'],
  points_delta: 5,
  points_reason: '测试',
  mood_tags: ['执行'],
  intensity: '中',
  created_at: '2026-07-13T00:00:00.000Z',
  updated_at: '2026-07-13T00:00:00.000Z',
}

test.beforeEach(async ({ page }) => {
  await page.route('https://example.supabase.co/**', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify([sampleLog]),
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

test('single record deletion requires confirmation', async ({ page }) => {
  await page.goto('/table')
  await page.getByRole('button', { name: '删除记录：测试记录' }).click()
  await expect(page.getByText('确定要删除这条记录吗？此操作不可撤销。')).toBeVisible()
})
