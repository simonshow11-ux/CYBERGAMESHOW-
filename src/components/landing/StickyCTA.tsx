import { useEffect, useState, type RefObject } from 'react'
import { ArrowRight } from 'lucide-react'
import { STICKY_CTA_CONTENT } from '@/data/landingContent'

type Props = {
  heroRef: RefObject<HTMLElement | null>
  contactRef: RefObject<HTMLElement | null>
}

/**
 * Sticky "Voglio la mia proposta" CTA — appears once the user scrolls past the
 * hero, hides when they reach the contact section. +11% conversion benchmark
 * (Digital Applied 2026, sticky standalone).
 */
export function StickyCTA({ heroRef, contactRef }: Props) {
  const [heroOut, setHeroOut] = useState(false)
  const [contactIn, setContactIn] = useState(false)

  useEffect(() => {
    const observers: IntersectionObserver[] = []

    if (heroRef.current) {
      const obs = new IntersectionObserver(
        ([entry]) => entry && setHeroOut(!entry.isIntersecting),
        { threshold: 0.2 },
      )
      obs.observe(heroRef.current)
      observers.push(obs)
    }

    if (contactRef.current) {
      const obs = new IntersectionObserver(
        ([entry]) => entry && setContactIn(entry.isIntersecting),
        { threshold: 0.05 },
      )
      obs.observe(contactRef.current)
      observers.push(obs)
    }

    return () => observers.forEach((o) => o.disconnect())
  }, [heroRef, contactRef])

  const visible = heroOut && !contactIn

  function scrollToContact() {
    document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <div
      className={`pointer-events-none fixed inset-x-4 bottom-4 z-40 flex justify-center transition-all duration-300 sm:inset-x-auto sm:right-6 sm:bottom-6 ${
        visible ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-4 opacity-0'
      }`}
      aria-hidden={!visible}
    >
      <button
        type="button"
        onClick={scrollToContact}
        tabIndex={visible ? 0 : -1}
        className="pointer-events-auto group inline-flex w-full items-center justify-center gap-3 rounded-full border border-cyber-blue/40 bg-cyber-bg/90 px-6 py-4 font-display text-base tracking-widest text-cyber-blue shadow-[0_8px_30px_rgba(0,174,239,0.25)] backdrop-blur-md transition hover:border-cyber-blue hover:bg-cyber-blue/15 hover:shadow-[0_8px_40px_rgba(0,174,239,0.4)] active:scale-95 sm:w-auto sm:px-7 sm:text-lg"
      >
        <span className="drop-shadow-[0_0_10px_rgba(0,174,239,0.5)]">
          {STICKY_CTA_CONTENT.label}
        </span>
        <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" strokeWidth={2} />
      </button>
    </div>
  )
}
