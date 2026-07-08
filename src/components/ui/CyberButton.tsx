import { ButtonHTMLAttributes, ReactNode } from 'react'

type Variant = 'primary' | 'danger' | 'success' | 'accent' | 'ghost'
type Size = 'sm' | 'md' | 'lg' | 'xl'

interface CyberButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
  children: ReactNode
  fullWidth?: boolean
  glow?: boolean
}

const VARIANT_CLASSES: Record<Variant, string> = {
  primary: 'cyber-btn-primary',
  danger: 'cyber-btn-danger',
  success: 'cyber-btn-success',
  accent: 'cyber-btn-accent',
  ghost: '',
}

const SIZE_CLASSES: Record<Size, string> = {
  sm: 'px-3 py-1.5 text-sm',
  md: 'px-5 py-2.5 text-base',
  lg: 'px-7 py-3.5 text-lg',
  xl: 'px-10 py-5 text-2xl',
}

export function CyberButton({
  variant = 'primary',
  size = 'md',
  children,
  fullWidth = false,
  className = '',
  style,
  ...props
}: CyberButtonProps) {
  const isGhost = variant === 'ghost'

  return (
    <button
      className={[
        'cyber-btn',
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        fullWidth ? 'w-full' : '',
        className,
      ].join(' ')}
      style={isGhost ? {
        background: 'rgba(0,174,239,0.06)',
        border: '1.5px solid rgba(0,174,239,0.35)',
        color: 'var(--cyber-blue)',
        boxShadow: '0 0 12px rgba(0,174,239,0.08), inset 0 1px 0 rgba(0,174,239,0.08)',
        ...style,
      } : style}
      {...props}
    >
      {children}
    </button>
  )
}
