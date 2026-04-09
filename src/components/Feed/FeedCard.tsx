import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Mic, StickyNote } from 'lucide-react'
import BucketTag from '../UI/BucketTag'
import {
  CARD_READ_TIME, CARD_VOICE_FALLBACK_TITLE,
  SNOOZE_INDICATOR, SNOOZE_TOMORROW, SNOOZE_THREE_DAYS, SNOOZE_NEXT_WEEK,
  DETAIL_ACTIONS_SNOOZE, DETAIL_ACTIONS_ARCHIVE,
} from '../../lib/copy'
import { relativeDate, snoozeDate } from '../../lib/utils'
import type { FeedItem } from '../../types'

interface Props {
  item: FeedItem
  onArchive: (id: string) => void
  onSnooze: (id: string, until: Date) => void
}

type SwipeStage = 'idle' | 'revealed' | 'snooze-picking'

const REVEAL_W = 140

export default function FeedCard({ item, onArchive, onSnooze }: Props) {
  const navigate = useNavigate()
  const [stage, setStage] = useState<SwipeStage>('idle')
  const [offset, setOffset] = useState(0)
  const startX = useRef(0)
  const startY = useRef(0)
  const direction = useRef<'h' | 'v' | null>(null)

  function onTouchStart(e: React.TouchEvent) {
    startX.current = e.touches[0].clientX
    startY.current = e.touches[0].clientY
    direction.current = null
  }

  function onTouchMove(e: React.TouchEvent) {
    const dx = e.touches[0].clientX - startX.current
    const dy = e.touches[0].clientY - startY.current
    if (!direction.current) {
      direction.current = Math.abs(dx) > Math.abs(dy) ? 'h' : 'v'
    }
    if (direction.current === 'v') return
    e.preventDefault()
    const base = stage === 'revealed' ? -REVEAL_W : 0
    setOffset(Math.min(0, Math.max(-REVEAL_W, base + dx)))
  }

  function onTouchEnd() {
    if (offset < -60) {
      setOffset(-REVEAL_W)
      setStage('revealed')
    } else {
      setOffset(0)
      setStage('idle')
    }
  }

  function onCardClick() {
    if (stage !== 'idle') {
      setOffset(0); setStage('idle'); return
    }
    navigate(`/item/${item.id}`)
  }

  function pickSnooze(opt: 'tomorrow' | 'three-days' | 'next-week') {
    onSnooze(item.id, snoozeDate(opt))
    setOffset(0); setStage('idle')
  }

  const snoozeReturned = item.snoozedUntil && new Date(item.snoozedUntil) <= new Date()
  const isAnimated = offset === 0 || offset === -REVEAL_W

  return (
    <div style={{ position: 'relative', overflow: 'hidden', borderRadius: 10, marginBottom: 10 }}>

      {/* Action layer revealed on swipe */}
      <div style={{ position: 'absolute', right: 0, top: 0, bottom: 0, width: REVEAL_W, display: 'flex' }}>
        {stage === 'snooze-picking' ? (
          <div style={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
            {(['tomorrow', 'three-days', 'next-week'] as const).map((opt, i) => (
              <button key={opt} onClick={() => pickSnooze(opt)} style={{
                ...actionBtn, flex: 1,
                backgroundColor: i === 0 ? '#b87e35' : i === 1 ? '#C4883A' : '#d09040',
                fontSize: 12,
              }}>
                {opt === 'tomorrow' ? SNOOZE_TOMORROW : opt === 'three-days' ? SNOOZE_THREE_DAYS : SNOOZE_NEXT_WEEK}
              </button>
            ))}
          </div>
        ) : (
          <>
            <button onClick={() => setStage('snooze-picking')}
              style={{ ...actionBtn, flex: 1, backgroundColor: '#C4883A' }}>
              {DETAIL_ACTIONS_SNOOZE}
            </button>
            <button onClick={() => onArchive(item.id)}
              style={{ ...actionBtn, flex: 1, backgroundColor: '#2C4A3E' }}>
              {DETAIL_ACTIONS_ARCHIVE}
            </button>
          </>
        )}
      </div>

      {/* Card */}
      <div
        onClick={onCardClick}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
        style={{
          position: 'relative',
          backgroundColor: '#FFFFFF',
          border: '0.5px solid #F0E9D8',
          borderRadius: 10,
          overflow: 'hidden',
          cursor: 'pointer',
          userSelect: 'none',
          transform: `translateX(${offset}px)`,
          transition: isAnimated ? 'transform 0.2s ease' : 'none',
        }}
      >
        {snoozeReturned && (
          <div style={{ backgroundColor: '#F5ECD9', padding: '4px 14px',
            fontFamily: '"DM Sans", sans-serif', fontSize: 12, color: '#C4883A', fontWeight: 500 }}>
            {SNOOZE_INDICATOR}
          </div>
        )}

        {item.type === 'link' && item.imageUrl && (
          <img src={item.imageUrl} alt="" style={{ width: '100%', height: 192, objectFit: 'cover', display: 'block' }} />
        )}

        <div style={{ padding: '12px 14px 14px' }}>
          <BucketTag bucket={item.bucket} />

          <h3 style={{ fontFamily: '"Playfair Display", serif', fontSize: 17, fontWeight: 500,
            color: '#1C1C1A', margin: '8px 0 6px', lineHeight: 1.4 }}>
            {item.title}
          </h3>

          {item.type === 'link' && item.summary && (
            <p style={{ ...clampStyle, WebkitLineClamp: 2 }}>{item.summary}</p>
          )}

          {item.type === 'note' && (
            <p style={{ ...clampStyle, fontStyle: 'italic', WebkitLineClamp: 3 }}>
              {item.fullContent ?? item.title}
            </p>
          )}

          {item.type === 'voice' && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
              <Mic size={14} color="#C4883A" />
              <p style={{ ...clampStyle, margin: 0, WebkitLineClamp: 2 }}>
                {item.transcription ?? CARD_VOICE_FALLBACK_TITLE}
              </p>
            </div>
          )}

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 6 }}>
            <span style={{ fontFamily: '"DM Sans", sans-serif', fontSize: 13, color: '#8A8A84' }}>
              {[
                item.source,
                item.type === 'link' && item.readTimeMinutes ? CARD_READ_TIME(item.readTimeMinutes) : null,
                relativeDate(item.createdAt),
              ].filter(Boolean).join(' · ')}
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              {item.personalNotes && <StickyNote size={13} color="#C4883A" />}
              {item.type === 'link' && item.openedAt && (
                <span style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: '#C4883A', display: 'inline-block' }} />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

const actionBtn: React.CSSProperties = {
  border: 'none',
  color: '#FAF6EE',
  fontFamily: '"DM Sans", sans-serif',
  fontSize: 13,
  fontWeight: 500,
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
}

const clampStyle: React.CSSProperties = {
  fontFamily: '"DM Sans", sans-serif',
  fontSize: 14,
  color: '#4A4A46',
  margin: '0 0 4px',
  lineHeight: 1.5,
  display: '-webkit-box',
  WebkitBoxOrient: 'vertical',
  overflow: 'hidden',
}
