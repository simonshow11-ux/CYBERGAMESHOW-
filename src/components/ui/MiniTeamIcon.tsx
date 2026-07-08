// =============================================================================
// CYBERSHOW 2026 — MiniTeamIcon
// Per-mini-team emoji badge. Each of the 160 mini-team names (40 per macro)
// maps to a themed glyph; the badge background uses the macro-team color, so
// the icon is both recognizable (the name's theme) AND visually anchored to
// the player's macro-team identity.
// =============================================================================

import type { TeamId } from '@/types/index'
import { TEAM_COLORS } from '@/types/index'

// ---------------------------------------------------------------------------
// Name → emoji map
// ---------------------------------------------------------------------------

const NAME_EMOJI: Record<string, string> = {
  // Blue — Acqua
  'pesciolini': '🐟', 'delfini': '🐬', 'onde': '🌊', 'meduse': '🪼',
  'squali': '🦈', 'coralli': '🪸', 'polpi': '🐙', 'stelle-marine': '⭐',
  'cavallucci': '🐴', 'balene': '🐋', 'anguille': '🐍', 'granchi': '🦀',
  'aragoste': '🦞', 'tartarughe': '🐢', 'pinguini': '🐧', 'lontre': '🦦',
  'foche': '🦭', 'orche': '🐳', 'mante': '🐠', 'piranha': '🦷',
  'salmoni': '🐟', 'tonni': '🐟', 'barracuda': '🐟', 'gamberetti': '🦐',
  'ricci-di-mare': '🦔', 'anemoni': '🌸', 'ostriche': '🦪', 'vongole': '🐚',
  'sirene': '🧜', 'tritoni': '🔱', 'nettuni': '🔱', 'poseidoni': '🔱',
  'corsari': '🏴\u200d☠️', 'pirati': '🏴\u200d☠️', 'marinai': '⚓', 'naufragi': '🚢',
  'subacquei': '🤿', 'sommergibili': '🚤', 'kraken': '🐙', 'leviatan': '🐉',

  // Red — Fuoco
  'draghi': '🐉', 'salamandre': '🦎', 'fenici': '🔥', 'vulcani': '🌋',
  'lava': '🌋', 'fiamme': '🔥', 'braci': '🔥', 'scintille': '✨',
  'meteore': '☄️', 'comete': '☄️', 'magma': '🌋', 'torce': '🔦',
  'falo': '🔥', 'incendiari': '🔥', 'forgiatori': '🔨', 'dragoni': '🐲',
  'cobra': '🐍', 'leoni': '🦁', 'tigri': '🐅', 'aquile-rosse': '🦅',
  'lupi-di-fuoco': '🐺', 'scorpioni': '🦂', 'pantere': '🐆', 'fuochisti': '🔥',
  'pompieri': '🧯', 'guerrieri': '⚔️', 'legioni': '🛡️', 'gladiatori': '🗡️',
  'berserker': '🪓', 'faraoni': '👑', 'stregoni': '🧙', 'alchimisti': '⚗️',
  'maghi': '🧙', 'sciamani': '🪶', 'piromanti': '🔥', 'demoni': '👹',
  'infernali': '😈', 'ignei': '🔥', 'titani': '🗿', 'eroi': '🦸',

  // Green — Terra
  'lupi': '🐺', 'orsi': '🐻', 'cinghiali': '🐗', 'volpi': '🦊',
  'cervi': '🦌', 'gufi': '🦉', 'tassi': '🦡', 'ricci': '🦔',
  'scoiattoli': '🐿️', 'caprioli': '🦌', 'bisonti': '🦬', 'elefanti': '🐘',
  'gorilla': '🦍', 'leopardi': '🐆', 'puma': '🐆', 'linci': '🐈',
  'ghepardi': '🐆', 'iene': '🐕', 'formiche': '🐜', 'api': '🐝',
  'radici': '🌱', 'rocce': '🪨', 'montagne': '⛰️', 'foreste': '🌲',
  'funghi': '🍄', 'cristalli': '💎', 'minatori': '⛏️', 'druidi': '🌿',
  'gnomi': '🧝', 'troll': '👹', 'giganti': '🗿', 'sentinelle': '🛡️',
  'custodi': '🗝️', 'guardiani': '🛡️', 'cacciatori': '🏹', 'ranger': '🏹',
  'nomadi': '🐪', 'tribu': '🪘', 'clan': '⚔️', 'sciamani-terra': '🪶',

  // Yellow — Aria
  'aquile': '🦅', 'falchi': '🦅', 'condor': '🦅', 'rondini': '🐦',
  'colibri': '🐦', 'albatros': '🕊️', 'fenicotteri': '🦩', 'pappagalli': '🦜',
  'civette': '🦉', 'gabbiani': '🕊️', 'cigni': '🦢', 'gru': '🦩',
  'pellicani': '🦩', 'nibbi': '🦅', 'gheppi': '🦅', 'sparvieri': '🦅',
  'tornadi': '🌪️', 'uragani': '🌀', 'cicloni': '🌀', 'fulmini': '⚡',
  'temporali': '⛈️', 'aurore': '🌌', 'nuvole': '☁️', 'nebbie': '🌫️',
  'brezze': '🍃', 'monsoni': '🌧️', 'zefiri': '💨', 'tramontane': '💨',
  'maestrali': '💨', 'aquiloni': '🪁', 'paracadutisti': '🪂', 'alianti': '🪂',
  'piloti': '✈️', 'astronauti': '🧑\u200d🚀', 'comete-celesti': '☄️', 'angeli': '👼',
  'valchirie': '🦅', 'icaro': '🪽', 'mercurio': '🪽', 'pegaso': '🦄',
}

const TEAM_FALLBACK: Record<TeamId, string> = {
  blue:   '🌊',
  red:    '🔥',
  green:  '🌿',
  yellow: '💨',
}

function iconFor(name: string, team: TeamId): string {
  return NAME_EMOJI[name] ?? TEAM_FALLBACK[team]
}

export function getMiniTeamEmoji(name: string, team: TeamId): string {
  return iconFor(name, team)
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

interface MiniTeamIconProps {
  name: string
  team: TeamId
  size?: number
  disabled?: boolean
}

export function MiniTeamIcon({ name, team, size = 48, disabled = false }: MiniTeamIconProps) {
  const color = TEAM_COLORS[team] ?? '#00AEEF'
  const emoji = iconFor(name, team)
  const opacity = disabled ? 0.35 : 1

  return (
    <div
      aria-hidden
      style={{
        width: size,
        height: size,
        borderRadius: '50%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: `radial-gradient(circle at 30% 30%, ${color}26 0%, ${color}10 60%, transparent 100%)`,
        border: `1.5px solid ${color}55`,
        boxShadow: disabled
          ? 'none'
          : `0 0 10px ${color}35, inset 0 1px 0 ${color}20`,
        fontSize: size * 0.55,
        lineHeight: 1,
        opacity,
        flexShrink: 0,
      }}
    >
      <span style={{ filter: disabled ? 'grayscale(1)' : 'none' }}>{emoji}</span>
    </div>
  )
}
