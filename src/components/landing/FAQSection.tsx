import { motion } from 'framer-motion'
import { Plus } from 'lucide-react'
import { FAQ_CONTENT } from '@/data/landingContent'

export function FAQSection() {
  return (
    <section className="relative overflow-hidden bg-cyber-bg px-6 py-28 sm:px-12 sm:py-36">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 60% 50% at 50% 30%, rgba(255,215,0,0.06), transparent 60%)',
        }}
      />

      <div className="relative mx-auto max-w-3xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.7 }}
          className="text-center"
        >
          <span className="font-cyber text-[0.65rem] tracking-[0.5em] text-cyber-gold/70 sm:text-xs">
            {FAQ_CONTENT.eyebrow}
          </span>
          <h2 className="mt-4 font-display text-4xl leading-[1.05] tracking-wider text-white sm:text-6xl">
            {FAQ_CONTENT.headline}
          </h2>
          <p className="mx-auto mt-6 max-w-xl font-cyber text-base text-white/65 sm:text-lg">
            {FAQ_CONTENT.intro}
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.7, delay: 0.15 }}
          className="mt-12 space-y-3 sm:mt-16"
        >
          {FAQ_CONTENT.questions.map((faq) => (
            <details
              key={faq.q}
              className="group rounded-2xl border border-white/10 bg-cyber-panel/30 backdrop-blur-sm transition-colors open:border-cyber-blue/30 open:bg-cyber-panel/50"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-5 text-left sm:px-7 sm:py-6 [&::-webkit-details-marker]:hidden">
                <span className="font-display text-lg tracking-wider text-white sm:text-xl">
                  {faq.q}
                </span>
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/15 text-cyber-blue transition-transform duration-300 group-open:rotate-45">
                  <Plus size={16} strokeWidth={2} />
                </span>
              </summary>
              <div className="px-5 pb-6 sm:px-7">
                <p className="font-cyber text-sm leading-relaxed text-white/70 sm:text-base">
                  {faq.a}
                </p>
              </div>
            </details>
          ))}
        </motion.div>
      </div>
    </section>
  )
}
