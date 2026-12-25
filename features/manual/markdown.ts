import type { Options } from 'react-markdown'
import rehypeSlug from 'rehype-slug'
import remarkGfm from 'remark-gfm'

/**
 * Spanish heading ids and the English ids they keep, so links such as
 * /manual/settings#chapter-optional-local-ai work in both languages.
 */
const spanishHeadingIds: Readonly<Record<string, string>> = {
  'chapter-antes-de-compartir-un-archivo': 'chapter-before-you-share-a-file',
  'chapter-procesar-archivos': 'chapter-anonymize-files',
  'chapter-elige-y-procesa-archivos': 'chapter-choose-and-process-files',
  'chapter-archivos-rechazados-por-códigos-de-barras-o-qr': 'chapter-files-refused-for-barcodes-or-qr-codes',
  'chapter-revisa-los-resultados-y-el-historial': 'chapter-review-outputs-and-jobs',
  'chapter-crear-y-editar-perfiles': 'chapter-create-and-edit-profiles',
  'chapter-crea-un-perfil': 'chapter-create-a-profile',
  'chapter-elige-qué-valores-reemplazar': 'chapter-choose-which-values-to-replace',
  'chapter-si-un-perfil-pide-eliminar-categorías-automáticamente': 'chapter-if-a-profile-asks-to-scrub-automatically',
  'chapter-protege-los-datos-del-perfil': 'chapter-protect-profile-data',
  'chapter-cambiar-la-configuración': 'chapter-change-settings',
  'chapter-valores-predeterminados': 'chapter-defaults',
  'chapter-ocr-y-motor': 'chapter-ocr-and-engine',
  'chapter-revisar-los-hallazgos-de-verificación': 'chapter-review-verification-findings',
  'chapter-ia-local-opcional': 'chapter-optional-local-ai',
  'chapter-exportar-diagnósticos': 'chapter-export-diagnostics',
  'chapter-conecta-un-proveedor': 'chapter-connect-a-provider',
  'chapter-conserva-el-historial-y-exporta-diagnósticos': 'chapter-keep-job-history-and-export-diagnostics',
  'chapter-chatear-con-un-proveedor-de-ia': 'chapter-chat-with-an-ai-provider',
  'chapter-inicia-un-chat': 'chapter-start-a-chat',
  'chapter-elige-el-proveedor-y-el-modelo': 'chapter-choose-a-provider-and-model',
  'chapter-revisa-las-coincidencias-mientras-escribes': 'chapter-see-what-will-be-replaced',
  'chapter-envía-el-mensaje-tal-como-lo-escribiste': 'chapter-send-a-message-without-anonymizing-it',
  'chapter-sigue-el-progreso-de-la-respuesta': 'chapter-follow-reply-progress',
  'chapter-reintenta-una-respuesta-detenida-o-fallida': 'chapter-retry-a-stopped-or-failed-reply',
  'chapter-lee-la-respuesta': 'chapter-read-the-reply',
}

const historicalHeadingIds: Readonly<Record<string, string>> = {
  'chapter-choose-which-values-to-replace': 'chapter-enter-identities',
  'chapter-create-a-profile': 'chapter-save-changes-deliberately',
  'chapter-defaults': 'chapter-output-folder',
  'chapter-ocr-and-engine': 'chapter-ocr-mode',
}

type HastNode = { type: string; tagName?: string; properties?: Record<string, unknown>; children?: HastNode[] }

/** Preserves English heading IDs across translations and earlier manual versions. */
function rehypeEnglishHeadingIds() {
  return (tree: HastNode) => {
    const visit = (node: HastNode) => {
      const id = node.properties?.id
      if (node.properties && /^h[1-6]$/.test(node.tagName ?? '') && typeof id === 'string') {
        const englishId = spanishHeadingIds[id] ?? id
        node.properties.id = englishId
        const historicalId = historicalHeadingIds[englishId]
        if (historicalId) {
          node.children?.unshift({ type: 'element', tagName: 'span', properties: { id: historicalId, 'aria-hidden': 'true' }, children: [] })
        }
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
