/**
 * CyberShow Interactive 2026 — Express + Socket.io Server
 * FINAL ASSEMBLY — Agent 7: Integration & Wiring End-to-End
 *
 * Initialization order: DB → StateStore.loadState() → Express routes → Socket.io → MIDI → listen
 */

import express from 'express'
import { createServer } from 'http'
import { Server as SocketIOServer } from 'socket.io'
import cors from 'cors'
import cookieParser from 'cookie-parser'
import path from 'path'
import fs from 'fs'
import { createHash } from 'crypto'
import { fileURLToPath } from 'url'
import { questionsRouter, ensureExtractedAudioForAllQuestions } from './api/questions.js'
import { semifinaleRouter } from './api/semifinale.js'
import { finalissimRouter } from './api/finalissim.js'
import { ipadRouter } from './api/ipad.js'
import { contactRouter } from './api/contact.js'
import { creditsRouter } from './api/credits.js'
import { createAudioVolumesRouter } from './api/audioVolumes.js'
import { initMixerBus, mixerBus } from './audio/MixerBus.js'
import { midiRouter } from './midi/midiConfig.js'
import { qlabRouter, initQlabFromConfig } from './midi/qlabConfig.js'
import { OscCommandServer } from './midi/OscCommandServer.js'
import { StreamDeckBridge } from './streamdeck/StreamDeckBridge.js'
import { createControlsRouter } from './api/controls.js'
import { mediaRouter } from './media/mediaServer.js'
import { GameEngine } from './game/GameEngine.js'
import { seedFinalissimQuestionsIfNeeded } from './db/finalissimSeed.js'
import { bootstrapCreditsIfNeeded } from './db/credits-bootstrap.js'
import { enrichCreditsIfNeeded } from './db/credits-enrich.js'
import { scrubCreditsNotesIfNeeded } from './db/credits-note-scrub.js'
import { registerSocketHandlers, createRegiaToken, createIpadToken, EVENT_CODE } from './socket/handlers.js'
import { BotSimulator } from './bot/BotSimulator.js'
import { AutopilotController } from './bot/AutopilotController.js'
import { isInRegiaRoom } from './socket/rooms.js'
import { SOCKET_ROOMS } from '../src/types/index.js'
import { rootLogger } from './lib/logger.js'
import { assertProductionSecrets } from './lib/envCheck.js'
import { featureFlags } from './lib/featureFlags.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const PORT = parseInt(process.env['PORT'] ?? '3000', 10)
const NODE_ENV = process.env['NODE_ENV'] ?? 'development'

assertProductionSecrets()

// Last-resort safety net: during a live show, staying up through a transient
// error (e.g. a stray SQLite/autosave throw) beats crashing every connected
// client. Log loudly but do NOT exit — the graceful SIGINT/SIGTERM path below
// still handles intentional shutdown (audit 2026-07).
process.on('uncaughtException', (err) => {
  rootLogger.error('uncaughtException (kept alive)', { message: err instanceof Error ? err.message : String(err), stack: err instanceof Error ? err.stack : undefined })
})
process.on('unhandledRejection', (reason) => {
  rootLogger.error('unhandledRejection (kept alive)', { reason: reason instanceof Error ? reason.message : String(reason) })
})

// ---------------------------------------------------------------------------
// 1. DB is initialized at import time (server/db/index.ts runs on first import)
//    StateStore.load() is called inside GameEngine constructor
// ---------------------------------------------------------------------------

// ---------------------------------------------------------------------------
// 2. Express app
// ---------------------------------------------------------------------------

const app = express()

app.use(cors({
  origin: NODE_ENV === 'development' ? true : false,
  credentials: true,
}))

app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.use(cookieParser())

// FIX(Agent7): Wire dedicated mediaRouter with proper cache/CORS headers (was raw express.static)
app.use('/media', mediaRouter)

// Health check
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', version: '1.0.0', timestamp: Date.now() })
})

// API routes
app.use('/api/questions', questionsRouter)
app.use('/api/semifinale', semifinaleRouter)
app.use('/api/finalissim', finalissimRouter)
app.use('/api/midi', midiRouter)
app.use('/api/qlab', qlabRouter)
app.use('/api/ipad', ipadRouter)
app.use('/api/contact', contactRouter)
app.use('/api/credits', creditsRouter)
app.use('/api/audio-volumes', createAudioVolumesRouter(() => mixerBus))

