import { Router, type Request, type Response } from 'express'
import path from 'path'
import fs from 'fs'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// Lead persistence: append-only JSONL.
// In production with a Fly volume mounted at /app/data, leads land beside the DB.
// In development they land in <repo>/data/leads.jsonl.
const DATA_DIR = process.env['DATA_DIR'] ?? path.join(__dirname, '../../data')
const LEADS_FILE = path.join(DATA_DIR, 'leads.jsonl')

// Lead email notification via Resend — no-ops if RESEND_API_KEY is unset,
// so persistence above remains the source of truth either way.
const RESEND_API_KEY = process.env['RESEND_API_KEY']
const RESEND_FROM_EMAIL = process.env['RESEND_FROM_EMAIL'] ?? 'onboarding@resend.dev'
const LEAD_NOTIFICATION_EMAIL = process.env['LEAD_NOTIFICATION_EMAIL'] ?? 'hello@cybergameshow.com'

interface ContactPayload {
  fullName: string
  company: string
  email: string
  eventDate?: string
  participants?: string
  message?: string
  interest?: string
  submittedAt?: string
}

// RFC 5322-lite — good enough to reject obvious junk; full validation happens server-side downstream.
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function isValid(payload: unknown): payload is ContactPayload {
  if (typeof payload !== 'object' || payload === null) return false
  const p = payload as Record<string, unknown>
  return (
    typeof p['fullName'] === 'string' && p['fullName'].trim().length > 0 && p['fullName'].length <= 200 &&
    typeof p['company'] === 'string' && p['company'].length <= 200 &&
    typeof p['email'] === 'string' && EMAIL_RE.test(p['email']) && p['email'].length <= 200
  )
}

// Max persisted length per field — bounds what a single POST can write to the
// shared /app/data volume (which also holds the live-show quiz.db, §16.2).
const MAX_MESSAGE_LEN = 2000
const MAX_FIELD_LEN = 200

// Coerce an untrusted value to a bounded string, dropping non-primitives.
function clampField(value: unknown, max: number): string {
  const s =
    typeof value === 'string' ? value : typeof value === 'number' || typeof value === 'boolean' ? String(value) : ''
  return s.slice(0, max)
}

// Lightweight in-memory per-IP rate limit — no external deps. Prevents a bot
// from hammering this unauthenticated endpoint and filling the /app/data volume.
const RATE_LIMIT_WINDOW_MS = 60_000
const RATE_LIMIT_MAX = 5
const rateBuckets = new Map<string, number[]>()

function isRateLimited(ip: string): boolean {
  const now = Date.now()
  const windowStart = now - RATE_LIMIT_WINDOW_MS
  // Opportunistic sweep to keep the Map from growing unbounded across many IPs.
  if (rateBuckets.size > 1000) {
    for (const [key, times] of rateBuckets) {
      const fresh = times.filter((t) => t > windowStart)
      if (fresh.length === 0) rateBuckets.delete(key)
      else rateBuckets.set(key, fresh)
    }
  }
  const recent = (rateBuckets.get(ip) ?? []).filter((t) => t > windowStart)
  if (recent.length >= RATE_LIMIT_MAX) {
    rateBuckets.set(ip, recent)
    return true
  }
  recent.push(now)
  rateBuckets.set(ip, recent)
  return false
}

async function sendLeadNotification(record: ContactPayload & { receivedAt: string }): Promise<void> {
  if (!RESEND_API_KEY) return

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: RESEND_FROM_EMAIL,
        to: LEAD_NOTIFICATION_EMAIL,
        reply_to: record.email,
        subject: `Nuovo lead: ${record.fullName}${record.company ? ` (${record.company})` : ''}`,
        text: [
          `Nome: ${record.fullName}`,
          `Azienda: ${record.company || 'n/d'}`,
          `Email: ${record.email}`,
          `Data ipotetica evento: ${record.eventDate || 'n/d'}`,
          `Partecipanti previsti: ${record.participants || 'n/d'}`,
          `Interesse: ${record.interest || 'n/d'}`,
          '',
          `Messaggio:`,
          record.message || '(nessuno)',
        ].join('\n'),
      }),
    })
    if (!res.ok) {
      console.error(`[Contact] Resend notification failed: HTTP ${res.status} — ${await res.text()}`)
    }
  } catch (err) {
    console.error('[Contact] Resend notification error:', err)
  }
}

export const contactRouter = Router()

contactRouter.post('/', (req: Request, res: Response) => {
  try {
    const ip = (req.headers['x-forwarded-for'] as string | undefined)?.split(',')[0]?.trim() ?? req.ip ?? 'unknown'
    const userAgent = req.headers['user-agent'] ?? 'unknown'

    if (isRateLimited(ip)) {
      res.status(429).json({ error: 'Too many requests — please try again later.' })
      return
    }

    const payload = req.body as unknown
    if (!isValid(payload)) {
      res.status(400).json({ error: 'Invalid payload — fullName, email are required.' })
      return
    }

    // Build the persisted record from an explicit allowlist — never spread the
    // raw client payload (drops unknown keys, bounds every field's length).
    const record = {
      fullName: clampField(payload.fullName, MAX_FIELD_LEN),
      company: clampField(payload.company, MAX_FIELD_LEN),
      email: clampField(payload.email, MAX_FIELD_LEN),
      eventDate: clampField(payload.eventDate, MAX_FIELD_LEN),
      participants: clampField(payload.participants, MAX_FIELD_LEN),
      interest: clampField(payload.interest, MAX_FIELD_LEN),
      message: clampField(payload.message, MAX_MESSAGE_LEN),
      submittedAt: clampField(payload.submittedAt, MAX_FIELD_LEN),
      receivedAt: new Date().toISOString(),
      ip,
      userAgent: clampField(userAgent, MAX_FIELD_LEN),
    }

    fs.mkdirSync(DATA_DIR, { recursive: true })
    fs.appendFileSync(LEADS_FILE, JSON.stringify(record) + '\n')

    console.log(
      `[Contact] New lead: ${record.fullName} <${record.email}> from ${record.company || 'n/d'} (${record.participants || '?'} ppl, ${record.eventDate || 'no date'})`,
    )

    void sendLeadNotification(record)

    res.status(201).json({ ok: true })
  } catch (err) {
    console.error('[Contact] Failed to persist lead:', err)
    res.status(500).json({ error: 'Failed to record lead' })
  }
})
