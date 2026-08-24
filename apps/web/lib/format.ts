import type { Activity } from 'shared'

export function timeUntil(iso: string): string {
  const ms = new Date(iso).getTime() - Date.now()
  const mins = Math.round(ms / 60000)
  if (mins < 0) return 'started'
  if (mins < 60) return `in ${mins}m`
  return `in ${Math.floor(mins / 60)}h ${mins % 60}m`
}

export function clock(iso: string): string {
  return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

/** ponytail: glyph map stands in for per-interest icon art from the taxonomy (M1+). */
export function activityGlyph(a: Pick<Activity, 'title'>): string {
  const t = a.title.toLowerCase()
  if (/code|jam|dev|hack/.test(t)) return '💻'
  if (/futsal|soccer|football/.test(t)) return '⚽'
  if (/board|game|catan|maho/.test(t)) return '🎲'
  if (/coffee|ngopi|café|cafe/.test(t)) return '☕'
  if (/run|jog|lari/.test(t)) return '🏃'
  if (/climb|panjat/.test(t)) return '🧗'
  if (/food|makan|dinner|culinary/.test(t)) return '🍜'
  return '✨'
}