// Regia authentication endpoint
app.post('/api/regia/auth', (req, res) => {
  const body = req.body as { eventCode?: string }
  if (body.eventCode === EVENT_CODE) {
    const token = createRegiaToken()
    res.json({ success: true, token })
  } else {
    res.status(401).json({ success: false, error: 'Invalid event code' })
  }
})

// iPad (copione) authentication endpoint — uses a separate fixed code
const IPAD_CODE = process.env['IPAD_CODE'] ?? 'IPAD2026'
app.post('/api/ipad/auth', (req, res) => {
  const body = req.body as { code?: string }
  if (body.code === IPAD_CODE) {
    const token = createIpadToken()  // iPad gets 30-day token so it doesn't expire mid-event
    res.json({ success: true, token })
  } else {
    res.status(401).json({ success: false, error: 'Invalid iPad code' })
  }
})

// Build stamp: defined at module top-level (outside the production block) so
// the socket BUILD_STAMP emitter on the io.connection handler can reference
// it in any environment. In dev it's just a process-start timestamp.
let BUILD_STAMP = `dev-${Date.now().toString(36)}`

// FIX(Agent7): Serve Vite production build in production mode.
// Registered as a function called LAST (just before listen) so the SPA
// catch-all does not shadow engine-dependent GET routes (/api/controls,
// /api/streamdeck/*, /api/bots/*) that are mounted after this point (audit
// 2026-07: those returned index.html in prod because '*' matched first).
function registerProductionSpa(): void {
  if (NODE_ENV !== 'production') return
  const distPath = path.join(__dirname, '../dist')
  // Disable ETag entirely — Chrome on Windows sometimes serves stale HTML even
  // with Cache-Control: no-cache because of validator-only revalidation.
  app.set('etag', false)

  // Compute a build stamp from the current dist/index.html contents (hashed
  // bundle URLs change each build → file content changes → SHA changes).
  // Injected into HTML so the client-side script can detect a stale page.
  const computeBuildStamp = (): string => {
    try {
      const content = fs.readFileSync(path.join(distPath, 'index.html'), 'utf-8')
      return createHash('sha1').update(content).digest('hex').slice(0, 12)
    } catch {
      return Date.now().toString(36)
    }
  }
  BUILD_STAMP = computeBuildStamp()

  // Hashed assets in /assets/* are immutable — long cache. Anything else
  // (index.html, manifest, …) is served with no-store so browsers can never
  // serve a stale HTML pointing to an old bundle hash.
  app.use(express.static(distPath, {
    etag: false,
    lastModified: false,
    // Do NOT auto-serve index.html for '/' here — let '/' fall through to the
    // catch-all below so the landing page also gets the build-stamp injection
    // (audit 2026-07: the edge-cached landing shipped without the self-heal script).
    index: false,
    setHeaders: (res, filePath) => {
      if (filePath.includes(`${path.sep}assets${path.sep}`)) {
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable')
      } else {
        res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0')
        res.setHeader('Pragma', 'no-cache')
        res.setHeader('Expires', '0')
      }
    },
  }))

  // SPA catch-all — read index.html ourselves (no ETag/Last-Modified added),
  // inject a tiny inline cache-buster script, and send. The injected script
  // compares the current BUILD_STAMP to localStorage. On mismatch (= the user
  // is on a stale HTML pointing to a stale bundle), it forces a hard reload
  // with a cache-busting query string. First-time visitors just store the
  // stamp without reloading.
  app.get('*', (req, res) => {
    // Missing hashed bundles / media / unknown API routes must 404, not receive
    // the SPA shell with status 200 (audit 2026-07: a 200 text/html for a .js or
    // .mp4 URL causes a MIME/decode error instead of a clean 404, and is even
    // edge-cacheable under the asset URL).
    if (req.path.startsWith('/assets/') || req.path.startsWith('/media/') || req.path.startsWith('/api/')) {
      res.status(404).json({ error: 'Not found' })
      return
    }

    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0')
    res.setHeader('Pragma', 'no-cache')
    res.setHeader('Expires', '0')

    // Re-compute on each request — handles in-place asset updates without a restart.
    BUILD_STAMP = computeBuildStamp()

    let html: string
    try {
      html = fs.readFileSync(path.join(distPath, 'index.html'), 'utf-8')
    } catch (err) {
      console.error('[Server] Failed to read index.html:', err)
      res.status(500).send('Server error')
      return
    }

    const injectScript = `
<script>(function(){
  try {
    var STAMP = ${JSON.stringify(BUILD_STAMP)};
    var k = 'cs_build_stamp';
    var prev = window.localStorage.getItem(k);
    window.localStorage.setItem(k, STAMP);
    if (prev && prev !== STAMP && !location.search.includes('_csbust=')) {
      var sep = location.search ? '&' : '?';
      location.replace(location.pathname + location.search + sep + '_csbust=' + Date.now());
    }
  } catch (e) { /* localStorage unavailable — ignore */ }
})();</script>
<meta name="cs-build" content="${BUILD_STAMP}">
`
    // Inject right after <head> so it runs before any other script
    html = html.replace(/<head>/i, '<head>' + injectScript)
    res.send(html)
  })
}

