import { createHash } from 'node:crypto'
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

const output = 'out'
const scripts = join(output, '_next', 'static', 'flight')
await mkdir(scripts, { recursive: true })

async function externalize(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name)
    if (entry.isDirectory()) {
      await externalize(path)
    } else if (entry.isFile() && entry.name.endsWith('.html')) {
      const html = await readFile(path, 'utf8')
      const replacements = []
      for (const match of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) {
        const content = match[1]
        if (!/^(?:self\.__next_f\.push\(|\(self\.__next_f=self\.__next_f\|\|\[\]\)\.push\()/.test(content)) continue
        const hash = createHash('sha256').update(content).digest('hex')
        await writeFile(join(scripts, `${hash}.js`), content)
        replacements.push([match[0], `<script src="/_next/static/flight/${hash}.js"></script>`])
      }
      let updated = html
      for (const [original, replacement] of replacements) updated = updated.replace(original, replacement)
      await writeFile(path, updated)
    }
  }
}

await externalize(output)
