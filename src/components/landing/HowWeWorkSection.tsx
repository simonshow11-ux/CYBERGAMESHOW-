import { motion } from 'framer-motion'
import { HOW_WE_WORK_CONTENT } from '@/data/landingContent'

export function HowWeWorkSection() {
  return (
    <section className="relative overflow-hidden bg-cyber-bg px-6 py-28 sm:px-12 sm:py-40">
      {/* Subtle Tron grid drift to keep the visual rhythm going through the page. */}
      <div aria-hidden className="cyber-grid-bg pointer-events-none absolute inset-0 opacity-25" />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 60% 50% at 50% 30%, rgba(0,174,239,0.1), transparent 60%)',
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
          <span className="font-cyber text-[0.65rem] tracking-[0.5em] text-cyber-gold/70 sm:text-xs">
            {HOW_WE_WORK_CONTENT.eyebrow}
          </span>
          <h2 className="mt-4 whitespace-pre-line font-display text-4xl leading-[1.05] tracking-wider text-white sm:text-6xl md:text-7xl">
            {HOW_WE_WORK_CONTENT.headline}
          </h2>
        </motion.div>

        <div className="mt-16 grid gap-6 sm:mt-20 sm:grid-cols-4 sm:gap-4">
          {HOW_WE_WORK_CONTENT.steps.map((step, i) => (
            <motion.div
              key={step.number}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.7, delay: i * 0.1 }}
              className="relative"
            >
              <div className="relative flex h-full flex-col rounded-2xl border border-white/10 bg-cyber-panel/30 p-6 backdrop-blur-sm sm:p-7">
                <div
                  aria-hidden
                  className="absolute -top-4 left-6 flex h-8 w-8 items-center justify-center rounded-full border border-cyber-blue/50 bg-cyber-bg font-cyber text-[0.65rem] tracking-[0.2em] text-cyber-blue"
                >
                  {step.number}
                </div>

                <h3 className="mt-3 font-display text-2xl tracking-wider text-white sm:text-3xl">
                  {step.title}
                </h3>
                <div className="mt-2 font-cyber text-[0.6rem] tracking-[0.35em] text-cyber-blue/80">
                  {step.duration}
                </div>
                <p className="mt-4 font-cyber text-sm leading-relaxed text-white/65 sm:text-base">
                  {step.description}
                </p>
              </div>

              {i < HOW_WE_WORK_CONTENT.steps.length - 1 && (
                <div
                  aria-hidden
                  className="absolute left-1/2 top-full hidden h-6 w-px -translate-x-1/2 bg-gradient-to-b from-cyber-blue/40 to-transparent sm:left-full sm:top-1/2 sm:hidden sm:h-px sm:w-6 sm:-translate-y-1/2 sm:translate-x-0 sm:bg-gradient-to-r"
                />
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