// ---------------------------------------------------------------------------
// 3. HTTP server + Socket.io
// ---------------------------------------------------------------------------

const httpServer = createServer(app)

const io = new SocketIOServer(httpServer, {
  cors: {
    origin: NODE_ENV === 'development' ? true : false,
    credentials: true,
  },
  pingTimeout: 10000,
  pingInterval: 2000,
  // Hardening v2 Phase 7 — per-message deflate cuts ~40% off the larger
  // broadcasts (FULL_STATE_SYNC, GAME_STATE_SYNC, snapshot blobs). Threshold
  // 1024 skips compression for hot-path tiny messages (BUZZER_PRESS ~80B,
  // COUNTDOWN ~30B) where the CPU cost would outweigh the bandwidth win.
  perMessageDeflate: {
    threshold: 1024,
  },
})

// ---------------------------------------------------------------------------
// 4. Game Engine (StateStore.load() happens in constructor)
// ---------------------------------------------------------------------------

// Seed finalissima question pools (no-op if all four pools already have ≥100 entries).
seedFinalissimQuestionsIfNeeded()

// Credits — bootstrap (sync, parses correctAnswer → title/author) then enrich
// asynchronously via online APIs (iTunes for R1 music, Wikipedia for R2 films).
// Both gated by flag files so they run at most once per release.
bootstrapCreditsIfNeeded()
scrubCreditsNotesIfNeeded()
setImmediate(() => { void enrichCreditsIfNeeded() })

// Build synthesized system SFX (wrong-answer buzzer). Fire-and-forget via
// node spawn — uses ffmpeg-static so no system ffmpeg is required.
import('node:child_process').then(({ spawn }) => {
  import('node:fs').then(({ existsSync }) => {
    import('node:path').then(({ join, dirname }) => {
      import('node:url').then(({ fileURLToPath }) => {
        const __serverIndex = fileURLToPath(import.meta.url)
        const repoRoot = join(dirname(__serverIndex), '..')
        const mediaDir = process.env['MEDIA_DIR'] ?? join(repoRoot, 'media')
        const buzzerPath = join(mediaDir, 'system', 'wrong_buzzer.wav')
        if (existsSync(buzzerPath)) return
        console.log('[Server] wrong_buzzer.wav missing — building (background)')
        const scriptPath = join(repoRoot, 'scripts', 'build_system_sfx.mjs')
        const child = spawn('node', [scriptPath], {
          stdio: 'inherit',
          cwd: repoRoot,
          detached: false,
          env: { ...process.env, MEDIA_DIR: mediaDir },
        })
        child.on('exit', (code) => {
          console.log(`[Server] build_system_sfx exited with code ${code}`)
        })
        child.on('error', (err) => {
          console.warn('[Server] build_system_sfx spawn failed:', err.message)
        })
      })
    })
  })
})

