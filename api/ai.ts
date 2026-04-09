import type { VercelRequest, VercelResponse } from '@vercel/node'
import Anthropic from '@anthropic-ai/sdk'

const MODEL = 'claude-haiku-4-5-20251001'

// Module-level client — reused across warm invocations
const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

// ─── Security ─────────────────────────────────────────────────────────────────

function isSafeUrl(raw: string): boolean {
  let url: URL
  try { url = new URL(raw) } catch { return false }
  if (!['http:', 'https:'].includes(url.protocol)) return false
  const h = url.hostname
  // Block loopback, link-local, and private ranges to prevent SSRF
  return !/^(localhost|127\.|0\.|::1|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|169\.254\.)/.test(h)
}

function checkAuth(req: VercelRequest): boolean {
  const secret = process.env.INTERNAL_API_SECRET
  // If no secret configured (e.g. local dev without vercel dev), skip check
  if (!secret) return true
  return req.headers['x-michi-secret'] === secret
}

// ─── HTML extraction ──────────────────────────────────────────────────────────

function extractMeta(html: string, property: string): string {
  const patterns = [
    new RegExp(`<meta[^>]+property=["']${property}["'][^>]+content=["']([^"']{1,500})["']`, 'i'),
    new RegExp(`<meta[^>]+content=["']([^"']{1,500})["'][^>]+property=["']${property}["']`, 'i'),
  ]
  for (const re of patterns) {
    const m = html.match(re)
    if (m?.[1]) return m[1].trim()
  }
  return ''
}

function extractPageTitle(html: string): string {
  return html.match(/<title[^>]*>([^<]{1,200})<\/title>/i)?.[1]?.trim() ?? ''
}

function extractBodyText(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 4000)
}

async function fetchPageContent(url: string): Promise<string> {
  try {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 8000)
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; MichiBot/1.0; +https://michi.app)' },
    })
    clearTimeout(timeout)
    return await res.text()
  } catch {
    return ''
  }
}

function safeJsonParse(raw: string): Record<string, unknown> | null {
  try {
    const cleaned = raw.replace(/^```(?:json)?\n?/, '').replace(/\n?```$/, '').trim()
    return JSON.parse(cleaned)
  } catch {
    return null
  }
}

// ─── Handlers ─────────────────────────────────────────────────────────────────

async function handleSummarise(url: string, res: VercelResponse) {
  if (!isSafeUrl(url)) return res.status(400).json({ error: 'Invalid or disallowed URL' })

  const html = await fetchPageContent(url)
  const context = html
    ? [
        `og:title: ${extractMeta(html, 'og:title') || '(none)'}`,
        `og:description: ${extractMeta(html, 'og:description') || '(none)'}`,
        `og:site_name: ${extractMeta(html, 'og:site_name') || '(none)'}`,
        `og:image: ${extractMeta(html, 'og:image') || '(none)'}`,
        `page title: ${extractPageTitle(html) || '(none)'}`,
        `body text (truncated): ${extractBodyText(html) || '(none)'}`,
      ].join('\n')
    : '(page content unavailable — use URL only)'

  const prompt = `You are helping a user save content to their personal knowledge trail.
Return a JSON object with exactly these fields:
- title: clean, concise title
- summary: array of exactly 3 strings, each under 20 words, capturing key ideas
- suggestedBucket: "save" | "think" | "make" | "do"
  save=reference/inspiration, think=ideas to explore, make=build/create/tutorials, do=actionable tasks
- source: site or publication name
- imageUrl: og:image URL string or null
- readTimeMinutes: integer, estimate word count / 200, minimum 1

URL: ${url}
${context}

Respond with valid JSON only.`

  const msg = await client.messages.create({
    model: MODEL, max_tokens: 512,
    messages: [{ role: 'user', content: prompt }],
  })

  const raw = msg.content[0].type === 'text' ? msg.content[0].text : ''
  const parsed = safeJsonParse(raw)
  if (!parsed) return res.status(502).json({ error: 'AI returned unparseable response' })
  return res.status(200).json(parsed)
}

async function handleCategorise(text: string, res: VercelResponse) {
  const prompt = `Categorise this note for a personal knowledge trail.
Return JSON with one field: suggestedBucket — "save" | "think" | "make" | "do"
save=reference/memory, think=ideas/questions, make=build/creative, do=action/task

Text: ${text.slice(0, 1000)}

Respond with valid JSON only.`

  const msg = await client.messages.create({
    model: MODEL, max_tokens: 64,
    messages: [{ role: 'user', content: prompt }],
  })

  const raw = msg.content[0].type === 'text' ? msg.content[0].text : '{}'
  const parsed = safeJsonParse(raw)
  if (!parsed) return res.status(502).json({ error: 'AI returned unparseable response' })
  return res.status(200).json(parsed)
}

// ─── Entry point ──────────────────────────────────────────────────────────────

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })
  if (!checkAuth(req)) return res.status(401).json({ error: 'Unauthorised' })
  if (!process.env.ANTHROPIC_API_KEY) return res.status(500).json({ error: 'API key not configured' })

  const { action, url, text } = req.body ?? {}

  try {
    if (action === 'summarise' && url) return await handleSummarise(String(url), res)
    if (action === 'categorise' && text) return await handleCategorise(String(text), res)
    return res.status(400).json({ error: 'Invalid action or missing parameters' })
  } catch (err) {
    return res.status(500).json({ error: err instanceof Error ? err.message : 'Unknown error' })
  }
}
