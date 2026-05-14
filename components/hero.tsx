'use client'

import { useId } from 'react'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'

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
                actually redacts
              </h1>

              <p className="hero-subtitle">
                Physically remove names, SSNs, addresses, and account numbers
                from PDFs &mdash; no metadata leftovers, no hidden text.
                Built-in OCR handles scans. Runs entirely on your machine.
              </p>

              <p className="hero-subtitle hero-subtitle-secondary">
                Optional local AI via <strong>Ollama</strong>{' '}
                catches context-dependent PII that regex misses &mdash; client
                names, case captions, custom identifiers. The model runs on
                your hardware, so your documents never leave your machine.
              </p>

              <a href="#" className="cta-btn">
                Get Started Free
              </a>

              <p className="hero-caption">
                No credit card required. Private &amp; Secure.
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

          <style>{`
        .redaction-hero {
          position: relative;
          min-height: 768px;
          overflow: hidden;
          background: #041527;
          color: #fff;
          padding: 96px 0 12px;
          font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        }

        .hero-bg-base {
          position: absolute;
          inset: 0;
          background:
            radial-gradient(circle at 18% 18%, rgba(22, 80, 160, 0.18), transparent 28%),
            radial-gradient(circle at 78% 50%, rgba(45, 112, 214, 0.10), transparent 26%),
            linear-gradient(90deg, #02111d 0%, #04192b 38%, #071d32 63%, #0b2340 100%);
        }

        .hero-bg-code {
          position: absolute;
          inset: 0;
          pointer-events: none;
          overflow: hidden;
          opacity: 0.24;
          mix-blend-mode: screen;
        }

        .code-column {
          position: absolute;
          color: #8fc4ff;
          font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
          font-size: 12px;
          line-height: 1.55;
          letter-spacing: 0.04em;
          white-space: pre-line;
          text-shadow: 0 0 8px rgba(120, 190, 255, 0.12);
          filter: blur(0.15px);
        }

        .c1 {
          left: 41%;
          top: 5%;
          width: 210px;
          transform: rotate(-2deg);
          opacity: 0.38;
        }

        .c2 {
          left: 49%;
          top: 18%;
          width: 180px;
          transform: rotate(-1deg);
          opacity: 0.28;
        }

        .c3 {
          left: 44%;
          top: 48%;
          width: 160px;
          opacity: 0.18;
        }

        .hero-bg-network {
          position: absolute;
          top: 0;
          right: 0;
          width: 42%;
          height: 100%;
          opacity: 0.45;
          pointer-events: none;
        }

        .hero-vignette {
          position: absolute;
          inset: 0;
          pointer-events: none;
          background:
            linear-gradient(90deg, rgba(0,0,0,0.28) 0%, rgba(0,0,0,0.15) 36%, rgba(0,0,0,0.05) 60%, rgba(0,0,0,0.18) 100%),
            radial-gradient(circle at 50% 45%, transparent 0%, transparent 52%, rgba(0,0,0,0.18) 100%);
        }

        .hero-inner {
          position: relative;
          z-index: 1;
          max-width: 1366px;
          min-height: 640px;
          margin: 0 auto;
          padding: 44px 52px 16px 82px;
          display: grid;
          grid-template-columns: 1.02fr 0.98fr;
          align-items: start;
          gap: 24px;
        }

        .hero-left {
          max-width: 560px;
          padding-top: 22px;
        }

        .hero-title {
          margin: 0;
          font-size: 60px;
          line-height: 1.05;
          letter-spacing: -0.02em;
          font-weight: 700;
          color: #ffffff;
          text-wrap: balance;
        }

        .hero-subtitle {
          margin: 16px 0 0;
          font-size: 20px;
          line-height: 1.55;
          letter-spacing: -0.005em;
          font-weight: 400;
          color: rgba(255, 255, 255, 0.72);
          max-width: 540px;
        }

        .hero-subtitle-secondary {
          margin-top: 14px;
          font-size: 18px;
          color: rgba(255, 255, 255, 0.62);
        }

        .hero-subtitle-secondary strong {
          color: #3DD68C;
          font-weight: 600;
        }

        .cta-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          margin-top: 28px;
          padding: 18px 40px;
          border-radius: 999px;
          text-decoration: none;
          font-size: 18px;
          line-height: 1;
          font-weight: 700;
          letter-spacing: -0.01em;
          color: #041527;
          background: #3DD68C;
          box-shadow: 0 10px 28px rgba(61, 214, 140, 0.25);
          transition: transform 150ms ease, box-shadow 150ms ease, background 150ms ease;
        }

        .cta-btn:hover {
          background: #4ae09a;
          box-shadow: 0 12px 32px rgba(61, 214, 140, 0.32);
          transform: scale(1.02);
        }

        .hero-caption {
          margin: 12px 0 0;
          font-size: 14px;
          line-height: 1.4;
          font-weight: 400;
          color: rgba(255, 255, 255, 0.5);
          letter-spacing: -0.005em;
        }

        .hero-right {
          position: relative;
          height: 580px;
          transform: scale(0.9);
          transform-origin: top right;
        }

        .doc-stack {
          position: absolute;
          width: 430px;
          height: 590px;
          top: 18px;
          right: 48px;
          border-radius: 2px;
          background: #f3f3f3;
          box-shadow: 0 12px 40px rgba(0,0,0,0.25);
        }

        .doc-back {
          transform: rotate(-1.6deg);
          right: 64px;
          top: 8px;
          opacity: 0.95;
        }

        .doc-mid {
          transform: rotate(0.9deg);
          right: 54px;
          top: 14px;
          opacity: 1;
        }

        .document-card {
          position: absolute;
          top: 22px;
          right: 30px;
          width: 452px;
          height: 592px;
          background: #f7f7f7;
          box-shadow: 0 20px 46px rgba(0,0,0,0.28);
          overflow: hidden;
        }

        .doc-content {
          color: #111111;
          padding: 58px 44px 34px;
          font-size: 15px;
          line-height: 1.2;
        }

        .row {
          display: flex;
          align-items: center;
          gap: 4px;
          white-space: nowrap;
        }

        .row.split {
          justify-content: flex-start;
          gap: 6px;
        }

        .tiny {
          font-size: 14px;
          line-height: 1.25;
          margin-bottom: 2px;
        }

        .body {
          font-size: 15px;
          line-height: 1.25;
        }

        .green {
          display: inline-block;
          height: 14px;
          border-radius: 4px;
          background: #42d187;
        }

        .green-sm { width: 78px; }
        .green-md { width: 100px; }
        .green-sm2 { width: 90px; }
        .green-line-short { width: 96px; vertical-align: middle; }
        .green-line-xl { width: 362px; height: 14px; margin: 0 0 8px; }
        .green-line-lg { width: 208px; }
        .green-line-md { width: 156px; }
        .green-line-md2 { width: 174px; }
        .green-line-sm { width: 102px; }
        .green-sign { width: 82px; height: 14px; margin: 8px 0 6px; }

        .space { height: 34px; }
        .space-sm { height: 10px; }
        .space-lg { height: 52px; }

        .redaction-bar {
          position: absolute;
          right: -14px;
          top: 296px;
          width: 540px;
          height: 100px;
          border-radius: 16px;
          background: linear-gradient(180deg, #43dc97 0%, #33d691 100%);
          box-shadow:
            0 18px 32px rgba(0,0,0,0.22),
            inset 0 1px 0 rgba(255,255,255,0.18);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .bar-pill {
          position: absolute;
          background: #041d34;
          border-radius: 999px;
          height: 22px;
        }

        .top-left {
          width: 185px;
          left: 108px;
          top: 30px;
        }

        .top-right {
          width: 114px;
          right: 75px;
          top: 30px;
        }

        .bottom {
          width: 318px;
          left: 107px;
          bottom: 28px;
        }

        @media (max-width: 1200px) {
          .hero-inner {
            grid-template-columns: 1fr;
            padding: 36px 28px 40px;
            min-height: auto;
          }

          .hero-left {
            max-width: none;
            padding-top: 12px;
          }

          .hero-title {
            font-size: 52px;
          }

          .hero-subtitle {
            font-size: 20px;
          }

          .cta-btn {
            font-size: 18px;
          }

          .hero-right {
            height: 560px;
            margin-top: 20px;
          }
        }

        @media (max-width: 768px) {
          .redaction-hero {
            min-height: auto;
            padding: 32px 0 24px;
          }

          .hero-bg-network {
            width: 52%;
            opacity: 0.28;
          }

          .hero-bg-code {
            opacity: 0.14;
          }

          .c1, .c2, .c3 {
            font-size: 10px;
          }

          .hero-inner {
            padding: 24px 18px 24px;
            gap: 10px;
          }

          .hero-left {
            padding-top: 6px;
          }

          .hero-title {
            font-size: 40px;
            line-height: 1.05;
          }

          .hero-subtitle {
            font-size: 18px;
            line-height: 1.5;
            margin-top: 14px;
          }

          .cta-btn {
            width: 100%;
            margin-top: 24px;
            font-size: 16px;
            padding: 16px 32px;
          }

          .hero-caption {
            font-size: 13px;
            margin-top: 12px;
          }

          .hero-right {
            height: 360px;
            transform: scale(0.68);
            transform-origin: top center;
            margin-top: -18px;
          }

          .document-card,
          .doc-stack {
            right: 50%;
            transform-origin: top right;
          }

          .doc-back {
            transform: translateX(50%) rotate(-1.6deg);
          }

          .doc-mid {
            transform: translateX(50%) rotate(0.9deg);
          }

          .document-card {
            transform: translateX(50%);
          }

          .redaction-bar {
            transform: scale(0.95);
            transform-origin: center;
          }
        }
      `}</style>
        </section>
    );
  }