// Build per-mini-team buzzer sounds on first boot if the directory is empty.
// Fire-and-forget: runs the standalone script via spawn so a failure doesn't
// crash the server. Idempotent — the script skips files that already exist.
// The script uses ffmpeg-static (npm dep) so no system ffmpeg required.
import('node:child_process').then(({ spawn }) => {
  import('node:fs').then(({ existsSync, readdirSync }) => {
    import('node:path').then(({ join, dirname }) => {
      import('node:url').then(({ fileURLToPath }) => {
        const __serverIndex = fileURLToPath(import.meta.url)
        const repoRoot = join(dirname(__serverIndex), '..')
        // Honour the same MEDIA_DIR env the GameEngine uses so the script writes
        // into the production volume (/app/data/media on Fly) rather than the
        // ephemeral image's media/ directory.
        const mediaDir = process.env['MEDIA_DIR'] ?? join(repoRoot, 'media')
        const miniteamsRoot = join(mediaDir, 'sounds', 'miniteams')
        let needsBuild = false
        if (!existsSync(miniteamsRoot)) {
          needsBuild = true
        } else {
          // Trigger if any macro folder is empty
          for (const macro of ['blue', 'red', 'green', 'yellow']) {
            const dir = join(miniteamsRoot, macro)
            if (!existsSync(dir) || readdirSync(dir).length === 0) {
              needsBuild = true
              break
            }
          }
        }
        if (!needsBuild) {
          console.log('[Server] mini-team SFX present — skipping build')
          return
        }
        console.log('[Server] mini-team SFX missing — building via scripts/build_miniteam_sounds.mjs (background)')
        const scriptPath = join(repoRoot, 'scripts', 'build_miniteam_sounds.mjs')
        const child = spawn('node', [scriptPath], {
          stdio: 'inherit',
          cwd: repoRoot,
          detached: false,
          env: { ...process.env, MEDIA_DIR: mediaDir },
        })
        child.on('exit', (code) => {
          console.log(`[Server] build_miniteam_sounds exited with code ${code}`)
        })
        child.on('error', (err) => {
          console.warn('[Server] build_miniteam_sounds spawn failed:', err.message)
        })
      })
    })
  })
})

const engine = new GameEngine(io)

// Transition to LOBBY on startup (if not restoring a different phase)
if (engine.store.gameState.phase === 'SETUP') {
  engine.transitionToLobby()
}

// Game controls REST API (Stream Deck integration)
app.use('/api/controls', createControlsRouter(engine))

// Reload questions into memory (called by QuizManager after any save)
app.post('/api/questions/reload', (_req, res) => {
  engine.reloadQuestions()
  res.json({ ok: true })
})

// ---------------------------------------------------------------------------
// 5. Socket.io Handlers — Register all 40+ event handlers
// ---------------------------------------------------------------------------

initMixerBus(io)
const stopSocketIntervals = registerSocketHandlers(io, engine)

// ---------------------------------------------------------------------------
// 5b. Bot Simulator — Demo mode (Agent 8)
// ---------------------------------------------------------------------------

const botSimulator = new BotSimulator()
botSimulator.setEngine(engine)
const autopilot = new AutopilotController(engine)

