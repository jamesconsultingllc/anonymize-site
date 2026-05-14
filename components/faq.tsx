'use client'

import { motion } from 'framer-motion'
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
      'No. Anonymize processes everything locally — your documents and their contents never leave your machine. The desktop app makes only two kinds of network calls, neither of which sees your files: a one-time license activation when you enter your key, and a periodic update check that transmits only the current app version and OS family. The free CLI engine never makes any network calls.',
  },
  {
    question: 'Is the redaction truly permanent?',
    answer:
      "Yes. We physically remove the original glyphs from the document and re-lay placeholder text. Ctrl+F, pdftotext, copy-paste, and OCR-based AI tools recover nothing. This is unlike Adobe Acrobat's default \"redaction\" which often just draws a black rectangle over text that's still extractable underneath.",
  },
  {
    question: 'Do I need to install Python?',
    answer:
      'No. The desktop app bundles everything it needs. The free CLI engine does require Python 3.9+ if you\'d rather work from the terminal.',
  },
  {
    question: "What's the difference between this and Adobe Acrobat's redaction?",
    answer:
      'Adobe\'s "Mark for Redaction" tool is good if used correctly, but the most common Adobe workflow — drawing black rectangles or using highlight annotations — leaves the underlying text intact and recoverable. Anonymize physically deletes the text from the file structure, then re-lays replacement text.',
  },
  {
    question: 'What about scanned PDFs (images of text)?',
    answer:
      "Built-in OCR handles image-based PDFs out of the box. Tesseract ships inside the app — no separate install, no setup. Toggle it auto / on / off per document.",
  },
  {
    question: 'How does the 3-file trial work?',
    answer:
      "You can fully process up to 3 documents before purchasing. No watermarks, no time limit, no nags. After the 3rd file, you'll see a one-time prompt to buy. License keys work fully offline after activation.",
  },
  {
    question: "Will you charge me again?",
    answer:
      "No subscription, ever. Your $19 covers every v1 update — bug fixes, new features, OS compatibility patches — forever. If a major rewrite (v2) ships in a few years and you want to upgrade, that'll be a separate one-time purchase, usually at a discount for existing customers. But your v1 license never expires and never stops working.",
  },
  {
    question: "What's the refund policy?",
    answer:
      "30-day no-questions-asked refund. Email a single line and you'll get your money back.",
  },
]

export function FAQ() {
  return (
    <section id="faq" className="py-20 sm:py-28 bg-background">
      <div className="mx-auto max-w-2xl px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.3 }}
          className="text-center mb-12"
        >
          <h2 className="font-[family-name:var(--font-inter-tight)] text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Frequently asked questions
          </h2>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.3, delay: 0.1 }}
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
