import type { Options } from 'react-markdown'
import rehypeSlug from 'rehype-slug'
import remarkGfm from 'remark-gfm'

/**
 * Spanish heading ids and the English ids they keep, so links such as
 * /manual/settings#chapter-optional-local-ai work in both languages.
 */
const spanishHeadingIds: Readonly<Record<string, string>> = {
  'chapter-primeros-pasos': 'chapter-get-started',
  'chapter-introducir-identidades': 'chapter-enter-identities',
  'chapter-guardar-los-cambios-deliberadamente': 'chapter-save-changes-deliberately',
  'chapter-carpeta-de-salida': 'chapter-output-folder',
  'chapter-modo-ocr': 'chapter-ocr-mode',
  'chapter-ia-local-opcional': 'chapter-optional-local-ai',
  'chapter-exportar-diagnósticos': 'chapter-export-diagnostics',
  'chapter-reintentar-un-trabajo-u-ordenar-el-historial': 'chapter-retry-a-job-or-tidy-history',
  'chapter-eliminar-trabajos-antiguos-automáticamente': 'chapter-delete-old-jobs-automatically',
  'chapter-privacidad-y-limitaciones-actuales': 'chapter-privacy-and-current-limitations',
}

type HastNode = { type: string; tagName?: string; properties?: Record<string, unknown>; children?: HastNode[] }

/** Gives each translated heading, at any level, the id of its English heading. */
function rehypeEnglishHeadingIds() {
  return (tree: HastNode) => {
    const visit = (node: HastNode) => {
      const id = node.properties?.id
      if (node.properties && /^h[1-6]$/.test(node.tagName ?? '') && typeof id === 'string' && Object.hasOwn(spanishHeadingIds, id)) {
        node.properties.id = spanishHeadingIds[id]
      }
      node.children?.forEach(visit)
    }
    visit(tree)
  }
}

/** Markdown options for manual chapters, shared with the tests that check their anchors. */
export const manualMarkdownOptions = {
  skipHtml: true,
  remarkPlugins: [remarkGfm],
  rehypePlugins: [[rehypeSlug, { prefix: 'chapter-' }], rehypeEnglishHeadingIds],
} satisfies Options