io.on('connection', (socket) => {
  // Runtime build-stamp check: emit current BUILD_STAMP so the client can
  // compare it with the stamp it captured at page load. On mismatch the
  // client auto-reloads to pick up the freshly deployed bundle, even if it
  // never re-fetched index.html. Critical when ledwall stays open across
  // deploys.
  socket.emit('BUILD_STAMP', { stamp: BUILD_STAMP })

  // Demo bot commands — Regia only
  socket.on('CMD_START_DEMO', (payload: { numBots: number }) => {
    if (!isInRegiaRoom(socket)) return
    const teamCount = engine.store.gameState.config.teamCount
    botSimulator.start(payload.numBots, teamCount)
    io.emit('DEMO_MODE', true)
    io.to('regia').emit('DEMO_STATUS', { running: true })
  })

  socket.on('CMD_STOP_DEMO', () => {
    if (!isInRegiaRoom(socket)) return
    botSimulator.stop()
    autopilot.stop()
    io.emit('DEMO_MODE', false)
    io.to('regia').emit('DEMO_STATUS', { running: false })
  })

  // Autopilot: starts bots + full game director together
  socket.on('CMD_START_AUTOPILOT', (payload: { numBots?: number }) => {
    if (!isInRegiaRoom(socket)) return
    const teamCount = engine.store.gameState.config.teamCount
    if (!botSimulator.isRunning) {
      botSimulator.start(payload.numBots ?? 8, teamCount)
    }
    autopilot.start()
    io.emit('DEMO_MODE', true)
    io.to('regia').emit('DEMO_STATUS', { running: true, autopilot: true })
    console.log('[Server] Autopilot started')
  })

  socket.on('CMD_STOP_AUTOPILOT', () => {
    if (!isInRegiaRoom(socket)) return
    autopilot.stop()
    botSimulator.stop()
    io.emit('DEMO_MODE', false)
    io.to('regia').emit('DEMO_STATUS', { running: false, autopilot: false })
    console.log('[Server] Autopilot stopped')
  })

  socket.on('CMD_GET_BOT_STATUS', () => {
    if (!isInRegiaRoom(socket)) return
    socket.emit('BOT_STATUS', botSimulator.getStatus())
  })

  socket.on('CMD_GET_BOT_REPORT', () => {
    if (!isInRegiaRoom(socket)) return
    socket.emit('BOT_REPORT', botSimulator.getReport())
  })

  // Debug: trigger a MIDI note manually
  socket.on('DEBUG_MIDI_TRIGGER', (payload: { note: number }) => {
    if (!isInRegiaRoom(socket)) return
    engine.midi.sendNote(payload.note)
  })

  // Debug: play a specific team sound
  socket.on('DEBUG_PLAY_TEAM_SOUND', (payload: { teamId: string }) => {
    if (!isInRegiaRoom(socket)) return
    const teamId = payload.teamId
    const TEAM_DEFAULT_SOUNDS: Record<string, string> = {
      blue: 'airhorn', red: 'trumpet', green: 'rooster', yellow: 'foghorn',
    }
    const team = engine.store.getTeam(teamId as import('../src/types/index.js').TeamId)
    const soundId = team?.soundId ?? TEAM_DEFAULT_SOUNDS[teamId] ?? 'airhorn'
    // Audio plays only on the ledwall (CLAUDE.md §10) — the ledwall is in
    // AUDIO_BROADCAST, not 'regia'. Emitting to 'regia' produced no sound
    // anywhere (audit 2026-07: the debug button was silently dead).
    io.to(SOCKET_ROOMS.AUDIO_BROADCAST).emit('PLAY_TEAM_SOUND', {
      macroTeamId: teamId,
      miniTeamId: '',
      soundUrl: `/media/sounds/${soundId}.wav`,
    })
  })

  // Debug: disconnect a random bot then reconnect
  socket.on('DEBUG_BOT_DISCONNECT', () => {
    if (!isInRegiaRoom(socket)) return
    botSimulator.simulateDisconnectReconnect()
  })
})

// Stream Deck bridge status
app.get('/api/streamdeck/status', (_req, res) => {
  if (!streamDeckBridge) {
    res.json({ enabled: false, reason: 'cloud mode' })
    return
  }
  res.json(streamDeckBridge.getStatus())
})

