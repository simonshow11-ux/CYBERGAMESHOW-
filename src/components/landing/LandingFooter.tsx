import { Instagram } from 'lucide-react'
import { SOCIAL_LINKS } from '@/data/landingContent'

export function LandingFooter() {
  return (
    <footer className="relative bg-cyber-void px-6 pb-10 pt-12 sm:px-12">
      {/* Animated rainbow line — keyframe defined in globals.css */}
      <div
        aria-hidden
        className="absolute left-0 right-0 top-0 h-[2px] overflow-hidden"
      >
        <div
          className="landing-footer-line h-full w-full opacity-70"
          style={{
            background:
              'linear-gradient(90deg, #00AEEF 0%, #ED008C 33%, #FFD700 66%, #00AEEF 100%)',
            backgroundSize: '200% 100%',
          }}
        />
      </div>

      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 sm:flex-row sm:gap-0">
        <div className="flex items-baseline gap-3">
          <span className="font-display text-3xl tracking-wider text-cyber-blue [text-shadow:0_0_20px_rgba(0,174,239,0.4)]">
            CYBERGAMESHOW
          </span>
          <span className="font-cyber text-xs tracking-[0.3em] text-white/30">© 2026</span>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 font-cyber text-[0.65rem] tracking-[0.3em] text-white/30 sm:text-xs">
          <span>QUIZ INTERATTIVO DAL VIVO</span>
          <span className="hidden sm:inline">·</span>
          <span>BUILT IN ITALY</span>
          <span className="hidden sm:inline">·</span>
          <a
            href={SOCIAL_LINKS.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Seguici su Instagram"
            className="inline-flex items-center gap-1.5 transition hover:text-cyber-pink"
          >
            <Instagram size={14} strokeWidth={1.5} />
            <span>INSTAGRAM</span>
          </a>
        </div>
      </div>
    </footer>
  )
}
