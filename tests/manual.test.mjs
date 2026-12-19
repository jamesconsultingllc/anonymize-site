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
