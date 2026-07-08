import { useEffect, useRef, useState, forwardRef } from 'react'
import { motion } from 'framer-motion'
import { Mail, MessageCircle, Instagram } from 'lucide-react'
import { ContactForm } from './ContactForm'
import { AmbientStage } from './AmbientStage'
import { CONTACT_CONTENT, SOCIAL_LINKS } from '@/data/landingContent'

type ContactSectionProps = {
  /** External ref so the parent can observe this section for sticky-CTA logic. */
  sectionRef?: React.RefObject<HTMLElement | null>
}

export const ContactSection = forwardRef<HTMLElement, ContactSectionProps>(function ContactSection(
  _props,
  externalRef,
) {
  const internalRef = useRef<HTMLElement>(null)
  const sectionRef = (externalRef as React.RefObject<HTMLElement>) ?? internalRef

  const [stageMounted, setStageMounted] = useState(false)
  const [stageActive, setStageActive] = useState(false)

  useEffect(() => {
    const el = sectionRef.current
    if (!el) return
    const obs = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setStageMounted(true)
            setStageActive(true)
          } else {
            setStageActive(false)
          }
        }
      },
      { rootMargin: '200px 0px' },
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [sectionRef])

  const isMobile = typeof window !== 'undefined' && window.matchMedia('(max-width: 640px)').matches

  return (
    <section
      ref={sectionRef}
      id="contact"
      className="relative overflow-hidden bg-cyber-void px-6 py-28 sm:px-12 sm:py-40"
    >
      {/* Lightweight 3D backdrop — closes the narrative loop with a beat of the hero atmosphere. */}
      {stageMounted && (
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <AmbientStage isMobile={isMobile} active={stageActive} />
        </div>
      )}

      {/* Strong vignette so the form sits cleanly above the 3D motion. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 80% 70% at 50% 50%, rgba(7,7,15,0.55) 30%, rgba(7,7,15,0.85) 70%, rgba(4,4,8,0.95) 100%), radial-gradient(ellipse 60% 50% at 50% 20%, rgba(0,174,239,0.14), transparent 60%)',
        }}
      />

      <div className="relative mx-auto max-w-5xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.7 }}
          className="text-center"
        >
          <span className="font-cyber text-[0.65rem] tracking-[0.5em] text-cyber-blue/80 sm:text-xs">
            {CONTACT_CONTENT.eyebrow}
          </span>
          <h2 className="mt-4 font-display text-4xl leading-[1.05] tracking-wider text-white sm:text-6xl md:text-7xl">
            {CONTACT_CONTENT.headline}
          </h2>
          <p className="mx-auto mt-8 max-w-2xl font-cyber text-base leading-relaxed text-white/70 sm:text-lg">
            {CONTACT_CONTENT.intro}
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.8, delay: 0.15 }}
          className="mt-12 rounded-3xl border border-white/10 bg-cyber-panel/30 p-6 backdrop-blur-md sm:mt-14 sm:p-10"
        >
          <ContactForm />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.8, delay: 0.25 }}
          className="mt-10 grid gap-4 sm:mt-12 sm:grid-cols-[1fr_auto_1fr] sm:items-stretch sm:gap-0"
        >
          <div className="rounded-2xl border border-cyber-blue/30 bg-cyber-blue/5 p-6 backdrop-blur-md sm:p-8">
            <span className="font-cyber text-[0.6rem] tracking-[0.4em] text-cyber-blue/80">
              {CONTACT_CONTENT.calendlyHeading.toUpperCase()}
            </span>
            <h3 className="mt-3 font-display text-2xl tracking-wider text-white sm:text-3xl">
              {CONTACT_CONTENT.calendlyHeading}
            </h3>
            <p className="mt-3 font-cyber text-sm text-white/70 sm:text-base">
              {CONTACT_CONTENT.calendlySubheading}
            </p>
            <a
              href={CONTACT_CONTENT.calendlyUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex items-center gap-2 rounded-full border border-cyber-blue/50 bg-cyber-blue/10 px-6 py-3 font-display text-base tracking-widest text-cyber-blue backdrop-blur-md transition hover:border-cyber-blue hover:bg-cyber-blue/20 sm:text-lg"
            >
              Prenota 15 minuti
            </a>
          </div>

          <div aria-hidden className="hidden self-center px-6 font-cyber text-[0.6rem] tracking-[0.4em] text-white/30 sm:block">
            OPPURE
          </div>

          <div className="rounded-2xl border border-white/10 bg-cyber-panel/30 p-6 backdrop-blur-md sm:p-8">
            <span className="font-cyber text-[0.6rem] tracking-[0.4em] text-white/50">
              CANALI DIRETTI
            </span>
            <div className="mt-4 space-y-3">
              <a
                href={`mailto:${CONTACT_CONTENT.fallbackEmail}`}
                className="flex items-center gap-3 rounded-lg border border-transparent px-3 py-3 font-cyber text-sm text-white transition hover:border-white/15 hover:bg-white/5 sm:text-base"
              >
                <Mail size={18} className="text-cyber-blue" strokeWidth={1.5} />
                <span>{CONTACT_CONTENT.fallbackEmail}</span>
              </a>
              <a
                href={`https://wa.me/${CONTACT_CONTENT.whatsapp.replace(/[^\d]/g, '')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 rounded-lg border border-transparent px-3 py-3 font-cyber text-sm text-white transition hover:border-white/15 hover:bg-white/5 sm:text-base"
              >
                <MessageCircle size={18} className="text-cyber-pink" strokeWidth={1.5} />
                <span>
                  {CONTACT_CONTENT.whatsappLabel} · {CONTACT_CONTENT.whatsapp}
                </span>
              </a>
              <a
                href={SOCIAL_LINKS.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 rounded-lg border border-transparent px-3 py-3 font-cyber text-sm text-white transition hover:border-white/15 hover:bg-white/5 sm:text-base"
              >
                <Instagram size={18} className="text-cyber-gold" strokeWidth={1.5} />
                <span>Instagram · {SOCIAL_LINKS.instagramHandle}</span>
              </a>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
})
