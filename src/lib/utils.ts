export function relativeDate(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60_000)
  const hours = Math.floor(mins / 60)
  const days = Math.floor(hours / 24)
  const weeks = Math.floor(days / 7)
  const months = Math.floor(days / 30)

  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  if (hours < 24) return `${hours}h ago`
  if (days < 7) return `${days}d ago`
  if (weeks < 5) return `${weeks}w ago`
  if (months < 12) return `${months}mo ago`
  return `${Math.floor(months / 12)}y ago`
}

export function weeksAgo(dateStr: string): number {
  const days = Math.floor((Date.now() - new Date(dateStr).getTime()) / 86_400_000)
  return Math.max(1, Math.floor(days / 7))
}

// ─── Highlight rendering ──────────────────────────────────────────────────────

import type { Highlight } from '../types'

export type HighlightSegment = { text: string; highlight?: Highlight }

// Splits content string at highlight boundaries for inline rendering.
// First-occurrence match: if the same phrase appears twice, only the first is highlighted.
export function applyHighlights(content: string, highlights: Highlight[]): HighlightSegment[] {
  if (!highlights.length) return [{ text: content }]
  const segments: HighlightSegment[] = []
  let remaining = content
  for (const h of highlights) {
    const idx = remaining.indexOf(h.selectedText)
    if (idx === -1) continue
    if (idx > 0) segments.push({ text: remaining.slice(0, idx) })
    segments.push({ text: h.selectedText, highlight: h })
    remaining = remaining.slice(idx + h.selectedText.length)
  }
  if (remaining) segments.push({ text: remaining })
  return segments.length ? segments : [{ text: content }]
}

export function snoozeDate(option: 'tomorrow' | 'three-days' | 'next-week'): Date {
  const d = new Date()
  d.setHours(9, 0, 0, 0) // surface at 9am
  if (option === 'tomorrow') d.setDate(d.getDate() + 1)
  if (option === 'three-days') d.setDate(d.getDate() + 3)
  if (option === 'next-week') d.setDate(d.getDate() + 7)
  return d
}
