import { useEffect, useRef, useState } from 'react'
import BucketSelector from './BucketSelector'
import { useAddItem } from '../../hooks/useItems'
import { categoriseText } from '../../lib/anthropic'
import { NOTE_PLACEHOLDER, ADD_CTA, ERROR_SAVE_ITEM } from '../../lib/copy'
import type { Bucket } from '../../types'

interface Props { onSuccess: () => void }

export default function NoteTab({ onSuccess }: Props) {
  const [text, setText] = useState('')
  const [bucket, setBucket] = useState<Bucket | null>(null)
  const [suggested, setSuggested] = useState<Bucket | undefined>()
  const [saveError, setSaveError] = useState('')
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const addItem = useAddItem()

  // Categorise after user pauses typing (if enough content)
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current)
    if (text.length < 25) return
    debounceRef.current = setTimeout(async () => {
      try {
        const result = await categoriseText(text)
        setSuggested(result.suggestedBucket)
        // Only auto-select if user hasn't manually chosen
        setBucket(prev => prev ?? result.suggestedBucket)
      } catch {
        // Categorisation is best-effort — don't surface this error
      }
    }, 1500)
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current) }
  }, [text])

  async function handleSave() {
    if (!bucket || !text.trim()) return
    setSaveError('')
    try {
      await addItem.mutateAsync({
        type: 'note',
        bucket,
        aiSuggestedBucket: suggested,
        title: text.trim().slice(0, 80),
        fullContent: text.trim(),
      })
      onSuccess()
    } catch {
      setSaveError(ERROR_SAVE_ITEM)
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <textarea
        value={text}
        onChange={e => setText(e.target.value)}
        placeholder={NOTE_PLACEHOLDER}
        rows={6}
        style={{
          width: '100%', padding: '13px 14px', borderRadius: 10,
          border: '1px solid #F0E9D8', backgroundColor: '#F5F1E8',
          fontFamily: '"DM Sans", sans-serif', fontSize: 15, color: '#1C1C1A',
          outline: 'none', resize: 'none', lineHeight: 1.6, boxSizing: 'border-box',
        }}
      />

      <BucketSelector selected={bucket} suggested={suggested} onChange={setBucket} />

      {saveError && (
        <p style={{ fontFamily: '"DM Sans", sans-serif', fontSize: 13, color: '#5C2018', margin: 0 }}>
          {saveError}
        </p>
      )}

      <button
        onClick={handleSave}
        disabled={!bucket || !text.trim() || addItem.isPending}
        style={{
          width: '100%', padding: 15, borderRadius: 10, border: 'none',
          backgroundColor: '#2C4A3E', color: '#FAF6EE',
          fontFamily: '"DM Sans", sans-serif', fontSize: 15, fontWeight: 500,
          cursor: 'pointer',
          opacity: !bucket || !text.trim() || addItem.isPending ? 0.5 : 1,
        }}
      >
        {ADD_CTA}
      </button>
    </div>
  )
}
