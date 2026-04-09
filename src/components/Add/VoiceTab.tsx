import { useEffect, useRef, useState } from 'react'
import { Mic, Square } from 'lucide-react'
import BucketSelector from './BucketSelector'
import { useAddItem } from '../../hooks/useItems'
import { categoriseText } from '../../lib/anthropic'
import {
  VOICE_RECORDING, VOICE_INSTRUCTION, VOICE_UNSUPPORTED, VOICE_TRANSCRIPT_PLACEHOLDER,
  ADD_CTA, ERROR_SAVE_ITEM, CARD_VOICE_FALLBACK_TITLE,
} from '../../lib/copy'
import type { Bucket } from '../../types'

interface Props { onSuccess: () => void }

type Stage = 'idle' | 'recording' | 'done'

// Types declared in src/types/speech.d.ts
const SR: SpeechRecognitionConstructor | null =
  typeof window !== 'undefined'
    ? (window.SpeechRecognition ?? window.webkitSpeechRecognition ?? null)
    : null

export default function VoiceTab({ onSuccess }: Props) {
  const [stage, setStage] = useState<Stage>('idle')
  const [transcript, setTranscript] = useState('')
  const [bucket, setBucket] = useState<Bucket | null>(null)
  const [suggested, setSuggested] = useState<Bucket | undefined>()
  const [saveError, setSaveError] = useState('')
  const [pulse, setPulse] = useState(false)
  const recognitionRef = useRef<SpeechRecognition | null>(null)
  const addItem = useAddItem()

  useEffect(() => {
    return () => recognitionRef.current?.abort()
  }, [])

  function startRecording() {
    if (!SR) return
    const recognition = new SR()
    recognitionRef.current = recognition
    recognition.continuous = true
    recognition.interimResults = true
    recognition.lang = navigator.language || 'en-US'

    let final = ''
    recognition.onresult = (e) => {
      let interim = ''
      for (let i = e.resultIndex; i < e.results.length; i++) {
        if (e.results[i].isFinal) final += e.results[i][0].transcript
        else interim += e.results[i][0].transcript
      }
      setTranscript(final + interim)
    }

    recognition.onend = () => {
      setStage('done')
      setPulse(false)
      if (final.length > 0) {
        categoriseText(final).then(r => {
          setSuggested(r.suggestedBucket)
          setBucket(r.suggestedBucket)
        }).catch(() => {/* best-effort */})
      }
    }

    recognition.start()
    setStage('recording')
    setPulse(true)
  }

  function stopRecording() {
    recognitionRef.current?.stop()
  }

  async function handleSave() {
    if (!bucket) return
    setSaveError('')
    try {
      await addItem.mutateAsync({
        type: 'voice',
        bucket,
        aiSuggestedBucket: suggested,
        title: transcript.trim().slice(0, 80) || CARD_VOICE_FALLBACK_TITLE,
        transcription: transcript.trim() || undefined,
      })
      onSuccess()
    } catch {
      setSaveError(ERROR_SAVE_ITEM)
    }
  }

  if (!SR) {
    return (
      <div style={{ textAlign: 'center', padding: '32px 0' }}>
        <Mic size={32} color="#F0E9D8" style={{ marginBottom: 12 }} />
        <p style={{ fontFamily: '"DM Sans", sans-serif', fontSize: 14,
          color: '#8A8A84', lineHeight: 1.6 }}>{VOICE_UNSUPPORTED}</p>
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20, alignItems: 'center' }}>
      <div style={{ position: 'relative', marginTop: 8 }}>
        {pulse && (
          <>
            <span style={{ ...ring, animationDelay: '0s' }} />
            <span style={{ ...ring, animationDelay: '0.4s' }} />
          </>
        )}
        <button
          onClick={stage === 'recording' ? stopRecording : startRecording}
          aria-label={stage === 'recording' ? 'Stop recording' : 'Start recording'}
          style={{
            position: 'relative', zIndex: 1,
            width: 72, height: 72, borderRadius: '50%', border: 'none',
            backgroundColor: stage === 'recording' ? '#5C2018' : '#2C4A3E',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: 'pointer', transition: 'background-color 0.2s',
          }}
        >
          {stage === 'recording'
            ? <Square size={24} color="#FAF6EE" />
            : <Mic size={24} color="#FAF6EE" />}
        </button>
      </div>

      <p style={{ fontFamily: '"DM Sans", sans-serif', fontSize: 14,
        color: '#8A8A84', textAlign: 'center', margin: 0 }}>
        {stage === 'recording' ? VOICE_RECORDING : VOICE_INSTRUCTION}
      </p>

      {stage === 'done' && (
        <textarea
          value={transcript}
          onChange={e => setTranscript(e.target.value)}
          placeholder={VOICE_TRANSCRIPT_PLACEHOLDER}
          rows={4}
          style={{
            width: '100%', padding: '13px 14px', borderRadius: 10,
            border: '1px solid #F0E9D8', backgroundColor: '#F5F1E8',
            fontFamily: '"DM Sans", sans-serif', fontSize: 14, color: '#1C1C1A',
            outline: 'none', resize: 'none', lineHeight: 1.6, boxSizing: 'border-box',
          }}
        />
      )}

      {stage === 'done' && (
        <div style={{ width: '100%' }}>
          <BucketSelector selected={bucket} suggested={suggested} onChange={setBucket} />
        </div>
      )}

      {saveError && (
        <p style={{ fontFamily: '"DM Sans", sans-serif', fontSize: 13, color: '#5C2018', margin: 0 }}>
          {saveError}
        </p>
      )}

      {stage === 'done' && (
        <button
          onClick={handleSave}
          disabled={!bucket || addItem.isPending}
          style={{
            width: '100%', padding: 15, borderRadius: 10, border: 'none',
            backgroundColor: '#2C4A3E', color: '#FAF6EE',
            fontFamily: '"DM Sans", sans-serif', fontSize: 15, fontWeight: 500,
            cursor: 'pointer', opacity: !bucket || addItem.isPending ? 0.5 : 1,
          }}
        >
          {ADD_CTA}
        </button>
      )}
    </div>
  )
}

const ring: React.CSSProperties = {
  position: 'absolute',
  inset: 0,
  borderRadius: '50%',
  backgroundColor: '#2C4A3E',
  opacity: 0.4,
  animation: 'michi-pulse 1.6s ease-out infinite',
}
