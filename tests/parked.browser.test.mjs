import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import AxeBuilder from '@axe-core/playwright'
import { chromium } from 'playwright'

const out = new URL('../out/', import.meta.url)
const tags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']

test('parked notice is bilingual, accessible and self-contained in both themes', async () => {
  const html = await readFile(new URL('index.html', out))
  const headers = await readFile(new URL('_headers', out), 'utf8')
  const csp = headers.match(/^  content-security-policy: (.+)$/m)[1]
  const browser = await chromium.launch(process.env.PW_CHROMIUM_PATH ? { executablePath: process.env.PW_CHROMIUM_PATH } : {})
  try {
    const context = await browser.newContext({ reducedMotion: 'reduce' })
    const page = await context.newPage()
    const unexpected = []
    await page.route('**/*', (route) => {
      if (route.request().url() !== 'https://parked.test/') {
        unexpected.push(route.request().url())
        return route.abort()
      }
      return route.fulfill({ body: html, contentType: 'text/html', headers: { 'Content-Security-Policy': csp } })
    })
    for (const colorScheme of ['light', 'dark']) {
      await page.emulateMedia({ colorScheme })
      await page.goto('https://parked.test/')
      assert.equal(await page.title(), 'Anonymize')
      assert.equal(await page.locator('meta[name="robots"]').getAttribute('content'), 'noindex')
      assert.equal(await page.locator('script, a, link, meta[name="description"], meta[property]').count(), 0)
      assert.equal(await page.getByRole('heading', { level: 1 }).innerText(), 'Coming soon')
      assert.equal(await page.locator('p[lang="es"]').innerText(), 'Próximamente')
      const svg = await page.getByRole('img', { name: 'Anonymize' }).evaluate(async (img) => {
        await img.decode()
        return atob(img.currentSrc.split(',')[1])
      })
      assert.ok(svg.includes(colorScheme === 'dark' ? '#FFFFFF' : '#0B1B2B'))
      assert.ok(svg.includes('#1F8A57'))
      await page.keyboard.press('Tab')
      assert.equal(await page.evaluate(() => document.activeElement.tagName), 'BODY')
      for (const width of [160, 320, 375, 768, 1024, 1440]) {
        await page.setViewportSize({ width, height: 720 })
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width)
        assert.equal(await page.locator('body').evaluate((body) => getComputedStyle(body).backgroundColor),
          colorScheme === 'dark' ? 'rgb(17, 26, 36)' : 'rgb(247, 248, 250)')
      }
      const { violations } = await new AxeBuilder({ page }).withTags(tags).analyze()
      assert.deepEqual(violations, [])
    }
    assert.deepEqual(unexpected, [])
  } finally {
    await browser.close()
  }
})
