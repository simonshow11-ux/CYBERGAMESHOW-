// =============================================================================
// CYBERSHOW 2026 — Structured JSON logger
// Used for any production-relevant event (recovery, auth, buzzer fairness,
// reconnects). Emits one JSON line per record so logs can be piped through
// jq / shipped to a log aggregator without parsing free-form text.
// =============================================================================

export type LogLevel = 'debug' | 'info' | 'warn' | 'error'

export interface LogRecord {
  ts: string
  level: LogLevel
  module: string
  msg: string
  [key: string]: unknown
}

type Fields = Record<string, unknown>

const LEVEL_RANK: Record<LogLevel, number> = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40,
}

const envLevel = (process.env['LOG_LEVEL'] ?? 'info').toLowerCase() as LogLevel
const MIN_LEVEL = LEVEL_RANK[envLevel] ?? LEVEL_RANK.info

function emit(level: LogLevel, module: string, msg: string, fields?: Fields): void {
  if (LEVEL_RANK[level] < MIN_LEVEL) return
  const record: LogRecord = {
    ts: new Date().toISOString(),
    level,
    module,
    msg,
    ...(fields ?? {}),
  }
  const out = JSON.stringify(record)
  if (level === 'error') {
    process.stderr.write(out + '\n')
  } else {
    process.stdout.write(out + '\n')
  }
}

export interface Logger {
  debug(msg: string, fields?: Fields): void
  info(msg: string, fields?: Fields): void
  warn(msg: string, fields?: Fields): void
  error(msg: string, fields?: Fields): void
  child(extraModule: string): Logger
}

export function createLogger(module: string): Logger {
  return {
    debug: (msg, fields) => emit('debug', module, msg, fields),
    info: (msg, fields) => emit('info', module, msg, fields),
    warn: (msg, fields) => emit('warn', module, msg, fields),
    error: (msg, fields) => emit('error', module, msg, fields),
    child: (extra) => createLogger(`${module}:${extra}`),
  }
}

export const rootLogger = createLogger('server')
