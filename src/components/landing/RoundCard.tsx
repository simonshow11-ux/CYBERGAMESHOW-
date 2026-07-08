import { motion, useScroll, useTransform } from 'framer-motion'
import { useRef, useState, type ReactNode } from 'react'

type RoundCardProps = {
  index: number
  number: string
  title: string
  description: string
  accent: 'blue' | 'pink' | 'gold'
  icon: ReactNode
}

const ENTRY_DIRECTIONS: Record<number, { x: number; y: number; rotate: number }> = {
  0: { x: -120, y: 80, rotate: -8 },   // Card 1 — slides in from left + below
  1: { x: 0,    y: 140, rotate: 0 },   // Card 2 — slides up from below
  2: { x: 120,  y: 80, rotate: 8 },    // Card 3 — slides in from right + below
}

const ACCENT_CLASSES: Record<RoundCardProps['accent'], { text: string; glow: string; border: string; from: string }> = {
  blue: {
    text: 'text-cyber-blue',
    glow: 'shadow-cyber-blue',
    border: 'border-cyber-blue/30 hover:border-cyber-blue/80',
    from: 'from-cyber-blue/20',
  },
  pink: {
    text: 'text-cyber-pink',
    glow: 'shadow-cyber-pink',
    border: 'border-cyber-pink/30 hover:border-cyber-pink/80',
    from: 'from-cyber-pink/20',
  },
  gold: {
    text: 'text-cyber-gold',
    glow: 'shadow-cyber-gold',
    border: 'border-cyber-gold/30 hover:border-cyber-gold/80',
    from: 'from-cyber-gold/20',
  },
}

export function RoundCard({ index, number, title, description, accent, icon }: RoundCardProps) {
  const cardRef = useRef<HTMLDivElement>(null)
  const wrapperRef = useRef<HTMLDivElement>(null)
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 })

  // Scroll-linked entrance: card progresses from 0 to 1 as it crosses the viewport
  const { scrollYProgress } = useScroll({
    target: wrapperRef,
    offset: ['start end', 'center center'],
  })

  const dir = ENTRY_DIRECTIONS[index] ?? ENTRY_DIRECTIONS[0]
  const tx = useTransform(scrollYProgress, [0, 1], [dir!.x, 0])
  const ty = useTransform(scrollYProgress, [0, 1], [dir!.y, 0])
  const rot = useTransform(scrollYProgress, [0, 1], [dir!.rotate, 0])
  const opacity = useTransform(scrollYProgress, [0, 0.4, 1], [0, 0.4, 1])
  const scale = useTransform(scrollYProgress, [0, 1], [0.85, 1])

  // Mouse-tracked 3D tilt — gives each card subtle depth on hover
  function onMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    const rect = cardRef.current?.getBoundingClientRect()
    if (!rect) return
    const x = (e.clientX - rect.left) / rect.width - 0.5
    const y = (e.clientY - rect.top) / rect.height - 0.5
    setTilt({ rx: y * -10, ry: x * 10 })
  }

  function onMouseLeave() {
    setTilt({ rx: 0, ry: 0 })
  }

  const a = ACCENT_CLASSES[accent]

  return (
    <motion.div
      ref={wrapperRef}
      style={{ x: tx, y: ty, rotate: rot, opacity, scale }}
      className="flex"
    >
      <div
        ref={cardRef}
        onMouseMove={onMouseMove}
        onMouseLeave={onMouseLeave}
        style={{
          transform: `perspective(1200px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          transition: 'transform 200ms ease-out',
        }}
        className={`
          relative w-full rounded-3xl border ${a.border}
          bg-gradient-to-br ${a.from} via-cyber-panel/40 to-cyber-bg
          backdrop-blur-md
          p-8 sm:p-10
          overflow-hidden
          transition-shadow duration-500
          hover:${a.glow}
        `}
      >
        {/* Massive ghosted number — Bangers stamp at the top-right */}
        <div
          aria-hidden
          className={`absolute -top-4 -right-2 font-display text-[10rem] sm:text-[14rem] leading-none ${a.text} opacity-[0.08] pointer-events-none select-none`}
        >
          {number}
        </div>

        {/* Top-left scan-line accent */}
        <div className={`mb-6 h-[2px] w-12 ${a.text} opacity-60`} style={{ background: 'currentColor' }} />

        {/* Round number + icon */}
        <div className="mb-6 flex items-center gap-4">
          <span className={`font-cyber text-xs tracking-[0.4em] ${a.text}`}>ROUND {number}</span>
          <span className={`${a.text} opacity-70`}>{icon}</span>
        </div>

        {/* Title */}
        <h3 className="mb-4 font-display text-4xl sm:text-5xl tracking-wider text-white">
          {title}
        </h3>

        {/* Description */}
        <p className="font-cyber text-base sm:text-lg leading-relaxed text-white/70">
          {description}
        </p>

        {/* Bottom corner accent */}
        <div
          aria-hidden
          className={`absolute bottom-4 right-4 font-cyber text-[0.6rem] tracking-[0.3em] ${a.text} opacity-50`}
        >
          ·  ·  ·
        </div>
      </div>
    </motion.div>
  )
}