// Stream Deck — main action (smart button)
app.get('/api/streamdeck/main-action', (_req, res) => {
  const gs  = engine.store.gameState
  const phase = gs.phase
  const round = gs.currentRound ?? 1

  const ROUND_NAMES: Record<number, string> = { 1: 'IL MUSICHIERE', 2: 'IL VIDEO QUIZ', 3: 'PERSONAGGI FAMOSI' }

  let cmd: string | null   = null
  let line1 = ''
  let line2 = ''
  let color = '#444444'   // gray = disabled

  if (phase === 'SETUP' || phase === 'LOBBY') {
    cmd = 'start_vote'; line1 = 'AVVIA'; line2 = 'VOTAZIONE'; color = '#00c853'
  } else if (phase === 'VOTE') {
    line1 = 'VOTAZIONE'; line2 = 'IN CORSO'; color = '#444444'
  } else if (phase === 'BETWEEN_ROUNDS' && !gs.roundIntroShown) {
    cmd = 'next_round'; line1 = `ROUND ${round}`; line2 = ROUND_NAMES[round] ?? ''; color = '#00c853'
  } else if (phase === 'BETWEEN_ROUNDS' && gs.roundIntroShown) {
    cmd = 'next_question'; line1 = 'INIZIA'; line2 = 'ROUND'; color = '#00b0ff'
  } else if (phase === 'BETWEEN_QUESTIONS') {
    cmd = 'next_question'; line1 = 'PROSSIMA'; line2 = 'DOMANDA'; color = '#00b0ff'
  } else if (phase === 'PLAYING' && !gs.activeResponderId) {
    line1 = 'ATTESA'; line2 = 'BUZZER'; color = '#444444'
  } else if (phase === 'PLAYING' && gs.activeResponderId) {
    line1 = 'IN'; line2 = 'RISPOSTA'; color = '#ff9100'
  } else if (phase === 'FINALE' || phase === 'FINALE_LOBBY') {
    if (!gs.isSuspenseActive) {
      cmd = 'suspense'; line1 = ''; line2 = 'SUSPENSE'; color = '#aa00ff'
    } else {
      cmd = 'ok_finale'; line1 = 'RIVELA'; line2 = 'VINCITORE'; color = '#00c853'
    }
  } else {
    line1 = '—'; line2 = ''; color = '#444444'
  }

  // Generate SVG button image (72x72, cyberpunk style)
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="72" height="72">
    <rect width="72" height="72" rx="6" fill="#0a0a1a"/>
    <rect x="2" y="2" width="68" height="68" rx="5" fill="none" stroke="${color}" stroke-width="2" opacity="0.8"/>
    <text x="36" y="${line2 ? '30' : '40'}" font-family="monospace" font-size="${line1.length > 8 ? '9' : '11'}" font-weight="bold" fill="${color}" text-anchor="middle">${line1}</text>
    ${line2 ? `<text x="36" y="48" font-family="monospace" font-size="${line2.length > 8 ? '9' : '11'}" font-weight="bold" fill="${color}" text-anchor="middle">${line2}</text>` : ''}
  </svg>`

  const img = 'data:image/svg+xml;base64,' + Buffer.from(svg).toString('base64')

  res.json({ cmd, line1, line2, color, img, enabled: cmd !== null })
})

// Stream Deck — timer display button
app.get('/api/streamdeck/timer', (_req, res) => {
  const gs = engine.store.gameState
  const now = Date.now()

  let label = ''
  let seconds = 0
  let total = 0
  let color = '#444444'

  if (gs.voteEndsAt) {
    seconds = Math.max(0, Math.round((gs.voteEndsAt - now) / 1000))
    total = 60
    label = 'VOTAZIONE'
    color = '#00c853'
  } else if (gs.ritornelloEndsAt) {
    seconds = Math.max(0, Math.round((gs.ritornelloEndsAt - now) / 1000))
    total = 25
    label = 'RITORNELLO'
    color = '#ff9100'
  } else if (gs.answerTimerStartedAt && gs.activeResponderId) {
    const ANSWER_DURATION = 30
    const elapsed = Math.round((now - gs.answerTimerStartedAt) / 1000)
    seconds = Math.max(0, ANSWER_DURATION - elapsed)
    total = ANSWER_DURATION
    label = 'RISPOSTA'
    color = '#00b0ff'
  } else {
    label = '—'
    seconds = 0
    total = 0
    color = '#444444'
  }

  const pct = total > 0 ? seconds / total : 0
  const barW = Math.round(pct * 60)
  const timerColor = seconds <= 10 && total > 0 ? '#ff3d00' : color

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="72" height="72">
    <rect width="72" height="72" rx="6" fill="#0a0a1a"/>
    <rect x="2" y="2" width="68" height="68" rx="5" fill="none" stroke="${timerColor}" stroke-width="2" opacity="0.6"/>
    <text x="36" y="26" font-family="monospace" font-size="9" font-weight="bold" fill="${timerColor}" text-anchor="middle">${label}</text>
    <text x="36" y="48" font-family="monospace" font-size="22" font-weight="bold" fill="${timerColor}" text-anchor="middle">${seconds}</text>
    <rect x="6" y="56" width="60" height="4" rx="2" fill="#222"/>
    ${barW > 0 ? `<rect x="6" y="56" width="${barW}" height="4" rx="2" fill="${timerColor}"/>` : ''}
  </svg>`

  const img = 'data:image/svg+xml;base64,' + Buffer.from(svg).toString('base64')
  res.json({ label, seconds, total, color: timerColor, img, active: total > 0 })
})

// Bot status endpoint for debug mode
app.get('/api/bots/status', (_req, res) => {
  res.json({
    running: botSimulator.isRunning,
    bots: botSimulator.getStatus(),
  })
})

// Bot report with logs, errors, and stats
app.get('/api/bots/report', (_req, res) => {
  res.json(botSimulator.getReport())
})

