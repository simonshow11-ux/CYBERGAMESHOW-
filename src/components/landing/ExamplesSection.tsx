import { motion } from 'framer-motion'
import { EXAMPLES_CONTENT } from '@/data/landingContent'

const ACCENT: Record<'blue' | 'pink' | 'gold', { text: string; border: string; glow: string }> = {
  blue: { text: 'text-cyber-blue', border: 'border-cyber-blue/30', glow: 'rgba(0,174,239,0.35)' },
  pink: { text: 'text-cyber-pink', border: 'border-cyber-pink/30', glow: 'rgba(237,0,140,0.35)' },
  gold: { text: 'text-cyber-gold', border: 'border-cyber-gold/30', glow: 'rgba(255,215,0,0.35)' },
}

export function ExamplesSection() {
  return (
    <section className="relative overflow-hidden bg-cyber-dark px-6 py-28 sm:px-12 sm:py-40">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.4) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.4) 1px, transparent 1px)',
          backgroundSize: '60px 60px',
          maskImage: 'radial-gradient(ellipse at center, black 30%, transparent 75%)',
        }}
      />

      <div className="relative mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.7 }}
          className="text-center"
        >
          <span className="font-cyber text-[0.65rem] tracking-[0.5em] text-cyber-pink/80 sm:text-xs">
            {EXAMPLES_CONTENT.eyebrow}
          </span>
          <h2 className="mt-4 whitespace-pre-line font-display text-4xl leading-[1.05] tracking-wider text-white sm:text-6xl md:text-7xl">
            {EXAMPLES_CONTENT.headline}
          </h2>
          <p className="mx-auto mt-8 max-w-2xl font-cyber text-base leading-relaxed text-white/65 sm:text-lg">
            {EXAMPLES_CONTENT.intro}
          </p>
        </motion.div>

        <div className="mt-16 grid gap-6 sm:mt-20 sm:grid-cols-3 sm:gap-8">
          {EXAMPLES_CONTENT.examples.map((ex, i) => {
            const a = ACCENT[ex.accent]
            return (
              <motion.div
                key={ex.industry}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.7, delay: i * 0.12 }}
                className={`group relative rounded-2xl border ${a.border} bg-cyber-panel/40 p-7 backdrop-blur-md transition-all hover:-translate-y-1 hover:bg-cyber-panel/60 sm:p-8`}
                style={{ boxShadow: `0 0 0 0 ${a.glow}` }}
              >
                <div className={`font-cyber text-[0.6rem] tracking-[0.4em] ${a.text} opacity-80`}>
                  {ex.tag}
                </div>
                <h3 className="mt-3 font-display text-3xl tracking-wider text-white sm:text-4xl">
                  {ex.industry}
                </h3>
                <div className={`mt-5 h-px w-12 ${a.text} opacity-40`} style={{ background: 'currentColor' }} />
                <div className={`mt-5 font-cyber text-[0.6rem] tracking-[0.3em] ${a.text} opacity-90`}>
                  {ex.round}
                </div>
                <p className="mt-2 font-cyber text-base leading-relaxed text-white/75 sm:text-lg">
                  {ex.twist}
                </p>

                <div
                  aria-hidden
                  className={`pointer-events-none absolute -inset-px rounded-2xl opacity-0 transition-opacity duration-500 group-hover:opacity-100`}
                  style={{ boxShadow: `0 0 40px ${a.glow}` }}
                />
              </motion.div>
            )
          })}
        </div>

        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.9, delay: 0.4 }}
          className="mt-16 text-center font-display text-2xl tracking-wider text-white/90 sm:mt-20 sm:text-3xl"
        >
          {EXAMPLES_CONTENT.outro}
        </motion.p>
      </div>
    </section>
  )
}
