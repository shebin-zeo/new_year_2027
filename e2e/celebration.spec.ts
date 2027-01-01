import { readFile } from 'node:fs/promises'
import { expect, test } from '@playwright/test'

test('switches to the celebration at local midnight', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-31T23:59:58+05:30'))
  await page.goto('/')

  await expect(page.locator('.hero-title')).toContainText('The best is')
  await expect(page.locator('.app-shell')).not.toHaveClass(/celebrating/)
  await expect(page.getByRole('button', { name: 'Enable fireworks sound' })).toHaveCount(0)

  await page.clock.setFixedTime(new Date('2027-01-01T00:00:01+05:30'))
  await expect(page.locator('.hero-title')).toContainText('Year 2027')
  await expect(page.locator('.app-shell')).toHaveClass(/celebrating/)
  const sound = page.getByRole('button', { name: 'Enable fireworks sound' })
  await expect(sound).toBeVisible()
  await expect(sound).toHaveAttribute('aria-pressed', 'false')
  await sound.click()
  await expect(page.locator('.sound-toggle')).toHaveAttribute('aria-pressed', 'true')
  await expect.poll(() => page.evaluate(() => localStorage.getItem('midnight-2027-fireworks-sound'))).toBe('true')
})

test('keeps a pinned wish and its like after reload', async ({ page }) => {
  await page.goto('/')
  const wall = page.locator('#wish-wall')
  const wish = 'More small adventures in 2027'

  await wall.getByLabel('YOUR WISH FOR 2027').fill(wish)
  await wall.getByLabel('SIGN IT (OPTIONAL)').fill('Mira')
  await wall.getByRole('button', { name: 'Rose theme' }).click()
  await wall.getByRole('button', { name: 'Pin my wish' }).click()

  await expect(wall.locator('.wish-card').filter({ hasText: wish })).toBeVisible()
  await page.reload()
  await wall.getByRole('button', { name: 'My wishes' }).click()
  await expect(wall.locator('.wish-card')).toHaveCount(1)
  await expect(wall.locator('.wish-card')).toContainText(wish)

  await wall.getByRole('button', { name: 'Like wish from Mira' }).click()
  await page.reload()
  await wall.getByRole('button', { name: 'Liked wishes' }).click()
  await expect(wall.locator('.wish-card').filter({ hasText: wish })).toBeVisible()
  await expect(wall.getByRole('button', { name: 'Unlike wish from Mira' })).toBeVisible()
})

test('saves goal progress and resets it when the goal changes', async ({ page }) => {
  await page.goto('/')
  const capsule = page.locator('#time-capsule')

  await capsule.getByRole('tab', { name: /2027/ }).click()
  await capsule.getByRole('button', { name: 'Edit your notes' }).click()
  await capsule.getByRole('textbox', { name: /A dream/ }).fill('Learn to paint')
  await capsule.getByRole('button', { name: 'Done editing' }).click()

  await page.reload()
  await capsule.getByRole('tab', { name: /2027/ }).click()
  await expect(capsule.getByText('Learn to paint')).toBeVisible()
  const progress = capsule.getByRole('progressbar', { name: '2027 goals completed' })
  await expect(progress).toHaveAttribute('aria-valuenow', '0')

  await capsule.getByRole('button', { name: 'Mark goal 1 complete' }).click()
  await expect(progress).toHaveAttribute('aria-valuenow', '1')
  await page.reload()
  await capsule.getByRole('tab', { name: /2027/ }).click()
  await expect(capsule.getByRole('button', { name: 'Mark goal 1 incomplete' })).toHaveAttribute('aria-pressed', 'true')
  await expect(progress).toHaveAttribute('aria-valuenow', '1')

  await capsule.getByRole('button', { name: 'Edit your notes' }).click()
  await capsule.getByRole('textbox', { name: /A dream/ }).fill('Learn to paint landscapes')
  await capsule.getByRole('button', { name: 'Done editing' }).click()
  await expect(progress).toHaveAttribute('aria-valuenow', '0')
})

test('downloads a personalized greeting card PNG', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Create a greeting' }).click()
  const dialog = page.getByRole('dialog')

  await dialog.getByLabel('TO', { exact: true }).fill('Avery')
  await dialog.getByLabel('FROM', { exact: true }).fill('Mira')
  await dialog.getByLabel('YOUR MESSAGE').fill('A bright new chapter begins!')
  await expect(dialog.locator('.greeting-card')).toContainText('Avery')
  await expect(dialog.locator('.greeting-card')).toContainText('Mira')

  const downloadPromise = page.waitForEvent('download')
  await dialog.getByRole('button', { name: 'Download high-res PNG' }).click()
  const download = await downloadPromise
  expect(download.suggestedFilename()).toBe('midnight-2027-greeting.png')
  expect(await download.failure()).toBeNull()
  const png = await readFile(await download.path())
  expect(png.subarray(1, 4).toString()).toBe('PNG')
  expect(png.readUInt32BE(16)).toBe(1320)
  expect(png.readUInt32BE(20)).toBe(1680)
})
