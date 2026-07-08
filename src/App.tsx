import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Component, lazy, Suspense, useEffect, type ReactNode } from 'react'
import { io as socketIo } from 'socket.io-client'
import PlayerView from './views/PlayerView'
import LedwallView from './views/LedwallView'
import AdminDashboard from './views/AdminDashboard'
import IpadView from './views/IpadView'
import DebugView from './views/DebugView'
import MixAudioView from './views/MixAudioView'

// Runtime build-stamp check: whenever the socket connects/reconnects the
// server emits the current BUILD_STAMP. We compare it to the stamp written
// to localStorage by the inject script in server/index.ts. If the server
// has been redeployed since the page was loaded, the stamps differ and we
// auto-reload to fetch the new bundle. Critical for ledwall / regia which
// stay open across deploys (otherwise stale bundles cause visible bugs
// like double-audio R3 confirm video).
function BuildStampReloader() {
  useEffect(() => {
    // Skip the marketing landing '/' entirely: it is served from Cloudflare
    // edge (§16.4) precisely so landing visits do NOT wake the auto-stopped
    // Fly machine. Opening a socket here would defeat that. Only the long-lived
    // stage views (/play, /regia, /ledwall, /ipad, /debug, /mix-audio) need the
    // build-stamp reload, and landing→app navigation is not a real SPA flow.
    if (window.location.pathname === '/') return
    const sock = socketIo({ transports: ['websocket', 'polling'] })
    const handler = (payload: { stamp?: string }) => {
      const newStamp = payload?.stamp
      if (!newStamp) return
      let stored: string | null = null
      try { stored = window.localStorage.getItem('cs_build_stamp') } catch { /* ignore */ }
      if (stored && stored !== newStamp) {
        try { window.localStorage.setItem('cs_build_stamp', newStamp) } catch { /* ignore */ }
        const sep = window.location.search ? '&' : '?'
        window.location.replace(window.location.pathname + window.location.search + sep + '_csbust=' + Date.now())
      } else if (!stored) {
        try { window.localStorage.setItem('cs_build_stamp', newStamp) } catch { /* ignore */ }
      }
    }
    sock.on('BUILD_STAMP', handler)
    return () => {
      sock.off('BUILD_STAMP', handler)
      sock.disconnect()
    }
  }, [])
  return null
}

// LandingView is lazy because it pulls in three.js (~280KB gzipped) — only
// loaded when someone visits / directly. Players entering via QR go to /play
// and never pay this cost.
const LandingView = lazy(() => import('./views/LandingView'))

class ErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state: { error: Error | null } = { error: null }
  static getDerivedStateFromError(error: Error) { return { error } }
  render() {
    if (this.state.error) {
      return (
        <div style={{ background: '#0a0a1a', color: '#ff3c3c', padding: 40, fontFamily: 'monospace', minHeight: '100vh' }}>
          <h1 style={{ fontSize: 24, marginBottom: 16 }}>CYBERGAMESHOW — Runtime Error</h1>
          <pre style={{ color: '#ff9999', whiteSpace: 'pre-wrap', fontSize: 14 }}>{this.state.error.message}</pre>
          <pre style={{ color: '#666', whiteSpace: 'pre-wrap', fontSize: 11, marginTop: 16 }}>{this.state.error.stack}</pre>
          <button onClick={() => window.location.reload()} style={{ marginTop: 24, padding: '8px 24px', background: '#ff3c3c', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 14 }}>
            RICARICA
          </button>
        </div>
      )
    }
    return this.props.children
  }
}

export default function App() {
  return (
    <ErrorBoundary>
      <BuildStampReloader />
      <BrowserRouter>
        <Routes>
          <Route
            path="/"
            element={
              <Suspense fallback={<div className="min-h-screen w-full bg-cyber-bg" />}>
                <LandingView />
              </Suspense>
            }
          />
          <Route path="/play" element={<PlayerView />} />
          <Route path="/app" element={<Navigate to="/play" replace />} />
          <Route path="/ledwall" element={<LedwallView />} />
          <Route path="/regia" element={<AdminDashboard />} />
          <Route path="/ipad" element={<IpadView />} />
          <Route path="/debug" element={<DebugView />} />
          <Route path="/mix-audio" element={<MixAudioView />} />
        </Routes>
      </BrowserRouter>
    </ErrorBoundary>
  )
}
