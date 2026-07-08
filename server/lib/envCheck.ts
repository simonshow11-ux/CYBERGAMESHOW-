// =============================================================================
// CYBERSHOW 2026 — Production environment validation
// Fail fast at boot if NODE_ENV=production and any sensitive secret is still
// set to its checked-in default placeholder. Prevents silent deploys that
// would accept the example/default codes in front of real users.
// =============================================================================

import { rootLogger } from './logger.js'
import { featureFlags } from './featureFlags.js'

const log = rootLogger.child('envCheck')

interface SecretCheck {
  envVar: string
  forbiddenDefaults: string[]
  description: string
}

const SECRETS: SecretCheck[] = [
  {
    envVar: 'JWT_SECRET',
    forbiddenDefaults: [
      'cybershow-default-secret-change-me',
      'your-super-secret-jwt-key-change-this',
    ],
    description: 'Signing key for Regia/iPad/player JWTs',
  },
  {
    envVar: 'EVENT_SECRET_KEY',
    forbiddenDefaults: ['SHOW-EXAMPLE-KEY'],
    description: 'Code that gates Regia authentication',
  },
  {
    envVar: 'IPAD_CODE',
    forbiddenDefaults: [],
    description: 'Code that gates iPad spectator authentication',
  },
]

export function assertProductionSecrets(): void {
  const nodeEnv = process.env['NODE_ENV'] ?? 'development'
  if (nodeEnv !== 'production') return

  const violations: string[] = []
  for (const check of SECRETS) {
    const current = process.env[check.envVar]
    if (current === undefined || current === '') {
      violations.push(`${check.envVar} is unset (${check.description})`)
      continue
    }
    if (check.forbiddenDefaults.includes(current)) {
      violations.push(`${check.envVar} is using a checked-in default (${check.description})`)
    }
  }

  if (violations.length === 0) {
    log.info('production secrets validated', { count: SECRETS.length })
    // Audit2 fix M — emit a loud warning if a critical recovery flag is OFF
    // in production. These don't block boot (they're feature flags by design)
    // but a silent FF_PLAYER_PERSISTENCE=false in production means a server
    // restart during the show would kick every connected player. Surface it
    // so ops can notice before the audience does.
    const recommendedInProd: Array<keyof typeof featureFlags> = [
      'playerPersistence',
      'runtimeRecovery',
    ]
    const off = recommendedInProd.filter((k) => !featureFlags[k])
    if (off.length > 0) {
      log.warn('production booting without recommended feature flags', { off })
      process.stderr.write(
        `[envCheck] WARNING: NODE_ENV=production but these flags are OFF: ${off.join(', ')}\n` +
        `[envCheck] A server restart will kick every connected player. Enable them in .env unless you have a specific reason.\n`,
      )
    }
    return
  }

  log.error('refusing to boot in production with insecure secrets', { violations })
  for (const v of violations) {
    process.stderr.write(`[envCheck] ${v}\n`)
  }
  process.stderr.write('[envCheck] Set strong values in .env or your process manager and restart.\n')
  process.exit(1)
}
