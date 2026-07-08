// Resolve the public URL the QR code should encode. Players who scan the QR on
// the ledwall during the show should land directly on the player app at /play,
// bypassing the marketing landing at /.
const envMeta = (import.meta as unknown as Record<string, Record<string, string>>)['env'] ?? {}

export function qrUrl(): string {
  const base = envMeta['VITE_PUBLIC_URL']
    || (typeof window !== 'undefined' ? window.location.origin : 'http://localhost:5274')
  return `${base.replace(/\/$/, '')}/play`
}
