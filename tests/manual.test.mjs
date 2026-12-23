import { readFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import test from 'node:test'

const chapters = [
  'getting-started',
  'profiles',
  'settings',
  'anonymizing-files',
  'results-and-history',
  'troubleshooting',
]
const routes = ['index', 'privacy', 'manual', ...chapters.map((slug) => `manual/${slug}`)]
const page = (route) => readFile(new URL(`../out/${route}.html`, import.meta.url), 'utf8')
const chapterLink = (slug) => `href="/manual/${slug}"`
const messages = JSON.parse(await readFile(new URL('../messages/en.json', import.meta.url), 'utf8'))
const decode = (value) => value
  .replaceAll('&quot;', '"')
  .replaceAll('&#x27;', "'")
  .replaceAll('&lt;', '<')
  .replaceAll('&gt;', '>')
  .replaceAll('&amp;', '&')
const metaTags = (html) => [...html.matchAll(/<meta\b[^>]*>/g)].map(([tag]) =>
  Object.fromEntries([...tag.matchAll(/([\w:-]+)="([^"]*)"/g)].map(([, name, value]) => [name, decode(value)])))
const metaValues = (html, key) =>
  metaTags(html).filter((tag) => tag.property === key || tag.name === key).map((tag) => tag.content)
const headingIds = (html) => [...html.matchAll(/<h[1-6]\b[^>]*\bid="([^"]*)"/g)].map(([, id]) => decode(id))
const hasId = (html, id) => [...html.matchAll(/\bid="([^"]*)"/g)].some(([, value]) => decode(value) === id)
const site = 'https://anonymizedesktop.com'
const socialPages = {
  index: { title: messages.metadata.home.title, description: messages.metadata.home.openGraphDescription, url: site },
  privacy: { title: messages.metadata.privacy.title, description: messages.metadata.privacy.description, url: `${site}/privacy` },
  manual: { title: messages.manual.title, description: messages.manual.description, url: `${site}/manual` },
  ...Object.fromEntries(chapters.map((slug) => [`manual/${slug}`, {
    title: messages.manual.chapterTitle.replace('{{chapter}}', messages.manual.chapters[slug].title),
    description: messages.manual.chapters[slug].summary,
    url: `${site}/manual/${slug}`,
  }])),
}

test('every public page uses the theme-aware redacted A favicon and a branded Apple touch icon', async () => {
  const favicon = await readFile(new URL('../public/anonymize-favicon.svg', import.meta.url), 'utf8')
  const exportedFavicon = await readFile(new URL('../out/anonymize-favicon.svg', import.meta.url), 'utf8')
  assert.equal(exportedFavicon, favicon)
  // The A must switch color on dark browser themes, or it disappears on a dark tab.
  assert.match(favicon, /@media \(prefers-color-scheme: dark\)/)
  const apple = await readFile(new URL('../out/anonymize-apple-icon.png', import.meta.url))
  assert.equal(apple.readUInt32BE(16), 180)
  assert.equal(apple.readUInt32BE(20), 180)
  for (const route of routes) {
    const html = await page(route)
    assert.match(html, /<link\b[^>]*rel="icon"[^>]*href="\/anonymize-favicon\.svg"/)
    assert.match(html, /<link\b[^>]*rel="apple-touch-icon"[^>]*href="\/anonymize-apple-icon\.png"/)
  }
})

test('public pages contain no private GitHub links or View on GitHub button', async () => {
  for (const route of routes) {
    const html = await page(route)
    assert.doesNotMatch(html, /View on GitHub/i)
    assert.doesNotMatch(html, /href="https:\/\/github\.com\/jamesconsultingllc\//i)
  }
})

test('homepage navigation points to the ordered manual index', async () => {
  const home = await page('index')
  for (const element of ['header', 'footer']) {
    assert.match(home, new RegExp(`<${element}\\b[^>]*>[\\s\\S]*?href="/manual"[\\s\\S]*?</${element}>`))
  }
  assert.match(home, /href="\/manual"[^>]*class="cta-btn"/)
  const index = await page('manual')
  let position = -1
  for (const slug of chapters) {
    const next = index.indexOf(chapterLink(slug), position + 1)
    assert.ok(next > position, `Expected ${slug} in chapter order`)
    position = next
  }
})

test('each exported chapter has readable content and correct adjacent navigation', async () => {
  for (const [i, slug] of chapters.entries()) {
    const html = await page(`manual/${slug}`)
    assert.match(html, /<article\b[^>]*>[\s\S]*?<h1\b[\s\S]*?<p\b[^>]*>[\s\S]*?<\/article>/)
    assert.match(html, new RegExp(`<a\\b[^>]*aria-current="page"[^>]*${chapterLink(slug)}[^>]*>`))
    assert.match(html, /<article\b[^>]*>[\s\S]*?href="\/manual"[\s\S]*?<\/article>/)
    const navigation = html.match(/<nav\b[^>]*aria-label="Adjacent chapters"[^>]*>[\s\S]*?<\/nav>/)?.[0]
    assert.ok(navigation, `Missing chapter navigation for ${slug}`)
    assert.deepEqual(
      [...navigation.matchAll(/href="\/manual\/([^"]+)"/g)].map((match) => match[1]),
      [chapters[i - 1], chapters[i + 1]].filter(Boolean),
    )
  }
})

test('reference tables are keyboard-accessible and the Local AI cross-reference resolves', async () => {
  for (const slug of ['getting-started', 'profiles', 'settings', 'troubleshooting']) {
    const html = await page(`manual/${slug}`)
    assert.match(html, /<div role="region" aria-label="Reference table" tabindex="0"[^>]*>[\s\S]*?<table>/)
  }
  const settings = await page('manual/settings')
  const troubleshooting = await page('manual/troubleshooting')
  assert.match(settings, /<table>[\s\S]*?<th>Control<\/th>[\s\S]*?<\/table>/)
  assert.match(troubleshooting, /href="\/manual\/settings#chapter-optional-local-ai"/)
  assert.match(settings, /<h2 id="chapter-optional-local-ai">Optional Local AI<\/h2>/)
})

test('each exported page has its own social title, description and URL for crawlers', async () => {
  for (const [route, expected] of Object.entries(socialPages)) {
    const html = await page(route)
    const one = (key) => {
      const values = metaValues(html, key)
      assert.equal(values.length, 1, `${route} should have one ${key}, found ${values.length}`)
      return values[0]
    }
    assert.equal(decode(html.match(/<title>([^<]*)<\/title>/)?.[1] ?? ''), expected.title, `${route} <title>`)
    assert.equal(
      one('description'),
      route === 'index' ? messages.metadata.home.description : expected.description,
      `${route} meta description`,
    )
    assert.deepEqual(
      { title: one('og:title'), description: one('og:description'), url: one('og:url') },
      expected,
      `${route} Open Graph`,
    )
    assert.deepEqual(
      { title: one('twitter:title'), description: one('twitter:description') },
      { title: expected.title, description: expected.description },
      `${route} Twitter card`,
    )
    // Next.js replaces the layout's openGraph and twitter objects, so each page must keep the shared fields.
    assert.deepEqual(
      [one('og:site_name'), one('og:locale'), one('og:type'), one('twitter:card')],
      ['Anonymize', 'en_US', 'website', 'summary_large_image'],
      `${route} shared social fields`,
    )
  }
})

test('the 404 page does not describe itself as the homepage to crawlers', async () => {
  const html = await page('404')
  for (const key of ['description', 'og:title', 'og:description', 'og:url', 'twitter:title', 'twitter:description']) {
    assert.deepEqual(metaValues(html, key), [], `404 should not inherit ${key}`)
  }
  assert.deepEqual(metaValues(html, 'og:site_name'), ['Anonymize'])
})

test('every same-site anchor link in the export has a target', async () => {
  let checked = 0
  for (const route of routes) {
    const html = await page(route)
    for (const [, href] of html.matchAll(/<a\b[^>]*\bhref="([^"]*#[^"]*)"/g)) {
      const url = new URL(decode(href), `https://site.test/${route === 'index' ? '' : route}`)
      if (url.origin !== 'https://site.test') continue
      const target = url.pathname === '/' ? 'index' : url.pathname.slice(1)
      assert.ok(hasId(await page(target), decodeURIComponent(url.hash.slice(1))), `${route}: ${href} has no target`)
      checked++
    }
  }
  // The skip link on every page plus the troubleshooting cross-references.
  assert.ok(checked >= routes.length + 2, `checked only ${checked} anchor links`)
})

test('manual headings keep their English ids in Spanish, so anchor links resolve in both languages', async () => {
  // Spanish renders in the browser, so render both languages with the chapter's own Markdown options.
  const [{ manualMarkdownOptions }, { createElement }, { renderToStaticMarkup }, { default: Markdown }] = await Promise.all([
    import('../features/manual/markdown.ts'),
    import('react'),
    import('react-dom/server'),
    import('react-markdown'),
  ])
  const rendered = { en: {}, es: {} }
  for (const language of ['en', 'es']) {
    for (const slug of chapters) {
      const path = language === 'en' ? `${slug}.md` : `es/${slug}.md`
      const source = await readFile(new URL(`../features/manual/content/${path}`, import.meta.url), 'utf8')
      rendered[language][slug] = renderToStaticMarkup(createElement(Markdown, manualMarkdownOptions, source))
    }
  }

  for (const slug of chapters) {
    const english = headingIds(rendered.en[slug])
    assert.deepEqual(headingIds(rendered.es[slug]), english, `${slug} Spanish heading ids`)
    const exported = await page(`manual/${slug}`)
    for (const id of english) assert.ok(hasId(exported, id), `exported ${slug} is missing #${id}`)
  }
  // An h3 section, reached directly by URL.
  for (const language of ['en', 'es']) {
    assert.ok(
      headingIds(rendered[language]['results-and-history']).includes('chapter-delete-old-jobs-automatically'),
      `${language} results-and-history#chapter-delete-old-jobs-automatically has no target`,
    )
  }

  for (const language of ['en', 'es']) {
    let checked = 0
    for (const slug of chapters) {
      for (const [, href] of rendered[language][slug].matchAll(/<a\b[^>]*\bhref="([^"]*)"/g)) {
        const url = new URL(decode(href), `https://site.test/manual/${slug}`)
        if (url.origin !== 'https://site.test' || !url.hash) continue
        const id = decodeURIComponent(url.hash.slice(1))
        const target = url.pathname.match(/^\/manual\/([^/]+)$/)?.[1]
        const html = chapters.includes(target)
          ? rendered[language][target]
          : await page(url.pathname === '/' ? 'index' : url.pathname.slice(1))
        assert.ok(hasId(html, id), `${language} ${slug}: ${href} has no target`)
        checked++
      }
    }
    assert.ok(checked >= 2, `${language}: expected the troubleshooting cross-references, checked ${checked}`)
  }
})

test('exported lockup SVGs outline their lettering so they render without Inter Tight', async () => {
  for (const theme of ['dark', 'light']) {
    const name = `anonymize-horizontal-${theme}.svg`
    for (const dir of ['public', 'out']) {
      const svg = await readFile(new URL(`../${dir}/${name}`, import.meta.url), 'utf8')
      assert.doesNotMatch(svg, /<text\b/, `${dir}/${name} must not use live text`)
      assert.doesNotMatch(svg, /font-family/, `${dir}/${name} must not depend on a font`)
      assert.match(svg, /<title>Anonymize<\/title>/)
      assert.match(svg, /role="img"/)
    }
  }
})

test('the header and footer wordmark is outlined artwork with an accessible name and no live lettering', async () => {
  const html = await page('index')
  const marks = [...html.matchAll(/<svg\b[^>]*aria-label="Anonymize"[^>]*role="img"[^>]*>[\s\S]*?<\/svg>|<svg\b[^>]*role="img"[^>]*aria-label="Anonymize"[^>]*>[\s\S]*?<\/svg>/g)]
    .map((match) => match[0])
    .filter((svg) => svg.includes('viewBox="0 0 152 40"'))
  // One lockup in the header and one in the footer.
  assert.ok(marks.length >= 2, `expected the header and footer wordmarks, found ${marks.length}`)
  for (const svg of marks) {
    assert.doesNotMatch(svg, /<text\b/)
    assert.doesNotMatch(svg.replace(/aria-label="Anonymize"/, ''), /nonymize/i)
    assert.doesNotMatch(svg, /font-family|fontFamily/i)
    assert.match(svg, /<path\b[^>]*\bd="M[^"]{500,}"/)
    assert.match(svg, /fill="#1F8A57"/)
    assert.match(svg, /width:\s*5\.4286em/)
  }
})

test('the logo green is one colour in every logo asset', async () => {
  for (const name of ['favicon', 'horizontal-dark', 'horizontal-light', 'mark-dark', 'mark-light']) {
    const svg = await readFile(new URL(`../public/anonymize-${name}.svg`, import.meta.url), 'utf8')
    assert.match(svg, /<rect[^>]*fill="#1F8A57"/)
    assert.doesNotMatch(svg, /3DD68C/i)
  }
})
