'use client'

import { motion, useReducedMotion } from 'framer-motion'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'

const faqs = [
  {
    question: 'Will my files leave my computer?',
    answer:
      'The engine processes document content locally. Optional AI detection is restricted to the loopback Ollama endpoint you configure; the current CLI does not send document content to a hosted service.',
  },
  {
    question: 'How does PDF redaction work?',
    answer:
      'For text the engine successfully matches, it removes the original glyphs and writes replacement text into a new PDF instead of drawing an overlay. Detection is not guaranteed: unmatched text and raster images can remain, so run verification, inspect warnings, and review every output before sharing it.',
  },
  {
    question: 'Do I need to install a separate runtime?',
    answer:
      'No. The desktop app and official CLI artifacts bundle the self-contained .NET engine, PDF dependencies, and Tesseract OCR data.',
  },
  {
    question: "What's the difference between this and Adobe Acrobat's redaction?",
    answer:
      'Adobe\'s "Mark for Redaction" tool can remove content when used correctly, while drawing rectangles or highlight annotations alone can leave underlying text recoverable. Anonymize rewrites successfully matched text instead of relying on a visual overlay; detection and output review remain separate responsibilities.',
  },
  {
    question: 'What about scanned PDFs (images of text)?',
    answer:
      'Official runtime packages bundle Tesseract and English language data for optional local OCR. OCR is probabilistic and can miss or misread content; inspect OCR warnings and review the rendered output before sharing it.',
  },
  {
    question: 'Is Anonymize ready for production use?',
    answer:
      'Not yet. The current CLI, SDK, and runtime packages are development previews. Evaluate them with synthetic or non-sensitive data and verify every output before relying on it.',
  },
  {
    question: 'How can I try the preview?',
    answer:
      'Build the .NET CLI from source or use matching development-preview client and runtime packages from the authenticated GitHub Packages feed. The repository README has the current commands and limitations.',
  },
  {
    question: 'Is the desktop application available?',
    answer:
      'No public desktop release is available for purchase yet. The supported public preview in this repository is the .NET CLI, protocol, and SDK source.',
  },
]

export function FAQ() {
  const reduceMotion = useReducedMotion()
  return (
    <section id="faq" className="py-20 sm:py-28 bg-background">
      <div className="mx-auto max-w-2xl px-4 sm:px-6">
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: reduceMotion ? 0 : 0.3 }}
          className="text-center mb-12"
        >
          <h2 className="font-[family-name:var(--font-inter-tight)] text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Frequently asked questions
          </h2>
        </motion.div>

        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: reduceMotion ? 0 : 0.3, delay: reduceMotion ? 0 : 0.1 }}
        >
          <Accordion type="single" collapsible className="w-full">
            {faqs.map((faq, index) => (
              <AccordionItem key={index} value={`item-${index}`} className="border-border/50">
                <AccordionTrigger className="text-left text-foreground hover:no-underline">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground leading-relaxed">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </motion.div>
      </div>
    </section>
  )
}
