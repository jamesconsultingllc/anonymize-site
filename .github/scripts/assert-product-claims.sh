#!/usr/bin/env bash
# Product-claim guard for the marketing site.
# Moved from the engine repo's .github/scripts/assert-no-legacy-python-engine.sh
# when the site was split out (2026-11-20). The rules behind it live in
# anonymize-docs/writing/product-claims.md; keep both in step.

set -euo pipefail

repo_root="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
cd "${repo_root}"

failed=0

premature_marketing_paths=(
  "app/eula/page.tsx"
  "app/refund/page.tsx"
  "components/pricing.tsx"
)
for path in "${premature_marketing_paths[@]}"; do
  if [ -e "${path}" ]; then
    printf 'preview marketing still exposes an unreleased commercial surface: %s\n' "${path}" >&2
    failed=1
  fi
done

marketing_docs=(
  "parked/index.html"
  "app/layout.tsx"
  "app/privacy/page.tsx"
  "messages/en.json"
  "messages/es.json"
  "components/faq.tsx"
  "components/features.tsx"
  "components/footer.tsx"
  "components/header.tsx"
  "components/hero.tsx"
  "components/how-it-works.tsx"
  "components/trust-strip.tsx"
)
while IFS= read -r -d '' path; do
  marketing_docs+=("${path}")
done < <(find app/manual features/manual -type f \( -name '*.tsx' -o -name '*.ts' -o -name '*.md' \) -print0)

# shellcheck disable=SC2016 # Regex intentionally contains a literal end-of-line anchor.
retired_reference_pattern='0\.1\.0-dotnet|PyMuPDF|pipx|uvx|pyproject\.toml|python-publish|scripts/anonymize_pdf\.py|desktop/engine|Python 3\.[0-9]|profile\.ya?ml|--ui-json([^[:alnum:]_-]|$)|--scrub|--no-default-config|--detect-only|--apply-decisions|--redact-only|--strict-substitute|--strict-verify|E_AI_UNAVAILABLE|E_AI_TIMEOUT|ProgressEvent|RuleEvent|`progress`|`rule`'
if grep -Ein -- "${retired_reference_pattern}" "${marketing_docs[@]}"; then
  printf '%s\n' "marketing still references a retired or unsupported product surface" >&2
  failed=1
fi

unsupported_format_pattern='(^|[^[:alnum:]_])(DOCX|XLSX|Word|Excel|spreadsheets?|hojas? de cálculo)([^[:alnum:]_]|$)'
if grep -Ein -- "${unsupported_format_pattern}" "${marketing_docs[@]}"; then
  printf '%s\n' "marketing still claims an unsupported document format" >&2
  failed=1
fi

# shellcheck disable=SC2016 # Regex intentionally matches a literal dollar amount.
premature_commercial_pattern='\$19|Buy on Lemon Squeezy|Get Started Free|No credit card required|3-file trial|refund policy|license activation|license keys?|one-time purchase|when you purchase|compra única|comprar ahora|prueba gratis|prueba gratuita|sin tarjeta de crédito|política de reembolso|reembolsos?|claves? de licencia|activación de licencia|cuando (realices|hagas) (una )?compra'
if grep -Ein -- "${premature_commercial_pattern}" "${marketing_docs[@]}"; then
  printf '%s\n' "preview marketing still claims an available paid product" >&2
  failed=1
fi

unconditional_safety_claim_pattern="recover nothing|Built-in OCR handles image-based PDFs out of the box|catches context-dependent PII|redactions can\&rsquo;t be undone|new file has the sensitive text physically removed|Anonymize physically deletes the text|Truly private documents|actually redacts|no se puede recuperar nada|nada se puede recuperar|no se puede deshacer|no se puede revertir|elimina físicamente el texto|se elimina físicamente el texto|documentos verdaderamente privados|redacta realmente|realmente redacta|redacción garantizada|garantiza la redacción|OCR integrado (procesa|maneja|redacta).*(sin configuración|automáticamente)|((detecta|identifica|encuentra) todos los datos personales (que dependen del contexto|dependientes del contexto))"
if grep -Ein -- "${unconditional_safety_claim_pattern}" "${marketing_docs[@]}"; then
  printf '%s\n' "preview marketing still makes an unconditional redaction, OCR, or AI guarantee" >&2
  failed=1
fi

exit "${failed}"
