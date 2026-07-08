import { useState } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowRight, Play, X } from 'lucide-react'
import { HERO_CONTENT } from '@/data/landingContent'

function scrollToContact() {
  const el = document.getElementById('contact')
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  } else {
    window.scrollTo({ top: window.innerHeight, behavior: 'smooth' })
  }
}

export function HeroOverlay() {
  const [showVideo, setShowVideo] = useState(false)

  return (
    <div className="pointer-events-none absolute inset-0 z-10 flex flex-col">
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4, duration: 0.8 }}
        className="flex justify-between px-6 pt-8 sm:px-12 sm:pt-12"
      >
        <span className="font-cyber text-xs tracking-[0.4em] text-cyber-blue/80">
          {HERO_CONTENT.ticker}
        </span>
        <span className="hidden font-cyber text-xs tracking-[0.4em] text-white/40 sm:block">
          {HERO_CONTENT.tickerRight}
        </span>
      </motion.div>

      {/* Center block — H1 + subline + CTAs vertically centered in the viewport. */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.9, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-auto flex flex-1 flex-col items-center justify-center gap-6 px-6 sm:gap-8"
      >
        <h1 className="max-w-3xl text-center font-display text-4xl leading-[1.05] tracking-wider text-white drop-shadow-[0_0_30px_rgba(0,0,0,0.7)] sm:text-6xl md:text-7xl">
          {HERO_CONTENT.headline}
        </h1>

        <p className="max-w-2xl text-center font-cyber text-base leading-relaxed text-white/80 drop-shadow-[0_0_20px_rgba(0,0,0,0.6)] sm:text-lg">
          {HERO_CONTENT.subline}
        </p>

        <div className="mt-3 flex flex-col items-center gap-3 sm:flex-row sm:gap-4">
          <button
            onClick={scrollToContact}
            className="group relative isolate overflow-hidden rounded-full border border-cyber-blue/40 bg-cyber-blue/10 px-8 py-4 font-display text-lg tracking-widest text-cyber-blue backdrop-blur-md transition hover:border-cyber-blue hover:bg-cyber-blue/20 hover:shadow-cyber-blue active:scale-95 sm:px-10 sm:py-5 sm:text-xl"
          >
            <span className="relative z-10 inline-flex items-center gap-3 drop-shadow-[0_0_12px_rgba(0,174,239,0.6)]">
              {HERO_CONTENT.ctaPrimary}
              <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" strokeWidth={2} />
            </span>
            <span
              aria-hidden
              className="pointer-events-none absolute inset-0 -z-0 translate-x-[-150%] bg-gradient-to-r from-transparent via-white/30 to-transparent transition-transform duration-700 group-hover:translate-x-[150%]"
            />
          </button>

          <button
            onClick={() => setShowVideo(true)}
            className="group inline-flex items-center gap-3 rounded-full border border-white/20 bg-white/5 px-8 py-4 font-display text-lg tracking-widest text-white/85 backdrop-blur-md transition hover:border-white/50 hover:bg-white/10 active:scale-95 sm:px-10 sm:py-5 sm:text-xl"
          >
            <Play size={18} strokeWidth={2} className="transition-transform group-hover:scale-110" />
            <span>{HERO_CONTENT.ctaSecondary}</span>
          </button>
        </div>
      </motion.div>

      {/* Bottom anchor — scroll hint, separate from the center block so it stays pinned to the viewport bottom. */}
      <motion.button
        type="button"
        onClick={() => window.scrollBy({ top: window.innerHeight, behavior: 'smooth' })}
        aria-label={HERO_CONTENT.scrollHint}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1, y: [0, 8, 0] }}
        transition={{
          opacity: { delay: 1.4, duration: 0.6 },
          y: { duration: 1.6, repeat: Infinity, ease: 'easeInOut' },
        }}
        className="pointer-events-auto absolute inset-x-0 bottom-8 mx-auto flex w-fit flex-col items-center gap-2 rounded-full border border-cyber-blue/30 bg-cyber-blue/10 px-5 py-2 text-cyber-blue backdrop-blur-md transition hover:border-cyber-blue/60 hover:bg-cyber-blue/20 sm:bottom-12"
      >
        <span className="font-cyber text-[0.55rem] tracking-[0.4em] sm:text-[0.65rem]">
          {HERO_CONTENT.scrollHint.toUpperCase()}
        </span>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
          <path d="M6 9l6 6 6-6" />
        </svg>
      </motion.button>

      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-0 h-[60%]"
        style={{
          background:
            'linear-gradient(to top, rgba(4,4,8,0.92) 0%, rgba(7,7,15,0.7) 35%, rgba(7,7,15,0.3) 65%, transparent 100%)',
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 -z-0 h-[15%]"
        style={{
          background:
            'linear-gradient(to bottom, rgba(4,4,8,0.6) 0%, transparent 100%)',
        }}
      />

      {/* Portal to document.body: the hero overlay lives inside a framer-motion
          transformed ancestor (LandingView applies translateY on scroll), which
          would otherwise become the containing block for this fixed modal and
          clip/mis-position it. The portal escapes that ancestor so the modal is
          truly viewport-fixed. */}
      {createPortal(
        <AnimatePresence>
          {showVideo && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="pointer-events-auto fixed inset-0 z-[100] flex items-center justify-center bg-black/85 px-4 backdrop-blur-md"
              onClick={() => setShowVideo(false)}
            >
              <motion.div
                initial={{ scale: 0.92, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                onClick={(e) => e.stopPropagation()}
                className="relative w-full max-w-4xl overflow-hidden rounded-2xl border border-white/10 bg-cyber-bg shadow-2xl"
              >
                <button
                  onClick={() => setShowVideo(false)}
                  aria-label="Chiudi"
                  className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/50 text-white/80 backdrop-blur-md transition hover:border-white/50 hover:text-white"
                >
                  <X size={18} strokeWidth={2} />
                </button>
                <div className="aspect-video w-full bg-cyber-void">
                  <div className="flex h-full flex-col items-center justify-center gap-4 p-8 text-center">
                    <Play size={56} className="text-cyber-blue/60" strokeWidth={1.2} />
                    <p className="max-w-md font-display text-2xl tracking-wider text-white/85 sm:text-3xl">
                      Showreel in produzione
                    </p>
                    <p className="max-w-md font-cyber text-sm leading-relaxed text-white/55 sm:text-base">
                      Le riprese delle prime serate live arrivano quest'estate. Nel frattempo, scrivici per richiedere materiali e demo.
                    </p>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </div>
  )
}
