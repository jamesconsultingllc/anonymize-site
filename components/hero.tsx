'use client'

import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'

export function Hero() {
  return (
    <section className="relative flex items-center overflow-hidden bg-ink pt-44 pb-20 sm:pt-52 sm:pb-28">
      {/* Geometric network lines */}
      <svg className="absolute inset-0 w-full h-full opacity-30" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="lineGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#3DD68C" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#3DD68C" stopOpacity="0" />
          </linearGradient>
        </defs>
        {/* Network lines */}
        <line x1="60%" y1="100%" x2="80%" y2="60%" stroke="url(#lineGrad)" strokeWidth="1" />
        <line x1="80%" y1="60%" x2="95%" y2="70%" stroke="url(#lineGrad)" strokeWidth="1" />
        <line x1="70%" y1="80%" x2="90%" y2="50%" stroke="url(#lineGrad)" strokeWidth="1" />
        <line x1="85%" y1="90%" x2="100%" y2="65%" stroke="url(#lineGrad)" strokeWidth="1" />
        {/* Network nodes */}
        <circle cx="80%" cy="60%" r="3" fill="#3DD68C" opacity="0.5" />
        <circle cx="95%" cy="70%" r="2" fill="#3DD68C" opacity="0.3" />
        <circle cx="90%" cy="50%" r="2" fill="#3DD68C" opacity="0.4" />
      </svg>
      
      {/* Content */}
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 w-full">
        <div className="grid lg:grid-cols-2 gap-8 lg:gap-8 items-center">
          {/* Left side - Text content */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="flex flex-col gap-4"
          >
            <h1 className="font-[family-name:var(--font-inter-tight)] text-[40px] leading-[1.05] font-bold tracking-tight text-white sm:text-[52px] lg:text-[60px]">
              <span className="text-balance">Redaction that actually redacts</span>
            </h1>
            
            <p className="text-lg sm:text-xl leading-relaxed text-white/70 max-w-md">
              Physically remove personal information from documents
            </p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="flex flex-col gap-3 mt-2"
            >
              <Button
                asChild
                className="w-fit rounded-full bg-signal text-ink hover:bg-signal-hover font-bold text-lg px-10 py-5 h-auto shadow-lg shadow-signal/25 transition-all hover:shadow-xl hover:shadow-signal/30 hover:scale-[1.02]"
              >
                <a href="#pricing">Get Started Free</a>
              </Button>
              
              <p className="text-white/50 text-sm">
                No credit card required. Private & Secure.
              </p>
            </motion.div>
          </motion.div>

          {/* Right side - Document stack visualization */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="relative flex items-center justify-center lg:justify-end"
          >
            <div className="relative w-full max-w-md">
              {/* Background document (tilted) */}
              <div className="absolute top-4 left-4 w-full h-[320px] bg-white rounded-lg shadow-2xl transform rotate-3 opacity-90">
                <div className="p-6 space-y-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground">Name:</span>
                    <div className="h-3 w-20 bg-signal rounded" />
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground">SSN:</span>
                    <div className="h-3 w-16 bg-signal rounded" />
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground">Addr:</span>
                    <div className="h-3 w-24 bg-signal rounded" />
                  </div>
                  <div className="mt-2 text-xs text-muted-foreground">SSN: XXX-XX-XXXX</div>
                  <div className="h-px bg-border my-4" />
                  <div className="flex items-start gap-2">
                    <span className="text-xs text-muted-foreground">Dear hars</span>
                    <div className="h-3 w-28 bg-signal rounded" />
                    <span className="text-xs text-muted-foreground">amo acen: XXX-XX-XXXX.</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="h-3 w-full bg-signal rounded" />
                    <span className="text-xs text-muted-foreground">and</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="h-3 w-3/4 bg-signal rounded" />
                    <span className="text-xs text-muted-foreground">Address to</span>
                    <div className="h-3 w-12 bg-signal rounded" />
                  </div>
                </div>
              </div>

              {/* Large floating redaction bar */}
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4, delay: 0.5 }}
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20"
              >
                <div className="bg-signal rounded-xl px-16 py-6 shadow-2xl shadow-signal/30 flex items-center gap-4">
                  <div className="h-4 w-32 bg-ink/80 rounded" />
                  <div className="h-4 w-24 bg-ink/80 rounded" />
                </div>
              </motion.div>

              {/* Foreground document */}
              <div className="relative w-full h-[320px] bg-white rounded-lg shadow-2xl transform -rotate-2">
                <div className="p-6 space-y-3">
                  <div className="h-4" />
                  <div className="h-4" />
                  <div className="h-4" />
                  <div className="h-4" />
                  <div className="h-4" />
                  <div className="h-4" />
                  <div className="h-4" />
                  <div className="h-4" />
                  <div className="h-4" />
                  <div className="mt-8 space-y-3">
                    <div className="text-xs text-muted-foreground">SSN: XXX-XX-XXXX</div>
                    <div className="flex items-center gap-2">
                      <div className="h-3 w-20 bg-signal rounded" />
                      <span className="text-xs text-muted-foreground">or</span>
                      <div className="h-3 w-12 bg-signal rounded" />
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="h-3 w-32 bg-signal rounded" />
                      <span className="text-xs text-muted-foreground">Address:</span>
                      <div className="h-3 w-16 bg-signal rounded" />
                    </div>
                    <div className="h-8" />
                    <div className="text-xs text-muted-foreground">Sincerely,</div>
                    <div className="flex items-center gap-2">
                      <div className="h-3 w-16 bg-signal rounded" />
                    </div>
                    <div className="text-xs text-muted-foreground">1223 Address</div>
                    <div className="text-xs text-muted-foreground">Tornton, XX XXXX</div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
