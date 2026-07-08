/**
 * Audio math helpers for the mix-audio page.
 *
 * Conventions:
 *   - dB range for faders is -∞..0 (no boost above unity).
 *   - DB_SILENCE (-200) represents "-Infinity" since JSON cannot serialise it.
 *   - `position` is fader position [0..1] from TOP (0 = unity, 1 = silence).
 *   - `linear` is absolute linear gain in [0..1] applied to a Web Audio GainNode.
 */

import { DB_SILENCE } from '@/types/index'

export const FADER_MIN_DB = -60
export const FADER_MAX_DB = 12
export const EQ_MIN_DB = -15
export const EQ_MAX_DB = 15

export function dbToLinear(db: number): number {
  if (db <= FADER_MIN_DB) return 0
  return Math.pow(10, db / 20)
}

export function linearToDb(gain: number): number {
  if (gain <= 0) return DB_SILENCE
  return 20 * Math.log10(gain)
}

// Position 0 = top, 1 = bottom. Unity (0 dB) sits at the middle so the
// operator can boost above by dragging up and attenuate below by dragging down.
const POS_TO_DB_TABLE: Array<[number, number]> = [
  [0.00,  FADER_MAX_DB],
  [0.20,   6],
  [0.35,   3],
  [0.50,   0],
  [0.60,  -3],
  [0.70,  -6],
  [0.80, -12],
  [0.90, -24],
  [1.00, FADER_MIN_DB],
]

export function positionToDb(pos: number): number {
  const p = Math.max(0, Math.min(1, pos))
  if (p >= 1) return DB_SILENCE
  for (let i = 0; i < POS_TO_DB_TABLE.length - 1; i++) {
    const [p0, db0] = POS_TO_DB_TABLE[i]!
    const [p1, db1] = POS_TO_DB_TABLE[i + 1]!
    if (p >= p0 && p <= p1) {
      const t = (p - p0) / (p1 - p0)
      return db0 + (db1 - db0) * t
    }
  }
  return DB_SILENCE
}

export function dbToPosition(db: number): number {
  if (db <= FADER_MIN_DB) return 1
  if (db >= FADER_MAX_DB) return 0
  for (let i = 0; i < POS_TO_DB_TABLE.length - 1; i++) {
    const [p0, db0] = POS_TO_DB_TABLE[i]!
    const [p1, db1] = POS_TO_DB_TABLE[i + 1]!
    if (db <= db0 && db >= db1) {
      const t = (db - db0) / (db1 - db0)
      return p0 + (p1 - p0) * t
    }
  }
  return 1
}

export function formatDb(db: number): string {
  if (db <= FADER_MIN_DB) return '-∞'
  return db.toFixed(1)
}

/** Peak-hold helper. Maintains a peak that decays after `holdMs`. */
export class PeakHold {
  private peak = DB_SILENCE
  private peakAt = 0
  constructor(private holdMs = 800) {}

  update(currentDb: number, nowMs: number): number {
    if (currentDb >= this.peak) {
      this.peak = currentDb
      this.peakAt = nowMs
    } else if (nowMs - this.peakAt > this.holdMs) {
      const elapsed = nowMs - this.peakAt - this.holdMs
      this.peak = Math.max(currentDb, this.peak - (elapsed / 200) * 6)
      this.peakAt = nowMs
    }
    return this.peak
  }
}
