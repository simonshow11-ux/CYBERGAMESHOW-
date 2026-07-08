import { useCallback, useEffect, useRef, useState } from 'react'

interface FullscreenToggleProps {
  className?: string
  /**
   * When true, the button stays visible even in PWA standalone mode.
   * Used on iPad where the presenter always needs the toggle on screen,
   * regardless of whether the page is installed as a home-screen app.
   */
  forcedVisible?: boolean
}

interface FsDocument extends Document {
  webkitFullscreenElement?: Element | null
  webkitExitFullscreen?: () => Promise<void>
}
interface FsElement extends HTMLElement {
  webkitRequestFullscreen?: () => Promise<void>
}

/**
 * FullscreenToggle — floating button that toggles browser fullscreen.
 * Uses the Fullscreen API (with webkit prefix) so Chrome, Safari desktop,
 * and Android browsers all work. On iOS Safari the API is not supported
 * on arbitrary elements; we keep the button visible and, on click, show
 * a short hint about "Add to Home Screen" for true fullscreen via PWA.
 * Hidden entirely when the page is already in PWA standalone mode.
 */
export function FullscreenToggle({ className, forcedVisible = false }: FullscreenToggleProps = {}) {
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false)
  const [hint, setHint] = useState<string | null>(null)
  const [hidden, setHidden] = useState<boolean>(false)
  const hintTimer = useRef<number | null>(null)

  useEffect(() => {
    if (typeof window === 'undefined') return
    // forcedVisible short-circuits the standalone detection: the button
    // must always render (e.g. the on-stage iPad presenter view).
    if (forcedVisible) {
      setHidden(false)
      return
    }
    const isStandalone =
      window.matchMedia?.('(display-mode: standalone)').matches ||
      // Safari-specific PWA flag
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true
    setHidden(Boolean(isStandalone))
  }, [forcedVisible])

  useEffect(() => {
    const doc = document as FsDocument
    const handler = () => {
      const el = document.fullscreenElement ?? doc.webkitFullscreenElement ?? null
      setIsFullscreen(el !== null)
    }
    document.addEventListener('fullscreenchange', handler)
    document.addEventListener('webkitfullscreenchange', handler)
    handler()
    return () => {
      document.removeEventListener('fullscreenchange', handler)
      document.removeEventListener('webkitfullscreenchange', handler)
    }
  }, [])

  const showHint = useCallback((msg: string) => {
    setHint(msg)
    if (hintTimer.current !== null) window.clearTimeout(hintTimer.current)
    hintTimer.current = window.setTimeout(() => setHint(null), 4200)
  }, [])

  const toggle = useCallback(async () => {
    const doc = document as FsDocument
    const root = document.documentElement as FsElement
    const isFs = (document.fullscreenElement ?? doc.webkitFullscreenElement) !== null

    if (isFs) {
      if (document.exitFullscreen) return document.exitFullscreen().catch(() => undefined)
      if (doc.webkitExitFullscreen) return doc.webkitExitFullscreen().catch(() => undefined)
      return
    }

    // iOS Safari does not support page-level fullscreen. Only PWA mode
    // ("Add to Home Screen") gives a real fullscreen experience.
    const ua = typeof navigator !== 'undefined' ? navigator.userAgent : ''
    const isIOS = /iPad|iPhone|iPod/.test(ua) && !(window as Window & { MSStream?: unknown }).MSStream
    if (isIOS) {
      const msg = 'Su iPhone: Safari → tocca il pulsante Condividi → scegli "Aggiungi alla schermata Home" per avere lo schermo intero.'
      showHint(msg)
      window.alert(msg)
      return
    }

    const request = root.requestFullscreen?.bind(root) ?? root.webkitRequestFullscreen?.bind(root)
    if (!request) {
      showHint('Schermo intero non supportato su questo browser')
      return
    }

    try {
      await request()
      await new Promise((r) => window.setTimeout(r, 150))
      const stillNotFs = (document.fullscreenElement ?? doc.webkitFullscreenElement) === null
      if (stillNotFs) showHint('Schermo intero non disponibile su questo browser')
    } catch {
      showHint('Schermo intero non disponibile su questo browser')
    }
  }, [showHint])

  if (hidden) return null

  return (
    <>
      <button
        type="button"
        onClick={toggle}
        aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
        title={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
        className={`fixed z-50 flex items-center justify-center rounded-full transition-transform duration-150 hover:scale-110 active:scale-95 ${className ?? 'top-4 right-4'}`}
        style={{
          width: 40,
          height: 40,
          background: 'rgba(0,174,239,0.08)',
          border: '1.5px solid rgba(0,174,239,0.55)',
          color: 'var(--cyber-cyan, #00FFFF)',
          boxShadow:
            '0 0 14px rgba(0,174,239,0.35), 0 0 28px rgba(237,0,140,0.15), inset 0 1px 0 rgba(0,174,239,0.15)',
          fontFamily: "'Orbitron', sans-serif",
          fontSize: '1.15rem',
          lineHeight: 1,
          textShadow: '0 0 8px rgba(0,255,255,0.75)',
          cursor: 'pointer',
          userSelect: 'none',
          backdropFilter: 'blur(4px)',
        }}
      >
        {isFullscreen ? '\u2922' : '\u26F6'}
      </button>
      {hint !== null && (
        <div
          className="fixed z-50 max-w-[90vw] px-4 py-2 rounded-lg text-xs font-medium pointer-events-none"
          style={{
            top: 64,
            right: 12,
            background: 'rgba(10,12,20,0.92)',
            border: '1px solid rgba(0,174,239,0.5)',
            color: '#E0F7FF',
            boxShadow: '0 0 18px rgba(0,174,239,0.3)',
            backdropFilter: 'blur(6px)',
          }}
          role="status"
        >
          {hint}
        </div>
      )}
    </>
  )
}