// Bot logs (supports ?since=<timestamp> for incremental fetch)
app.get('/api/bots/logs', (req, res) => {
  const since = req.query['since'] ? parseInt(req.query['since'] as string, 10) : undefined
  res.json(botSimulator.getLogs(since))
})

// ---------------------------------------------------------------------------
// 6. MIDI controller — graceful degradation, never blocks startup
// ---------------------------------------------------------------------------

engine.midi.init().then(() => {
  // Default lighting state at boot — fires home_idle only if phase is still SETUP
  // (i.e. no game in progress restored from DB)
  engine.fireHomeIdleAtBoot()
}).catch((err: unknown) => {
  console.warn('[Server] MIDI init warning:', err)
})

// Local-hardware integrations (QLab/OSC/StreamDeck) only make sense on the
// operator's MacBook. In cloud (Fly.io) we set ENABLE_LOCAL_HARDWARE=false to
// avoid endless retry loops + log noise from absent AppleScript bridges.
const localHardwareEnabled = process.env['ENABLE_LOCAL_HARDWARE'] !== 'false'
let oscCmdServer: OscCommandServer | null = null
let streamDeckBridge: StreamDeckBridge | null = null

// QLab init runs in BOTH modes. With local hardware it picks the operator's
// configured backend (applescript/osc). Without local hardware it forces
// backend='bridge' so cue dispatch is forwarded to the companion that runs on
// the operator's Mac (see scripts/qlab-companion.ts).
initQlabFromConfig({ localHardware: localHardwareEnabled })

// Stream Deck bridge runs in BOTH modes too. localHardware=true binds the
// local ws://0.0.0.0:53004 port for direct plugin connections; false skips
// it and only the companion path is active (see scripts/streamdeck-companion.ts).
streamDeckBridge = new StreamDeckBridge()
streamDeckBridge.start(engine, { localHardware: localHardwareEnabled })

if (localHardwareEnabled) {
  oscCmdServer = new OscCommandServer()
  oscCmdServer.start(engine)
} else {
  console.log('[Server] ENABLE_LOCAL_HARDWARE=false → OSC disabled, QLab + StreamDeck via companion bridges')
}

// ---------------------------------------------------------------------------
// 7. Graceful shutdown (SIGINT/SIGTERM)
// ---------------------------------------------------------------------------

function gracefulShutdown(): void {
  console.log('\n[Server] Shutting down gracefully...')
  // Audit2 fix L — drop the socket-handler intervals (debug snapshot tick +
  // RTT probe) before tearing down the engine. Without this, they keep
  // firing for ~5s until the forced exit timer below.
  stopSocketIntervals()
  botSimulator.stop()
  oscCmdServer?.destroy()
  streamDeckBridge?.destroy()
  engine.shutdown()
  httpServer.close(() => {
    console.log('[Server] HTTP server closed')
    process.exit(0)
  })
  // Force exit after 5s if shutdown hangs
  setTimeout(() => {
    console.warn('[Server] Forced exit after 5s timeout')
    process.exit(1)
  }, 5000)
}

process.on('SIGINT', gracefulShutdown)
process.on('SIGTERM', gracefulShutdown)

// ---------------------------------------------------------------------------
// 8. Start server
// ---------------------------------------------------------------------------

// Register the SPA static + catch-all LAST, after every API route is mounted,
// so the production '*' handler can no longer shadow them (audit 2026-07).
registerProductionSpa()

httpServer.listen(PORT, '0.0.0.0', () => {
  console.log(`\n[Server] CyberShow Server running on http://0.0.0.0:${PORT}`)
  console.log(`   Environment: ${NODE_ENV}`)
  console.log(`   MIDI: ${engine.midi.mock ? 'MOCK mode' : 'Connected'}`)
  console.log(`   Health: http://localhost:${PORT}/health\n`)
  rootLogger.info('server listening', {
    port: PORT,
    env: NODE_ENV,
    midiMock: engine.midi.mock,
    featureFlags,
  })
  // Background: pre-extract audio tracks from all R2 question videos so the
  // ledwall <audio> engine can load a separate file from the <video> element
  // (avoids the same-MP4 decoder conflict that hides the question video).
  setImmediate(() => ensureExtractedAudioForAllQuestions())
})

export { io, app, engine }
