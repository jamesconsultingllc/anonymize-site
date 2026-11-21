'use client'

import { useId } from 'react'

const copy = {
  manual: 'Read the user manual',
  caption: 'Desktop preview. Not yet a production release.',
}

export function Hero() {
  const rawId = useId()
  const uid = rawId.replace(/:/g, '')
  const networkFadeId = `networkFade-${uid}`
  const nodeGlowId = `nodeGlow-${uid}`
  return (
        <section className="redaction-hero">
          <div className="hero-bg-base" />

          <div className="hero-bg-code" aria-hidden="true">
            <div className="code-column c1">
              {`01101001 10110010 00101101 11001010 01010111 00010110
packet.session: plen
cont.token.e8a0cts...
rsa: 001 81 000 7815
data.node.link09
auth.key lookup
xfer.read-9958()
set XXX-XX-XXXX
mask ssn field
redact.addr line
01001010 00101011 10101010 01011010 10100100`}
            </div>

            <div className="code-column c2">
              {`session: plen
10100101 00110011 11001010
hash.cont.token
89 15 001 44 81
route.lookup
redact-record=true
pii.detect()
replace.value
addr.scan
secure.write
11001100 11100010 01001010`}
            </div>

            <div className="code-column c3">
              {`010101 110010 001010
net.node=active
ssn:flagged
redact.pipeline
null replace
secure layer
transfer block
10010101 00010111
packet.close()`}
            </div>
          </div>

          <svg
              className="hero-bg-network"
              viewBox="0 0 700 768"
              preserveAspectRatio="none"
              aria-hidden="true"
          >
            <defs>
              <linearGradient id={networkFadeId} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="rgba(255,255,255,0)" />
                <stop offset="100%" stopColor="rgba(193,227,255,0.95)" />
              </linearGradient>
              <radialGradient id={nodeGlowId} cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="rgba(255,255,255,0.95)" />
                <stop offset="100%" stopColor="rgba(255,255,255,0)" />
              </radialGradient>
            </defs>

            <g opacity="0.34">
              <path d="M420 210 L540 160 L655 220" stroke={`url(#${networkFadeId})`} strokeWidth="1.2" fill="none" />
              <path d="M540 160 L610 95 L690 130" stroke={`url(#${networkFadeId})`} strokeWidth="1.2" fill="none" />
              <path d="M540 160 L560 280 L655 220" stroke={`url(#${networkFadeId})`} strokeWidth="1.2" fill="none" />
              <path d="M560 280 L650 330 L690 420" stroke={`url(#${networkFadeId})`} strokeWidth="1.2" fill="none" />
              <path d="M430 420 L545 355 L650 330" stroke={`url(#${networkFadeId})`} strokeWidth="1.2" fill="none" />
              <path d="M430 420 L505 510 L645 505" stroke={`url(#${networkFadeId})`} strokeWidth="1.2" fill="none" />
              <path d="M505 510 L595 610 L690 590" stroke={`url(#${networkFadeId})`} strokeWidth="1.2" fill="none" />
              <path d="M595 610 L655 705" stroke={`url(#${networkFadeId})`} strokeWidth="1.2" fill="none" />
              <path d="M610 95 L700 60" stroke={`url(#${networkFadeId})`} strokeWidth="1" fill="none" opacity="0.6" />
              <path d="M645 505 L700 470" stroke={`url(#${networkFadeId})`} strokeWidth="1" fill="none" opacity="0.65" />
              <path d="M635 220 L700 205" stroke={`url(#${networkFadeId})`} strokeWidth="1" fill="none" opacity="0.45" />
              <path d="M650 330 L700 345" stroke={`url(#${networkFadeId})`} strokeWidth="1" fill="none" opacity="0.4" />
            </g>

            <g fill="rgba(222,241,255,0.92)">
              <circle cx="540" cy="160" r="3.2" />
              <circle cx="655" cy="220" r="2.7" />
              <circle cx="610" cy="95" r="2.6" />
              <circle cx="560" cy="280" r="2.5" />
              <circle cx="650" cy="330" r="2.6" />
              <circle cx="545" cy="355" r="2.3" />
              <circle cx="505" cy="510" r="2.5" />
              <circle cx="645" cy="505" r="2.6" />
              <circle cx="595" cy="610" r="2.4" />
              <circle cx="655" cy="705" r="2.3" />
            </g>

            <g opacity="0.2">
              <circle cx="540" cy="160" r="18" fill={`url(#${nodeGlowId})`} />
              <circle cx="650" cy="330" r="14" fill={`url(#${nodeGlowId})`} />
              <circle cx="645" cy="505" r="16" fill={`url(#${nodeGlowId})`} />
            </g>
          </svg>

          <div className="hero-vignette" />

          <div className="hero-inner">
            <div className="hero-left">
              <h1 className="hero-title">
                Redaction that
                <br />
                stays local
              </h1>

              <p className="hero-subtitle">
                Remove successfully matched names, SSNs, addresses, and account
                numbers from PDFs and plain text. Optional local OCR can process
                scans but may miss content. Runs entirely on your machine.
              </p>

              <p className="hero-subtitle hero-subtitle-secondary">
                Optional local AI via <strong>Ollama</strong>{' '}
                can suggest context-dependent PII candidates such as client names,
                case captions, and custom identifiers. Models can miss or
                misclassify content, so deterministic rules and output review
                remain required. The model runs on your hardware.
              </p>

              <a
                href="/manual"
                className="cta-btn"
              >
                {copy.manual}
              </a>

              <p className="hero-caption">
                {copy.caption}
              </p>
            </div>

            <div className="hero-right" aria-hidden="true">
              <div className="doc-stack doc-back" />
              <div className="doc-stack doc-mid" />

              <div className="document-card">
                <div className="doc-content">
                  <div className="row tiny">
                    <span>Name:</span>
                    <span className="green green-sm" />
                  </div>
                  <div className="row tiny">
                    <span>SSN:</span>
                    <span className="green green-md" />
                  </div>
                  <div className="row tiny">
                    <span>Addr:</span>
                    <span className="green green-sm2" />
                  </div>

                  <div className="space" />

                  <div className="row body">
                    <span>Dear</span>
                    <span className="green green-line-short" />
                    <span>, concerning your account #</span>
                  </div>

                  <div className="space-sm" />

                  <div className="green green-line-xl" />
                  <div className="row body split">
                    <span className="green green-line-lg" />
                    <span>and</span>
                    <span className="green green-line-md" />
                  </div>
                  <div className="row body split">
                    <span className="green green-line-md2" />
                    <span>Address to</span>
                    <span className="green green-line-sm" />
                  </div>

                  <div className="space-lg" />

                  <div className="row tiny">
                    <span>SSN: XXX-XX-XXXX</span>
                  </div>

                  <div className="space-sm" />

                  <div className="row body split">
                    <span className="green green-line-md2" />
                    <span>or</span>
                    <span className="green green-line-md" />
                  </div>
                  <div className="row body split">
                    <span className="green green-line-md" />
                    <span>Address:</span>
                    <span className="green green-line-md" />
                  </div>
                  <div className="green green-line-xl" />

                  <div className="space-lg" />

                  <div className="row tiny">
                    <span>Sincerely,</span>
                  </div>
                  <div className="green green-sign" />
                  <div className="row tiny">
                    <span>1234 Main Street</span>
                  </div>
                  <div className="row tiny">
                    <span>Anytown, XX XXXXX</span>
                  </div>
                </div>
              </div>

              <div className="redaction-bar">
                <div className="bar-pill top-left" />
                <div className="bar-pill top-right" />
                <div className="bar-pill bottom" />
              </div>
            </div>
          </div>
        </section>
    );
  }