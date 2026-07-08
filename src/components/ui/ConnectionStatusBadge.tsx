import { motion, AnimatePresence } from 'framer-motion'
import { useI18n } from '@/hooks/useI18n'
import type { ConnectionStatus } from '@/hooks/useSocket'

interface Props {
  status: ConnectionStatus
  /** Override placement. Default is fixed top-center, above page content. */
  className?: string
}

/**
 * Hardening v2 Phase 4 — small banner that surfaces socket connection
 * state to every screen (smartphone, regia, ledwall). Hidden when
 * connected; pulses yellow during the socket.io reconnection backoff;
 * locks red after the longer offline grace.
 */
export function ConnectionStatusBadge({ status, className }: Props) {
  const { t } = useI18n()
  const visible = status !== 'connected'

  const variant = status === 'offline'
    ? {
        background: 'linear-gradient(90deg, #B22222, #ff4444)',
        border: '2px solid #ff6060',
        boxShadow: '0 0 12px rgba(255, 96, 96, 0.6)',
        text: t('connection.offline'),
      }
    : {
        background: 'linear-gradient(90deg, #c8a000, #FFD700)',
        border: '2px solid #FFD700',
        boxShadow: '0 0 12px rgba(255, 215, 0, 0.5)',
        text: t('connection.reconnecting'),
      }

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="conn-status"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.18 }}
          className={
            className ??
            'fixed top-2 left-1/2 -translate-x-1/2 z-[1000] pointer-events-none'
          }
          style={{
            background: variant.background,
            border: variant.border,
            boxShadow: variant.boxShadow,
            color: '#0a0a0a',
            fontFamily: 'monospace',
            fontWeight: 800,
            letterSpacing: '0.08em',
            fontSize: '0.78rem',
            padding: '6px 14px',
            borderRadius: 8,
            textShadow: '0 1px 0 rgba(255,255,255,0.25)',
          }}
        >
          <motion.span
            animate={
              status === 'reconnecting'
                ? { opacity: [0.55, 1, 0.55] }
                : { opacity: 1 }
            }
            transition={{ duration: 1.4, repeat: Infinity }}
            style={{ display: 'inline-block' }}
          >
            {variant.text}
          </motion.span>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
