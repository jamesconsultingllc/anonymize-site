import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { extname, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import test from 'node:test'
import AxeBuilder from '@axe-core/playwright'
import { chromium } from 'playwright'

const chapters = [
  'getting-started',
  'profiles',
  'settings',
  'anonymizing-files',
  'results-and-history',
  'troubleshooting',
]
const routes = ['/', '/privacy', '/manual', ...chapters.map((slug) => `/manual/${slug}`)]
const root = fileURLToPath(new URL('../out/', import.meta.url))
const types = {
  '.html': 'text/html',
  '.txt': 'text/x-component',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
}

test('public exports support accessible direct loads, responsive tables, and keyboard navigation', { timeout: 180_000 }, async () => {
  const server = createServer(async (request, response) => {
    try {
      const url = new URL(request.url, 'http://localhost')
      const pathname = decodeURIComponent(url.pathname)
      const suffix = request.headers.rsc === '1' || url.searchParams.has('_rsc') ? '.txt' : '.html'
      const route = pathname === '/' ? `/index${suffix}` : extname(pathname) ? pathname : `${pathname}${suffix}`
      const path = resolve(root, `.${route}`)
      if (!path.startsWith(`${root.replace(/[\\/]$/, '')}${sep}`)) {
        response.writeHead(400).end('Invalid path')
        return
      }
      const body = await readFile(path)
      response.writeHead(200, {
        'Content-Type': types[extname(path)] ?? 'application/octet-stream',
        'Cache-Control': 'no-store',
        Vary: 'RSC',
      }).end(body)
    } catch (error) {
      if (error.code === 'ENOENT') {
        response.writeHead(404).end('Not found')
      } else {
        console.error('Static test server failed:', error)
        response.writeHead(500).end('Static test server failed')
      }
    }
  })
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  let browser
  try {
    browser = await chromium.launch()
    const base = `http://127.0.0.1:${server.address().port}`
    const context = await browser.newContext({ reducedMotion: 'reduce' })
    const page = await context.newPage()
    const errors = []
    page.on('pageerror', (error) => errors.push(error.message))
    page.on('console', (message) => {
      if (message.type() === 'error' && /Content Security Policy/i.test(message.text())) {
        errors.push(message.text())
      }
    })
    await page.addInitScript(() => {
      localStorage.setItem('theme', matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
    })

    for (const theme of ['light', 'dark']) {
      await page.emulateMedia({ colorScheme: theme })
      for (const route of routes) {
        const response = await page.goto(`${base}${route}`)
        assert.equal(response.status(), 200, `${route} should load directly`)
        await page.getByRole('button', { name: 'Toggle theme' }).waitFor()
        await page.waitForFunction((value) => document.documentElement.classList.contains(value), theme)
        const results = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
          .analyze()
        assert.deepEqual(
          results.violations.map(({ id, nodes }) => ({
            id,
            nodes: nodes.map(({ target, failureSummary }) => ({ target, failureSummary })),
          })),
          [],
          `${theme} ${route} accessibility`,
        )
        for (const width of [320, 375, 768, 1024, 1440]) {
          await page.setViewportSize({ width, height: 900 })
          assert.ok(await page.evaluate(() =>
            document.documentElement.scrollWidth <= document.documentElement.clientWidth,
          ), `${theme} ${route} should not overflow at ${width}px`)
          for (const table of await page.getByRole('region', { name: 'Reference table' }).all()) {
            await table.focus()
            assert.equal(await table.evaluate((element) => element === document.activeElement), true)
            assert.notEqual(await table.evaluate((element) => getComputedStyle(element).outlineStyle), 'none')
            assert.equal(await table.evaluate((element) => {
              const { left, right } = element.getBoundingClientRect()
              return left >= 0 && right <= document.documentElement.clientWidth
            }), true)
          }
        }
      }
    }

    await page.goto(base)
    await page.getByRole('button', { name: 'Toggle theme' }).waitFor()
    await page.keyboard.press('Tab')
    assert.equal(await page.locator(':focus').getAttribute('href'), '#main-content')
    await page.keyboard.press('Tab')
    await page.keyboard.press('Tab')
    await page.keyboard.press('Tab')
    assert.equal(await page.locator(':focus').getAttribute('href'), '/manual')
    await page.keyboard.press('Enter')
    await page.waitForURL(`${base}/manual`)
    await page.getByRole('heading', { level: 1, name: 'User manual', exact: true }).waitFor()
    await page.locator('main a[href="/manual/getting-started"]').focus()
    await page.keyboard.press('Enter')
    await page.waitForURL(`${base}/manual/getting-started`)
    await page.getByRole('heading', { level: 1, name: 'Getting started', exact: true }).waitFor()
    for (const [index, slug] of chapters.entries()) {
      assert.equal(page.url(), `${base}/manual/${slug}`)
      const current = page.getByRole('navigation', { name: 'Manual chapters' }).locator('[aria-current="page"]')
      assert.equal(await current.getAttribute('href'), `/manual/${slug}`)
      const next = index < chapters.length - 1 ? `/manual/${chapters[index + 1]}` : '/manual'
      const link = index < chapters.length - 1
        ? page.getByRole('navigation', { name: 'Adjacent chapters' }).getByRole('link', { name: /Next chapter/ })
        : page.getByRole('link', { name: 'Manual home' })
      const title = index < chapters.length - 1 ? await link.locator('span.font-semibold').innerText() : 'User manual'
      await link.focus()
      await page.keyboard.press('Enter')
      await page.waitForURL(`${base}${next}`)
      await page.getByRole('heading', { level: 1, name: title, exact: true }).waitFor()
    }
    assert.deepEqual(errors, [], 'Pages should not raise JavaScript errors')
  } finally {
    await browser?.close()
    server.closeAllConnections()
    await new Promise((resolve) => server.close(resolve))
  }
})
