// =============================================================================
// CYBERSHOW 2026 — Feature flag registry
// Each hardening v2 phase ships behind a flag in `.env`. Default: false (legacy
// behavior). Flip to `true` once stable in staging. Read once at boot — flip
// requires restart, which is intentional: the recovery code itself depends on
// these being stable for the lifetime of a process.
// =============================================================================

function readBool(name: string, fallback: boolean): boolean {
  const raw = process.env[name]
  if (raw === undefined) return fallback
  const v = raw.trim().toLowerCase()
  return v === '1' || v === 'true' || v === 'yes' || v === 'on'
}

export const featureFlags = {
  /** Phase 1: persist player roster + sessions in SQLite. */
  playerPersistence: readBool('FF_PLAYER_PERSISTENCE', false),
  /** Phase 2: recover runtime state (responder, buzzer, timers) after restart. */
  runtimeRecovery: readBool('FF_RUNTIME_RECOVERY', false),
  /** Phase 5: emit FULL_STATE_SYNC instead of multiple separate events. */
  fullStateSync: readBool('FF_FULL_STATE_SYNC', false),
  /** Phase 6: buzzer fairness v2 (window + RTT-corrected effective time). */
  buzzerFairnessV2: readBool('FF_BUZZER_FAIRNESS_V2', false),
  /** Phase 7: server-driven countdown (single COUNTDOWN_START event). */
  serverCountdown: readBool('FF_SERVER_COUNTDOWN', false),
} as const

export type FeatureFlags = typeof featureFlags
