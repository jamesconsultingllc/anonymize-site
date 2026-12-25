import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { createServer } from 'node:http'
import { extname, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import test from 'node:test'
import AxeBuilder from '@axe-core/playwright'
import { chromium } from 'playwright'

const chapters = [
  'anonymizing-files',
  'profiles',
  'settings',
  'chat',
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
const expectChapterTitle = async (page, title) => {
  await page.locator('article').getByRole('heading', { level: 1, name: title, exact: true }).waitFor()
}
const expectSpanishReferenceTable = async (page) => {
  const region = page.getByRole('region', { name: 'Tabla de referencia' })
  await region.first().waitFor()
  assert.equal(await region.count(), 1)
}
const expectThemeScreenshots = async (page, theme, route) => {
  const content = page.locator('.manual-content')
  assert.equal(await content.locator('h1').count(), 0, `${route} should not repeat its chapter title`)
  const visible = content.getByRole('img')
  const all = content.locator('img')
  assert.ok(await visible.count() > 0, `${route} should show screenshots`)
  assert.equal((await visible.count()) * 2, await all.count(), `${route} should expose only one screenshot per pair`)
  for (const image of await visible.all()) {
    assert.match(await image.getAttribute('src'), new RegExp(`-${theme}\\.png$`))
    assert.ok((await image.getAttribute('alt')).trim(), `${route} needs useful alternative text`)
  }
}
const expectDarkManualText = async (page, route) => {
  const muted = await page.locator('.manual .text-muted-foreground:not([aria-current="page"])').evaluateAll((elements) =>
    elements.map((element) => ({ text: element.textContent.trim(), color: getComputedStyle(element).color })),
  )
  for (const { text, color } of muted) {
    const components = color.match(/\d+/g)?.slice(0, 3).map(Number)
    assert.ok(components?.every((component) => component >= 220), `${route}: "${text}" is not near-white: ${color}`)
  }
  const current = page.locator('.manual nav [aria-current="page"]')
  if (await current.count()) {
    assert.match(await current.evaluate((element) => getComputedStyle(element).textDecorationLine), /underline/)
  }
}

test('public exports support accessible direct loads, responsive tables, and keyboard navigation', { timeout: 180_000 }, async () => {
  const csp = execFileSync('python3', ['-c', `
import sys
from pathlib import Path
sys.path.insert(0, '.github/workers')
from assets import full_export_policy
print(full_export_policy(Path('out'), verify=True))
`], { encoding: 'utf8' }).trim()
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
        'Content-Security-Policy': csp,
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
    for (const theme of ['light', 'dark']) {
      for (const chapter of chapters) {
        const imageContext = await browser.newContext({ colorScheme: theme, reducedMotion: 'reduce' })
        const imagePage = await imageContext.newPage()
        const requests = []
        imagePage.on('request', (request) => {
          if (/\/manual\/images\/.*\.png$/.test(new URL(request.url()).pathname)) requests.push(new URL(request.url()).pathname)
        })
        await imagePage.goto(`${base}/manual/${chapter}`)
        await imagePage.waitForFunction((value) => document.documentElement.classList.contains(value), theme)
        const opposite = theme === 'light' ? 'dark' : 'light'
        const loadScreenshots = async (activeTheme) => {
          const images = imagePage.locator(`.manual-content img[src$="-${activeTheme}.png"]`)
          assert.ok(await images.count() > 0)
          for (const image of await images.all()) {
            // Hydration and language changes replace the image elements, so find and
            // scroll the current one on every poll instead of holding a handle to it.
            await imagePage.waitForFunction((src) => {
              const image = [...document.images].find((item) => item.getAttribute('src') === src)
              image?.scrollIntoView({ block: 'center' })
              return image?.complete && image.naturalWidth > 0
            }, await image.getAttribute('src'))
          }
        }
        await loadScreenshots(theme)
        for (const image of await imagePage.locator('.manual-content img').all()) {
          const src = await image.getAttribute('src')
          const png = await readFile(resolve(root, `.${src}`))
          assert.equal(await image.getAttribute('width'), String(png.readUInt32BE(16)), `${src}: width`)
          assert.equal(await image.getAttribute('height'), String(png.readUInt32BE(20)), `${src}: height`)
        }
        assert.ok(requests.some((src) => src.endsWith(`-${theme}.png`)), `${chapter}: expected ${theme} requests`)
        assert.deepEqual(requests.filter((src) => src.endsWith(`-${opposite}.png`)), [], `${chapter}: hidden ${opposite} downloads`)
        await imagePage.getByRole('button', { name: 'Toggle theme' }).click()
        await imagePage.waitForFunction((value) => document.documentElement.classList.contains(value), opposite)
        await loadScreenshots(opposite)
        assert.ok(requests.some((src) => src.endsWith(`-${opposite}.png`)), `${chapter}: switched screenshots must load`)
        const anchors = {
          'anonymizing-files': ['chapter-choose-and-process-files', 'chapter-review-outputs-and-jobs'],
          profiles: ['chapter-enter-identities', 'chapter-choose-which-values-to-replace'],
          settings: ['chapter-output-folder', 'chapter-ocr-mode', 'chapter-connect-a-provider'],
          chat: ['chapter-follow-reply-progress', 'chapter-read-the-reply'],
        }
        for (const id of anchors[chapter]) {
          await imagePage.evaluate((hash) => { window.location.hash = hash }, id)
          await imagePage.waitForFunction((hash) => {
            const target = document.getElementById(hash)
            const top = target.getBoundingClientRect().top
            return location.hash === `#${hash}` &&
              top >= document.querySelector('header').getBoundingClientRect().bottom && top < innerHeight
          }, id)
        }
        await imageContext.close()
      }
    }
    const noScriptContext = await browser.newContext({ javaScriptEnabled: false })
    const noScriptPage = await noScriptContext.newPage()
    await noScriptPage.goto(`${base}/manual/profiles`)
    for (const image of await noScriptPage.locator('.manual-content img[src$="-light.png"]').all()) {
      await image.scrollIntoViewIfNeeded()
      await noScriptPage.waitForFunction((src) => {
        const image = [...document.images].find((item) => item.getAttribute('src') === src)
        return image?.complete && image.naturalWidth > 0
      }, await image.getAttribute('src'))
    }
    await noScriptContext.close()
    const context = await browser.newContext({ reducedMotion: 'reduce' })
    const page = await context.newPage()
    const errors = []
    page.on('pageerror', (error) => errors.push(error.message))
    page.on('console', (message) => {
      if (message.type() === 'error' && /Content Security Policy/i.test(message.text())) {
        errors.push(message.text())
      }
    })
    await page.setContent('<article><h1>English</h1></article><div role="region" aria-label="Reference table">Table</div>')
    await page.evaluate(() => {
      setTimeout(() => {
        document.querySelector('h1').textContent = 'Español'
      }, 200)
    })
    await expectChapterTitle(page, 'Español')
    await page.evaluate(() => {
      setTimeout(() => {
        document.querySelector('[role=region]').setAttribute('aria-label', 'Tabla de referencia')
      }, 200)
    })
    await expectSpanishReferenceTable(page)
    await page.addInitScript(() => {
      localStorage.setItem('theme', matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
    })

    // Every heading from the previous manual remains reachable in both languages.
    const historicalAnchors = [
      ['getting-started', 'chapter-get-started', 'anonymizing-files', 'chapter-choose-and-process-files'],
      ['profiles', 'chapter-enter-identities', 'profiles', 'chapter-choose-which-values-to-replace'],
      ['profiles', 'chapter-save-changes-deliberately', 'profiles', 'chapter-create-a-profile'],
      ['settings', 'chapter-output-folder', 'settings', 'chapter-defaults'],
      ['settings', 'chapter-ocr-mode', 'settings', 'chapter-ocr-and-engine'],
      ['settings', 'chapter-optional-local-ai', 'settings', 'chapter-optional-local-ai'],
      ['settings', 'chapter-export-diagnostics', 'settings', 'chapter-export-diagnostics'],
      ['results-and-history', 'chapter-retry-a-job-or-tidy-history', 'anonymizing-files', 'chapter-review-outputs-and-jobs'],
      ['results-and-history', 'chapter-delete-old-jobs-automatically', 'settings', 'chapter-keep-job-history-and-export-diagnostics'],
      ['troubleshooting', 'chapter-privacy-and-current-limitations', 'profiles', 'chapter-protect-profile-data'],
    ]
    const historicalDestinationTitles = {
      en: { 'anonymizing-files': 'Anonymize files', profiles: 'Create and edit profiles', settings: 'Change settings' },
      es: { 'anonymizing-files': 'Procesar archivos', profiles: 'Crear y editar perfiles', settings: 'Cambiar la configuración' },
    }
    for (const language of ['en', 'es']) {
      await page.goto(`${base}/manual`)
      await page.locator('#language-select').selectOption(language)
      await page.waitForFunction((value) => document.documentElement.lang === value, language)
      for (const [source, oldId, destination, headingId] of historicalAnchors) {
        await page.goto(`${base}/manual/${source}#${oldId}`)
        const redirected = source !== destination
        const destinationId = redirected ? headingId : oldId
        await page.waitForURL(`${base}/manual/${destination}#${destinationId}`)
        await expectChapterTitle(page, historicalDestinationTitles[language][destination])
        const heading = page.locator(`#${headingId}`)
        await heading.waitFor()
        const target = page.locator(`[id="${destinationId}"]`)
        assert.equal(await target.count(), 1, `${language} ${source}#${oldId}`)
        assert.equal(await target.evaluate((element) => element.closest('h2, h3')?.id), headingId)
        await page.waitForFunction((id) => {
          const element = document.getElementById(id)
          const { top } = element.getBoundingClientRect()
          const headerBottom = document.querySelector('header').getBoundingClientRect().bottom
          return top >= headerBottom && top < innerHeight
        }, destinationId, { timeout: 5_000 })
      }
    }
    await page.locator('#language-select').selectOption('en')
    await page.waitForFunction(() => document.documentElement.lang === 'en')

    // WCAG 1.4.10 reflow: the header logo (mark or lockup) never overlaps the language picker from 320 px up.
    for (const width of [320, 375, 399, 400, 600, 640, 720, 768, 1280]) {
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
      // The fixed header must not cover the hero title (720 px is 1440 px at 200% zoom).
      assert.ok(await page.evaluate(() =>
        document.querySelector('h1').getBoundingClientRect().top >= document.querySelector('header').getBoundingClientRect().bottom,
      ), `the header covers the title at ${width}px`)
    }
    await page.setViewportSize({ width: 1280, height: 720 })

    for (const theme of ['light', 'dark']) {
      await page.emulateMedia({ colorScheme: theme })
      for (const route of routes) {
        const response = await page.goto(`${base}${route}`)
        assert.equal(response.status(), 200, `${route} should load directly`)
        await page.getByRole('button', { name: 'Toggle theme' }).waitFor()
        await page.waitForFunction((value) => document.documentElement.classList.contains(value), theme)
        if (theme === 'dark' && route.startsWith('/manual')) await expectDarkManualText(page, route)
        if (/^\/manual\/[^/]+$/.test(route)) {
          await expectThemeScreenshots(page, theme, route)
          const images = page.locator('.manual-content img')
          assert.ok(await images.count() > 0, `${route} should include Desktop screenshots`)
          assert.equal(
            await images.evaluateAll((elements) =>
              elements.every((image) => image.alt.trim()),
            ),
            true,
            `${route} screenshots should have alternative text`,
          )
        }
        const results = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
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

    await page.emulateMedia({ colorScheme: 'light' })
    await page.goto(`${base}/manual/chat`)
    await page.waitForFunction(() => document.documentElement.classList.contains('light'))
    await expectThemeScreenshots(page, 'light', 'theme switch')
    await page.getByRole('button', { name: 'Toggle theme' }).click()
    await page.waitForFunction(() => document.documentElement.classList.contains('dark'))
    await expectThemeScreenshots(page, 'dark', 'theme switch')
    await page.getByRole('button', { name: 'Toggle theme' }).click()
    await page.waitForFunction(() => document.documentElement.classList.contains('light'))
    await expectThemeScreenshots(page, 'light', 'theme switch')

    await page.goto(base)
    await page.getByRole('button', { name: 'Toggle theme' }).waitFor()
    assert.match(await page.locator('.hero-subtitle-secondary').innerText(), /^Optional local AI via Ollama helps find/)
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
    await page.locator('main a[href="/manual/anonymizing-files"]').focus()
    await page.keyboard.press('Enter')
    await page.waitForURL(`${base}/manual/anonymizing-files`)
    await expectChapterTitle(page, 'Anonymize files')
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
      if (index < chapters.length - 1) await expectChapterTitle(page, title)
    }

    await page.locator('#language-select').selectOption('es')
    await page.getByRole('heading', { level: 1, name: 'Manual de usuario', exact: true }).waitFor()
    assert.equal(await page.locator('html').getAttribute('lang'), 'es')
    await page.waitForFunction(() => document.title === 'Manual de usuario de escritorio | Anonymize')
    await page.getByRole('link', { name: /configuración/i }).click()
    await page.waitForURL(`${base}/manual/settings`)
    await expectChapterTitle(page, 'Cambiar la configuración')
    await page.waitForFunction(() => document.title === 'Cambiar la configuración | Manual de usuario de Anonymize Desktop')
    assert.equal(
      await page.locator('meta[name="description"]').getAttribute('content'),
      'Configura la carpeta de salida, el OCR, los proveedores y el historial.',
    )
    assert.equal(
      await page.locator('meta[property="og:title"]').getAttribute('content'),
      'Cambiar la configuración | Manual de usuario de Anonymize Desktop',
    )
    assert.equal(await page.locator('#chapter-connect-a-provider').textContent(), 'Conecta un proveedor')
    await page.goto(`${base}/manual/profiles`)
    await expectSpanishReferenceTable(page)
    await page.reload()
    await expectChapterTitle(page, 'Crear y editar perfiles')
    await page.goto(`${base}/manual/settings`)
    await page.locator('#language-select').selectOption('en')
    await expectChapterTitle(page, 'Change settings')
    assert.equal(await page.locator('html').getAttribute('lang'), 'en')
    await page.waitForFunction(() => document.title === 'Change settings | Anonymize Desktop User Manual')

    await page.locator('#language-select').selectOption('es')
    const spanishTitles = [
      'Manual de usuario', 'Procesar archivos', 'Crear y editar perfiles',
      'Cambiar la configuración', 'Chatear con un proveedor de IA',
    ]
    for (const theme of ['light', 'dark']) {
      await page.emulateMedia({ colorScheme: theme })
      for (const [index, route] of ['/manual', ...chapters.map((slug) => `/manual/${slug}`)].entries()) {
        await page.goto(`${base}${route}`)
        if (index > 0) await expectChapterTitle(page, spanishTitles[index])
        await page.waitForFunction((value) => document.documentElement.classList.contains(value), theme)
        if (theme === 'dark') await expectDarkManualText(page, `Spanish ${route}`)
        if (index > 0) await expectThemeScreenshots(page, theme, `Spanish ${route}`)
        const results = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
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
    await page.goto(`${base}/manual/chat`)
    await page.locator('a[href="/manual/settings#chapter-connect-a-provider"]').click()
    await page.waitForURL(`${base}/manual/settings#chapter-connect-a-provider`)
    await page.getByRole('heading', { level: 2, name: 'Conecta un proveedor' }).waitFor()
    assert.equal(await page.locator('#chapter-connect-a-provider').textContent(), 'Conecta un proveedor')

    // Headings keep their English ids in Spanish at every level, so each anchor link resolves in both languages.
    const chapterTitles = {
      en: ['Anonymize files', 'Create and edit profiles', 'Change settings', 'Chat with an AI provider'],
      es: spanishTitles.slice(1),
    }
    const englishHeadingIds = {}
    for (const language of ['en', 'es']) {
      await page.locator('#language-select').selectOption(language)
      await page.waitForFunction((value) => document.documentElement.lang === value, language)
      const anchorLinks = []
      for (const [index, slug] of chapters.entries()) {
        await page.goto(`${base}/manual/${slug}`)
        await expectChapterTitle(page, chapterTitles[language][index])
        const content = page.locator('.manual-content')
        const ids = await content.locator('h1, h2, h3, h4, h5, h6').evaluateAll((headings) => headings.map(({ id }) => id))
        assert.ok(ids.every(Boolean), `${language} ${slug}: every heading needs an id`)
        if (language === 'en') englishHeadingIds[slug] = ids
        else assert.deepEqual(ids, englishHeadingIds[slug], `${slug} Spanish heading ids`)
        for (const href of await content.locator('a[href*="#"]').evaluateAll((links) => links.map((link) => link.getAttribute('href')))) {
          anchorLinks.push({ from: slug, href })
        }
      }
      assert.ok(anchorLinks.length >= 2, `${language}: expected chapter cross-references`)
      for (const { from, href } of anchorLinks) {
        const url = new URL(href, `${base}/manual/${from}`)
        const target = chapters.indexOf(url.pathname.replace(/^\/manual\//, ''))
        assert.ok(target >= 0, `${language} ${from}: ${href} is not a manual chapter`)
        await page.goto(url.href)
        await expectChapterTitle(page, chapterTitles[language][target])
        const id = decodeURIComponent(url.hash.slice(1))
        assert.equal(await page.locator(`[id="${id}"]`).count(), 1, `${language} ${from}: ${href} has no target`)
      }
    }
    for (const [language, destination] of [
      ['en', '/manual/anonymizing-files#chapter-choose-and-process-files'],
      ['es', '/manual/anonymizing-files#chapter-choose-and-process-files'],
      ['en', '/manual/anonymizing-files#chapter-review-outputs-and-jobs'],
      ['es', '/manual/anonymizing-files#chapter-review-outputs-and-jobs'],
      ['en', '/manual'],
      ['es', '/manual'],
      ['en', '/manual/settings#chapter-keep-job-history-and-export-diagnostics'],
      ['es', '/manual/settings#chapter-keep-job-history-and-export-diagnostics'],
    ]) {
      await page.locator('#language-select').selectOption(language)
      await page.waitForFunction((value) => document.documentElement.lang === value, language)
      const source = destination.includes('keep-job-history')
        ? '/manual/results-and-history#chapter-delete-old-jobs-automatically'
        : destination.includes('review-outputs')
          ? '/manual/results-and-history#chapter-retry-a-job-or-tidy-history'
          : destination === '/manual'
            ? '/manual/troubleshooting'
            : '/manual/getting-started'
      await page.goto(`${base}${source}`)
      await page.waitForURL(`${base}${destination}`)
    }
    for (const [language, anchor, heading] of [
      ['en', 'chapter-optional-local-ai', 'Optional Local AI'],
      ['es', 'chapter-optional-local-ai', 'IA local opcional'],
      ['en', 'chapter-export-diagnostics', 'Export diagnostics'],
      ['es', 'chapter-export-diagnostics', 'Exportar diagnósticos'],
    ]) {
      await page.locator('#language-select').selectOption(language)
      await page.waitForFunction((value) => document.documentElement.lang === value, language)
      await page.goto(`${base}/manual/settings#${anchor}`)
      const target = page.locator(`#${anchor}`)
      // The page loads in English and is translated afterwards, so wait for the translated heading.
      await target.filter({ hasText: heading }).waitFor()
      assert.equal(await target.count(), 1, `${language} legacy Settings anchor ${anchor}`)
      assert.equal((await target.innerText()).trim(), heading)
      await page.waitForFunction((id) => {
        const element = document.getElementById(id)
        const { top } = element.getBoundingClientRect()
        return top >= 0 && top < innerHeight
      }, anchor)
    }
    for (const [language, heading] of [['en', 'Follow reply progress'], ['es', 'Sigue el progreso de la respuesta']]) {
      await page.locator('#language-select').selectOption(language)
      await page.waitForFunction((value) => document.documentElement.lang === value, language)
      // Leave the page first: the same URL again, hash included, would only scroll, not load.
      await page.goto(`${base}/manual`)
      const load = await page.goto(`${base}/manual/chat#chapter-follow-reply-progress`)
      assert.ok(load, `${language}: expected a full page load, not a same-document scroll`)
      await page.getByRole('heading', { level: 2, name: heading, exact: true }).waitFor()
      const target = page.locator('#chapter-follow-reply-progress')
      assert.equal(await target.textContent(), heading, `${language} h2 anchor target`)
      await page.waitForFunction(() => {
        const { top } = document.getElementById('chapter-follow-reply-progress').getBoundingClientRect()
        return top >= 0 && top < innerHeight
      }, undefined, { timeout: 5_000 })
    }

    // The home page FAQ leads to the manual's limits in either language, by keyboard.
    for (const [language, question, link, heading] of [
      ['en', 'How do I check a result?', 'How to check a result', 'Before you share a file'],
      ['es', '¿Cómo reviso un resultado?', 'Cómo revisar un resultado', 'Antes de compartir un archivo'],
    ]) {
      await page.goto(`${base}/`)
      await page.locator('#language-select').selectOption(language)
      await page.getByRole('button', { name: question }).focus()
      await page.keyboard.press('Enter')
      await page.getByRole('link', { name: link }).waitFor()
      await page.keyboard.press('Tab')
      assert.equal(await page.locator(':focus').textContent(), link)
      await page.keyboard.press('Enter')
      await page.waitForURL(`${base}/manual#chapter-before-you-share-a-file`)
      await page.getByRole('heading', { level: 2, name: heading, exact: true }).waitFor()
    }

    const spanishContext = await browser.newContext({ locale: 'es-ES' })
    const spanishPage = await spanishContext.newPage()
    await spanishPage.goto(base)
    await spanishPage.waitForFunction(() => document.documentElement.lang === 'es')
    assert.match(await spanishPage.locator('.hero-subtitle-secondary').innerText(), /^La IA local opcional mediante Ollama ayuda a encontrar/)
    assert.equal(await spanishPage.locator('.hero-subtitle-secondary strong').textContent(), 'Ollama')
    await spanishPage.goto(`${base}/manual/profiles`)
    await expectChapterTitle(spanishPage, 'Crear y editar perfiles')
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
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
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
