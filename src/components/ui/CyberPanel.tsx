import { HTMLAttributes, ReactNode } from 'react'

interface CyberPanelProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode
  title?: string
  accent?: 'blue' | 'pink' | 'green' | 'red' | 'gold'
  noPadding?: boolean
}

const ACCENT_BORDER: Record<string, string> = {
  blue: 'rgba(0,174,239,0.25)',
  pink: 'rgba(237,0,140,0.25)',
  green: 'rgba(46,139,87,0.25)',
  red: 'rgba(178,34,34,0.25)',
  gold: 'rgba(255,215,0,0.25)',
}

const ACCENT_SHADOW: Record<string, string> = {
  blue: '0 0 30px rgba(0,174,239,0.06), 0 0 80px rgba(0,174,239,0.03)',
  pink: '0 0 30px rgba(237,0,140,0.06), 0 0 80px rgba(237,0,140,0.03)',
  green: '0 0 30px rgba(46,139,87,0.06), 0 0 80px rgba(46,139,87,0.03)',
  red: '0 0 30px rgba(178,34,34,0.06), 0 0 80px rgba(178,34,34,0.03)',
  gold: '0 0 30px rgba(255,215,0,0.06), 0 0 80px rgba(255,215,0,0.03)',
}

const ACCENT_COLOR: Record<string, string> = {
  blue: 'var(--cyber-blue)',
  pink: 'var(--cyber-pink)',
  green: 'var(--cyber-green)',
  red: 'var(--cyber-red)',
  gold: '#FFD700',
}

export function CyberPanel({
  children,
  title,
  accent = 'blue',
  noPadding = false,
  className = '',
  ...props
}: CyberPanelProps) {
  return (
    <div
      className={[
        'cyber-panel',
        noPadding ? '' : 'p-4',
        className,
      ].join(' ')}
      style={{
        borderColor: ACCENT_BORDER[accent],
        boxShadow: `0 4px 20px rgba(0,0,0,0.6), 0 12px 50px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.06), inset 0 -1px 0 rgba(0,0,0,0.3), ${ACCENT_SHADOW[accent]}`,
      }}
      {...props}
    >
      {title && (
        <div className="mb-3 pb-2" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
          <h3
            className="text-xs font-bold tracking-[0.2em] uppercase"
            style={{
              color: ACCENT_COLOR[accent],
              fontFamily: "'Orbitron', sans-serif",
              textShadow: `0 0 8px ${ACCENT_BORDER[accent]}`,
            }}
          >
            {title}
          </h3>
        </div>
      )}
      {children}
    </div>
  )
}
