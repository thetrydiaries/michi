import { useState } from 'react'
import { Sparkles } from 'lucide-react'
import BucketSelector from './BucketSelector'
import { useAddItem } from '../../hooks/useItems'
import { summariseUrl } from '../../lib/anthropic'
import {
  LINK_INPUT_PLACEHOLDER, LINK_AI_SUMMARY_LABEL, LINK_AI_LOADING,
  LINK_AI_ERROR, ADD_CTA, ERROR_SAVE_ITEM,
} from '../../lib/copy'
import type { Bucket, AISummaryResult } from '../../types'

interface Props { onSuccess: () => void }

type Stage = 'idle' | 'loading' | 'done' | 'error'

export default function LinkTab({ onSuccess }: Props) {
  const [url, setUrl] = useState('')
  const [stage, setStage] = useState<Stage>('idle')
  const [summary, setSummary] = useState<AISummaryResult | null>(null)
  const [bucket, setBucket] = useState<Bucket | null>(null)
  const [saveError, setSaveError] = useState('')
  const addItem = useAddItem()

  async function fetchSummary(value: string) {
    const trimmed = value.trim()
    if (!trimmed) return
    try { new URL(trimmed) } catch { return } // only run on valid URLs

    setStage('loading')
    setSummary(null)
    setSaveError('')
    try {
      const result = await summariseUrl(trimmed)
      setSummary(result)
      setBucket(result.suggestedBucket)
      setStage('done')
    } catch {
      setStage('error')
    }
  }

  function handlePaste(e: React.ClipboardEvent<HTMLInputElement>) {
    const pasted = e.clipboardData.getData('text')
    fetchSummary(pasted)
  }

  async function handleSave() {
    if (!bucket) return
    setSaveError('')
    try {
      await addItem.mutateAsync({
        type: 'link',
        bucket,
        aiSuggestedBucket: summary?.suggestedBucket,
        title: summary?.title ?? url,
        summary: summary?.summary.join('\n') ?? undefined,
        url: url.trim(),
        source: summary?.source ?? undefined,
        imageUrl: summary?.imageUrl ?? undefined,
        readTimeMinutes: summary?.readTimeMinutes ?? undefined,
      })
      onSuccess()
    } catch {
      setSaveError(ERROR_SAVE_ITEM)
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <input
        type="url"
        value={url}
        onChange={e => setUrl(e.target.value)}
        onPaste={handlePaste}
        placeholder={LINK_INPUT_PLACEHOLDER}
        inputMode="url"
        autoCapitalize="none"
        style={inputStyle}
      />

      {stage === 'loading' && (
        <div style={summaryCard}>
          <SummaryLabel />
          {[1, 2, 3].map(i => (
            <div key={i} style={{
              height: 12, borderRadius: 6, backgroundColor: '#C8DDD8',
              width: i === 3 ? '60%' : '100%', marginBottom: 8,
              animation: 'pulse 1.4s ease-in-out infinite',
            }} />
          ))}
        </div>
      )}

      {stage === 'error' && (
        <p style={{ fontFamily: '"DM Sans", sans-serif', fontSize: 13, color: '#8A8A84' }}>
          {LINK_AI_ERROR}
        </p>
      )}

      {stage === 'done' && summary && (
        <div style={summaryCard}>
          <SummaryLabel />
          <ul style={{ margin: 0, padding: '0 0 0 16px' }}>
            {summary.summary.map((point, i) => (
              <li key={i} style={{ fontFamily: '"DM Sans", sans-serif', fontSize: 14,
                color: '#1A3D30', marginBottom: 4, lineHeight: 1.5 }}>
                {point}
              </li>
            ))}
          </ul>
        </div>
      )}

      {(stage === 'done' || stage === 'error') && (
        <BucketSelector selected={bucket} suggested={summary?.suggestedBucket} onChange={setBucket} />
      )}

      {saveError && (
        <p style={{ fontFamily: '"DM Sans", sans-serif', fontSize: 13, color: '#5C2018', margin: 0 }}>
          {saveError}
        </p>
      )}

      <button
        onClick={handleSave}
        disabled={!bucket || !url.trim() || addItem.isPending}
        style={{
          ...ctaStyle,
          opacity: !bucket || !url.trim() || addItem.isPending ? 0.5 : 1,
        }}
      >
        {addItem.isPending ? LINK_AI_LOADING : ADD_CTA}
      </button>
    </div>
  )
}

function SummaryLabel() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10 }}>
      <Sparkles size={14} color="#2C4A3E" />
      <span style={{ fontFamily: '"DM Sans", sans-serif', fontSize: 13,
        fontWeight: 500, color: '#2C4A3E' }}>{LINK_AI_SUMMARY_LABEL}</span>
    </div>
  )
}

const inputStyle: React.CSSProperties = {
  width: '100%', padding: '13px 14px', borderRadius: 10,
  border: '1px solid #F0E9D8', backgroundColor: '#F5F1E8',
  fontFamily: '"DM Sans", sans-serif', fontSize: 15, color: '#1C1C1A',
  outline: 'none', boxSizing: 'border-box',
}
const summaryCard: React.CSSProperties = {
  backgroundColor: '#E3EDE9', borderRadius: 10, padding: '14px 16px',
}
const ctaStyle: React.CSSProperties = {
  width: '100%', padding: 15, borderRadius: 10, border: 'none',
  backgroundColor: '#2C4A3E', color: '#FAF6EE',
  fontFamily: '"DM Sans", sans-serif', fontSize: 15, fontWeight: 500, cursor: 'pointer',
}
