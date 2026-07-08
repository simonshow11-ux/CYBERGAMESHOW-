import { motion } from 'framer-motion'
import { Calendar, MapPin, ArrowRight } from 'lucide-react'
import { LIVE_DATES_CONTENT } from '@/data/landingContent'

type Props = {
  onCtaClick?: () => void
}

export function LiveDatesSection({ onCtaClick }: Props) {
  return (
    <section className="relative overflow-hidden bg-cyber-dark px-6 py-28 sm:px-12 sm:py-40">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 70% 60% at 50% 50%, rgba(237,0,140,0.12), transparent 65%)',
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
          <div className="inline-flex items-center gap-3 rounded-full border border-cyber-pink/30 bg-cyber-pink/5 px-5 py-2 backdrop-blur-md">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyber-pink opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-cyber-pink" />
            </span>
            <span className="font-cyber text-[0.65rem] tracking-[0.4em] text-white/80 sm:text-xs">
              {LIVE_DATES_CONTENT.eyebrow}
            </span>
          </div>
          <h2 className="mt-8 whitespace-pre-line font-display text-4xl leading-[1.05] tracking-wider text-white sm:text-6xl md:text-7xl">
            {LIVE_DATES_CONTENT.headline}
          </h2>
          <p className="mx-auto mt-8 max-w-2xl font-cyber text-base leading-relaxed text-white/70 sm:text-lg">
            {LIVE_DATES_CONTENT.intro}
          </p>
        </motion.div>

        <div className="mt-14 space-y-3 sm:mt-16 sm:space-y-4">
          {LIVE_DATES_CONTENT.dates.map((date, i) => (
            <motion.div
              key={`${date.when}-${date.where}`}
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.6, delay: i * 0.08 }}
              className="group flex flex-col gap-3 rounded-2xl border border-white/10 bg-cyber-panel/30 p-5 backdrop-blur-sm transition-colors hover:border-cyber-pink/40 hover:bg-cyber-panel/50 sm:flex-row sm:items-center sm:gap-6 sm:p-6"
            >
              <div className="flex items-center gap-3 sm:min-w-[200px]">
                <Calendar size={18} className="text-cyber-pink/80" strokeWidth={1.5} />
                <span className="font-display text-xl tracking-wider text-white sm:text-2xl">
                  {date.when}
                </span>
              </div>
              <div className="flex flex-1 items-center gap-3">
                <MapPin size={16} className="text-white/40" strokeWidth={1.5} />
                <span className="font-cyber text-sm text-white/75 sm:text-base">
                  {date.where}
                </span>
              </div>
              <span className="self-start rounded-full border border-white/10 bg-white/5 px-3 py-1 font-cyber text-[0.55rem] tracking-[0.3em] text-white/50 sm:self-auto sm:text-xs">
                {date.type}
              </span>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, delay: 0.4 }}
          className="mt-12 flex flex-col items-center gap-4 sm:mt-16"
        >
          <button
            type="button"
            onClick={onCtaClick}
            className="group inline-flex items-center gap-3 rounded-full border border-cyber-pink/50 bg-cyber-pink/10 px-8 py-4 font-display text-lg tracking-widest text-cyber-pink backdrop-blur-md transition hover:border-cyber-pink hover:bg-cyber-pink/20 hover:shadow-cyber-pink active:scale-95 sm:text-xl"
          >
            <span className="drop-shadow-[0_0_10px_rgba(237,0,140,0.5)]">
              {LIVE_DATES_CONTENT.cta}
            </span>
            <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
          </button>
          <p className="font-cyber text-[0.6rem] tracking-[0.3em] text-white/40 sm:text-xs">
            {LIVE_DATES_CONTENT.note}
          </p>
        </motion.div>
      </div>
    </section>
  )
}
