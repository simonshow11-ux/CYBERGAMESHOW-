import { motion } from 'framer-motion'
import { VALUE_CONTENT } from '@/data/landingContent'

export function ValueSection() {
  return (
    <section className="relative overflow-hidden bg-cyber-dark px-6 py-28 sm:px-12 sm:py-36">
      {/* Animated Tron grid — visual rhyme with the hero 3D floor. */}
      <div aria-hidden className="cyber-grid-bg pointer-events-none absolute inset-0 opacity-40" />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            'radial-gradient(circle at 70% 30%, rgba(0,174,239,0.6), transparent 45%), radial-gradient(circle at 30% 80%, rgba(237,0,140,0.4), transparent 50%)',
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
          <span className="font-cyber text-[0.65rem] tracking-[0.5em] text-cyber-blue/70 sm:text-xs">
            {VALUE_CONTENT.eyebrow}
          </span>
          <h2 className="mt-4 whitespace-pre-line font-display text-4xl leading-[1.05] tracking-wider text-white sm:text-6xl md:text-7xl">
            {VALUE_CONTENT.headline}
          </h2>
          <p className="mx-auto mt-8 max-w-2xl font-cyber text-base leading-relaxed text-white/70 sm:text-lg">
            {VALUE_CONTENT.body}
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="mt-16 grid grid-cols-3 gap-4 sm:mt-20 sm:gap-12"
        >
          {VALUE_CONTENT.numbers.map((n) => (
            <div key={n.label} className="text-center">
              <div className="font-display text-4xl tracking-wider text-cyber-blue [text-shadow:0_0_28px_rgba(0,174,239,0.45)] sm:text-6xl md:text-7xl">
                {n.value}
              </div>
              <div className="mt-3 font-cyber text-[0.55rem] tracking-[0.3em] text-white/50 sm:text-xs">
                {n.label}
              </div>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}
