import type { AISummaryResult, AICategoriseResult } from '../types'

const ENDPOINT = '/api/ai'

function headers(): HeadersInit {
  const secret = import.meta.env.VITE_INTERNAL_API_SECRET
  return {
    'Content-Type': 'application/json',
    ...(secret ? { 'x-michi-secret': secret } : {}),
  }
}

export async function summariseUrl(url: string): Promise<AISummaryResult> {
  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify({ action: 'summarise', url }),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error((err as { error?: string }).error ?? `Request failed: ${res.status}`)
  }
  return res.json()
}

export async function categoriseText(text: string): Promise<AICategoriseResult> {
  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify({ action: 'categorise', text }),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error((err as { error?: string }).error ?? `Request failed: ${res.status}`)
  }
  return res.json()
}
