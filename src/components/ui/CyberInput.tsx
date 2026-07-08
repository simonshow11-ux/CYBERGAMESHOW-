import { InputHTMLAttributes, forwardRef } from 'react'

interface CyberInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
}

export const CyberInput = forwardRef<HTMLInputElement, CyberInputProps>(
  ({ label, error, className = '', style, ...props }, ref) => {
    return (
      <div className="w-full">
        {label && (
          <label
            className="block text-xs font-bold mb-2 tracking-[0.2em] uppercase"
            style={{
              fontFamily: "'Orbitron', sans-serif",
              color: 'var(--cyber-blue)',
              textShadow: '0 0 8px rgba(0,174,239,0.2)',
            }}
          >
            {label}
          </label>
        )}
        <input
          ref={ref}
          className={[
            'w-full px-4 py-3 rounded-cyber',
            'text-white placeholder-white/20',
            'text-base',
            'transition-all duration-200',
            'focus:outline-none',
            className,
          ].join(' ')}
          style={{
            background: 'rgba(4,4,8,0.8)',
            border: error
              ? '2px solid rgba(178,34,34,0.7)'
              : '2px solid rgba(0,174,239,0.25)',
            boxShadow: error
              ? '0 0 12px rgba(178,34,34,0.15), inset 0 2px 6px rgba(0,0,0,0.4)'
              : 'inset 0 2px 6px rgba(0,0,0,0.4)',
            fontFamily: "'Exo 2', sans-serif",
            ...style,
          }}
          onFocus={(e) => {
            if (!error) {
              e.currentTarget.style.borderColor = 'rgba(0,174,239,0.6)'
              e.currentTarget.style.boxShadow = '0 0 16px rgba(0,174,239,0.15), 0 0 40px rgba(0,174,239,0.06), inset 0 2px 6px rgba(0,0,0,0.4)'
            }
            props.onFocus?.(e)
          }}
          onBlur={(e) => {
            if (!error) {
              e.currentTarget.style.borderColor = 'rgba(0,174,239,0.25)'
              e.currentTarget.style.boxShadow = 'inset 0 2px 6px rgba(0,0,0,0.4)'
            }
            props.onBlur?.(e)
          }}
          {...props}
        />
        {error && (
          <p
            className="mt-1.5 text-xs font-medium tracking-wider"
            style={{ color: 'var(--cyber-red)', textShadow: '0 0 8px rgba(178,34,34,0.3)' }}
          >
            {error}
          </p>
        )}
      </div>
    )
  }
)

CyberInput.displayName = 'CyberInput'
