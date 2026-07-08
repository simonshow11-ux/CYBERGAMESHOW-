import { motion } from 'framer-motion'
import { Tv2, Wand2, Users } from 'lucide-react'
import { RoundCard } from './RoundCard'
import { PILLARS_CONTENT } from '@/data/landingContent'

const ICONS = [
  <Tv2 size={28} strokeWidth={1.5} />,
  <Wand2 size={28} strokeWidth={1.5} />,
  <Users size={28} strokeWidth={1.5} />,
]

export function PillarsSection() {
  return (
    <section className="relative overflow-hidden bg-cyber-bg px-6 py-28 sm:px-12 sm:py-40">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            'radial-gradient(circle at 20% 30%, rgba(0,174,239,0.6), transparent 40%), radial-gradient(circle at 80% 70%, rgba(237,0,140,0.5), transparent 45%)',
        }}
      />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-80px' }}
        transition={{ duration: 0.7 }}
        className="relative mx-auto mb-20 max-w-4xl text-center"
      >
        <span className="font-cyber text-[0.65rem] tracking-[0.5em] text-cyber-blue/70 sm:text-xs">
          {PILLARS_CONTENT.eyebrow}
        </span>
        <h2 className="mt-4 font-display text-4xl tracking-wider text-white sm:text-6xl md:text-7xl">
          {PILLARS_CONTENT.headline}
        </h2>
      </motion.div>

      <div className="relative mx-auto grid max-w-7xl gap-6 sm:grid-cols-3 sm:gap-8">
        {PILLARS_CONTENT.pillars.map((p, i) => (
          <RoundCard
            key={p.title}
            index={i}
            number={p.number}
            title={p.title}
            description={p.description}
            accent={p.accent}
            icon={ICONS[i]}
          />
        ))}
      </div>
    </section>
  )
}
