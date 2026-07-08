import { useEffect, useRef } from 'react'
import { motion, useScroll, useSpring, useTransform } from 'framer-motion'
import { HeroStage } from '@/components/landing/HeroStage'
import { HeroOverlay } from '@/components/landing/HeroOverlay'
import { ValueSection } from '@/components/landing/ValueSection'
import { PillarsSection } from '@/components/landing/PillarsSection'
import { ExamplesSection } from '@/components/landing/ExamplesSection'
import { HowWeWorkSection } from '@/components/landing/HowWeWorkSection'
import { LiveDatesSection } from '@/components/landing/LiveDatesSection'
import { FAQSection } from '@/components/landing/FAQSection'
import { ContactSection } from '@/components/landing/ContactSection'
import { LandingFooter } from '@/components/landing/LandingFooter'
import { StickyCTA } from '@/components/landing/StickyCTA'

export default function LandingView() {
  const heroRef = useRef<HTMLElement>(null!)
  const contactRef = useRef<HTMLElement | null>(null)

  // Body AND html both have overflow:hidden for gameplay. The document's
  // scrolling element is <html>, so we must toggle the class on html too —
  // otherwise wheel/touch events have nowhere to scroll to.
  useEffect(() => {
    document.documentElement.classList.add('landing-mode')
    document.body.classList.add('landing-mode')
    return () => {
      document.documentElement.classList.remove('landing-mode')
      document.body.classList.remove('landing-mode')
    }
  }, [])

  const { scrollYProgress: pageProgress } = useScroll()
  const pageProgressSpring = useSpring(pageProgress, { stiffness: 150, damping: 30, mass: 0.3 })

  const { scrollYProgress: heroProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  })

  const overlayOpacity = useTransform(heroProgress, [0, 0.5], [1, 0])
  const overlayY = useTransform(heroProgress, [0, 0.6], [0, -80])

  function scrollToContact() {
    document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <main className="relative min-h-screen w-full bg-cyber-bg text-white">
      <motion.div
        aria-hidden
        className="fixed inset-x-0 top-0 z-50 h-[2px] origin-left bg-gradient-to-r from-cyber-blue via-cyber-pink to-cyber-gold"
        style={{ scaleX: pageProgressSpring }}
      />

      <section
        ref={heroRef}
        className="relative h-[100svh] min-h-[640px] w-full overflow-hidden"
      >
        <HeroStage progress={heroProgress} />
        <motion.div style={{ opacity: overlayOpacity, y: overlayY }} className="absolute inset-0">
          <HeroOverlay />
        </motion.div>
      </section>

      <ValueSection />
      <PillarsSection />
      <ExamplesSection />
      <HowWeWorkSection />
      <LiveDatesSection onCtaClick={scrollToContact} />
      <FAQSection />
      <ContactSection ref={contactRef} />
      <LandingFooter />

      <StickyCTA heroRef={heroRef} contactRef={contactRef} />
    </main>
  )
}
