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
        try {
          const body = await readFile(resolve(root, '404.html'))
          response.writeHead(404, { 'Content-Type': 'text/html' }).end(body)
        } catch (fallbackError) {
          console.error('Static test server could not load 404 page:', fallbackError)
          response.writeHead(500).end('Static test server failed')
        }
      } else {
        console.error('Static test server failed:', error)
        response.writeHead(500).end('Static test server failed')
      }
    }
  })
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  let browser
  try {
    browser = await chromium.launch(process.env.PW_CHROMIUM_PATH ? { executablePath: process.env.PW_CHROMIUM_PATH } : undefined)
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

    // WCAG 1.4.10 reflow: the header logo (mark or lockup) never overlaps the language picker from 320 px up.
    for (const width of [320, 375, 399, 400, 600, 640, 1280]) {
      await page.setViewportSize({ width, height: 700 })
      await page.goto(`${base}/`)
      const { logo, picker, scrollWidth } = await page.evaluate(() => {
        const header = document.querySelector('header')
        const visible = [...header.querySelectorAll('a svg')].find((svg) => svg.getBoundingClientRect().width > 0)
        return {
          logo: visible.getBoundingClientRect().right,
          picker: header.querySelector('#language-select').getBoundingClientRect().left,
          scrollWidth: document.documentElement.scrollWidth,
        }
      })
      assert.ok(logo <= picker - 8, `header logo ends at ${logo} but the language picker starts at ${picker} (${width}px)`)
      assert.ok(scrollWidth <= width, `page scrolls sideways at ${width}px`)
    }
    await page.setViewportSize({ width: 1280, height: 720 })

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
    assert.match(await page.locator('.hero-subtitle-secondary').innerText(), /^Optional local AI via Ollama can suggest/)
    assert.equal(await page.locator('.hero-subtitle-secondary strong').textContent(), 'Ollama')
    await page.keyboard.press('Tab')
    assert.equal(await page.locator(':focus').getAttribute('href'), '#main-content')
    await page.keyboard.press('Tab')
    assert.equal(await page.locator(':focus').getAttribute('href'), '/')
    await page.keyboard.press('Tab')
    assert.equal(await page.locator(':focus').getAttribute('id'), 'language-select')
    await page.keyboard.press('Tab')
    assert.equal(await page.locator(':focus').getAttribute('aria-label'), 'Toggle theme')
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

    await page.locator('#language-select').selectOption('es')
    await page.getByRole('heading', { level: 1, name: 'Manual de usuario', exact: true }).waitFor()
    assert.equal(await page.locator('html').getAttribute('lang'), 'es')
    await page.waitForFunction(() => document.title === 'Manual de usuario de escritorio | Anonymize')
    await page.getByRole('link', { name: /Configuración/ }).click()
    await page.waitForURL(`${base}/manual/settings`)
    await page.getByRole('heading', { level: 1, name: 'Configuración', exact: true }).waitFor()
    await page.waitForFunction(() => document.title === 'Configuración | Manual de usuario de Anonymize Desktop')
    assert.equal(
      await page.locator('meta[name="description"]').getAttribute('content'),
      'Busca las preferencias de la aplicación y aprende qué controlan.',
    )
    assert.equal(
      await page.locator('meta[property="og:title"]').getAttribute('content'),
      'Configuración | Manual de usuario de Anonymize Desktop',
    )
    assert.equal(await page.locator('#chapter-optional-local-ai').textContent(), 'IA local opcional')
    assert.equal(await page.getByRole('region', { name: 'Tabla de referencia' }).count(), 1)
    await page.reload()
    await page.getByRole('heading', { level: 1, name: 'Configuración', exact: true }).waitFor()
    await page.locator('#language-select').selectOption('en')
    await page.getByRole('heading', { level: 1, name: 'Settings', exact: true }).waitFor()
    assert.equal(await page.locator('html').getAttribute('lang'), 'en')
    await page.waitForFunction(() => document.title === 'Settings | Anonymize Desktop User Manual')

    await page.locator('#language-select').selectOption('es')
    const spanishTitles = [
      'Manual de usuario', 'Primeros pasos', 'Perfiles', 'Configuración',
      'Anonimizar archivos', 'Resultados e historial', 'Solución de problemas',
    ]
    for (const theme of ['light', 'dark']) {
      await page.emulateMedia({ colorScheme: theme })
      for (const [index, route] of ['/manual', ...chapters.map((slug) => `/manual/${slug}`)].entries()) {
        await page.goto(`${base}${route}`)
        await page.getByRole('heading', { level: 1, name: spanishTitles[index], exact: true }).waitFor()
        await page.waitForFunction((value) => document.documentElement.classList.contains(value), theme)
        const results = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
          .analyze()
        assert.deepEqual(results.violations.map(({ id }) => id), [], `${theme} Spanish ${route} accessibility`)
        for (const width of [320, 375, 768, 1024, 1440]) {
          await page.setViewportSize({ width, height: 900 })
          assert.ok(await page.evaluate(() =>
            document.documentElement.scrollWidth <= document.documentElement.clientWidth,
          ), `${theme} Spanish ${route} should not overflow at ${width}px`)
        }
      }
    }
    await page.locator('a[href="/manual/settings#chapter-optional-local-ai"]').click()
    await page.waitForURL(`${base}/manual/settings#chapter-optional-local-ai`)
    await page.getByRole('heading', { level: 2, name: 'IA local opcional' }).waitFor()
    assert.equal(await page.locator('#chapter-optional-local-ai').textContent(), 'IA local opcional')

    // Headings keep their English ids in Spanish at every level, so each anchor link resolves in both languages.
    const chapterTitles = {
      en: ['Getting started', 'Profiles', 'Settings', 'Anonymizing files', 'Results and history', 'Troubleshooting'],
      es: spanishTitles.slice(1),
    }
    const englishHeadingIds = {}
    for (const language of ['en', 'es']) {
      await page.locator('#language-select').selectOption(language)
      await page.waitForFunction((value) => document.documentElement.lang === value, language)
      const anchorLinks = []
      for (const [index, slug] of chapters.entries()) {
        await page.goto(`${base}/manual/${slug}`)
        await page.getByRole('heading', { level: 1, name: chapterTitles[language][index], exact: true }).waitFor()
        const content = page.locator('.manual-content')
        const ids = await content.locator('h1, h2, h3, h4, h5, h6').evaluateAll((headings) => headings.map(({ id }) => id))
        assert.ok(ids.every(Boolean), `${language} ${slug}: every heading needs an id`)
        if (language === 'en') englishHeadingIds[slug] = ids
        else assert.deepEqual(ids, englishHeadingIds[slug], `${slug} Spanish heading ids`)
        for (const href of await content.locator('a[href*="#"]').evaluateAll((links) => links.map((link) => link.getAttribute('href')))) {
          anchorLinks.push({ from: slug, href })
        }
      }
      assert.ok(anchorLinks.length >= 2, `${language}: expected the troubleshooting cross-references`)
      for (const { from, href } of anchorLinks) {
        const url = new URL(href, `${base}/manual/${from}`)
        const target = chapters.indexOf(url.pathname.replace(/^\/manual\//, ''))
        assert.ok(target >= 0, `${language} ${from}: ${href} is not a manual chapter`)
        await page.goto(url.href)
        await page.getByRole('heading', { level: 1, name: chapterTitles[language][target], exact: true }).waitFor()
        const id = decodeURIComponent(url.hash.slice(1))
        assert.equal(await page.locator(`[id="${id}"]`).count(), 1, `${language} ${from}: ${href} has no target`)
      }
    }
    for (const [language, heading] of [['en', 'Delete old jobs automatically'], ['es', 'Eliminar trabajos antiguos automáticamente']]) {
      await page.locator('#language-select').selectOption(language)
      await page.waitForFunction((value) => document.documentElement.lang === value, language)
      // Leave the page first: the same URL again, hash included, would only scroll, not load.
      await page.goto(`${base}/manual`)
      const load = await page.goto(`${base}/manual/results-and-history#chapter-delete-old-jobs-automatically`)
      assert.ok(load, `${language}: expected a full page load, not a same-document scroll`)
      await page.getByRole('heading', { level: 3, name: heading, exact: true }).waitFor()
      const target = page.locator('#chapter-delete-old-jobs-automatically')
      assert.equal(await target.textContent(), heading, `${language} h3 anchor target`)
      await page.waitForFunction(() => {
        const { top } = document.getElementById('chapter-delete-old-jobs-automatically').getBoundingClientRect()
        return top >= 0 && top < innerHeight
      }, undefined, { timeout: 5_000 }).catch(() => assert.fail(`${language}: the h3 anchor target is not in view after loading`))
    }

    const spanishContext = await browser.newContext({ locale: 'es-ES' })
    const spanishPage = await spanishContext.newPage()
    await spanishPage.goto(base)
    await spanishPage.waitForFunction(() => document.documentElement.lang === 'es')
    assert.match(await spanishPage.locator('.hero-subtitle-secondary').innerText(), /^La IA local opcional mediante Ollama puede sugerir/)
    assert.equal(await spanishPage.locator('.hero-subtitle-secondary strong').textContent(), 'Ollama')
    await spanishPage.goto(`${base}/manual/profiles`)
    await spanishPage.getByRole('heading', { level: 1, name: 'Perfiles', exact: true }).waitFor()
    assert.equal(await spanishPage.locator('html').getAttribute('lang'), 'es')
    const missingResponse = await spanishPage.goto(`${base}/__ci_missing_route`)
    assert.equal(missingResponse.status(), 404)
    await spanishPage.getByRole('heading', { name: '404', exact: true }).waitFor()
    await spanishPage.waitForFunction(() => document.documentElement.lang === 'es')
    assert.equal(
      await spanishPage.getByText('This page could not be found.', { exact: true })
        .evaluate((element) => element.closest('[lang]')?.getAttribute('lang')),
      'en',
    )
    assert.equal(await spanishPage.title(), '404: This page could not be found.')
    for (const theme of ['light', 'dark']) {
      await spanishPage.emulateMedia({ colorScheme: theme })
      await spanishPage.waitForFunction((value) => document.documentElement.classList.contains(value), theme)
      // This context keeps motion on, so scan after the header's entrance fade rather than mid-fade.
      await spanishPage.waitForFunction(() => document.getAnimations().every(({ playState }) => playState !== 'running'))
      const results = await new AxeBuilder({ page: spanishPage })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .analyze()
      assert.deepEqual(results.violations.map(({ id }) => id), [], `${theme} 404 accessibility`)
    }
    await spanishPage.locator('#language-select').selectOption('en')
    await spanishPage.waitForFunction(() => document.documentElement.lang === 'en')
    assert.equal(await spanishPage.title(), '404: This page could not be found.')
    await spanishContext.close()
    assert.deepEqual(errors, [], 'Pages should not raise JavaScript errors')
  } finally {
    await browser?.close()
    server.closeAllConnections()
    await new Promise((resolve) => server.close(resolve))
  }
})
