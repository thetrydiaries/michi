import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import BucketSelector from '../Add/BucketSelector'
import { useArchiveItem, useUnarchiveItem, useSnoozeItem, useUpdateBucket } from '../../hooks/useItems'
import { snoozeDate } from '../../lib/utils'
import {
  DETAIL_ACTIONS_MOVE, DETAIL_ACTIONS_SHARE, DETAIL_ACTIONS_SNOOZE, DETAIL_ACTIONS_ARCHIVE,
  SNOOZE_TOMORROW, SNOOZE_THREE_DAYS, SNOOZE_NEXT_WEEK, SNOOZE_HEADING, ARCHIVE_TOAST, ARCHIVE_UNDO,
} from '../../lib/copy'
import type { FeedItem } from '../../types'

type Mode = 'idle' | 'moving' | 'snoozing'

interface Props { item: FeedItem }

export default function ActionsBar({ item }: Props) {
  const navigate = useNavigate()
  const [mode, setMode] = useState<Mode>('idle')
  const [toast, setToast] = useState(false)
  const navTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const archive = useArchiveItem()
  const unarchive = useUnarchiveItem()
  const snooze = useSnoozeItem()
  const moveBucket = useUpdateBucket()

  function handleShare() {
    const url = item.url ?? window.location.href
    if (navigator.share) {
      navigator.share({ title: item.title, url }).catch(() => {})
    } else {
      navigator.clipboard.writeText(url)
    }
  }

  function handleSnooze(opt: 'tomorrow' | 'three-days' | 'next-week') {
    snooze.mutate({ id: item.id, until: snoozeDate(opt) })
    setMode('idle')
    navigate('/')
  }

  function handleArchive() {
    archive.mutate(item.id)
    setToast(true)
    // Give the user 5 seconds to undo before leaving the detail view
    navTimer.current = setTimeout(() => navigate('/'), 5000)
  }

  function handleUndo() {
    if (navTimer.current) clearTimeout(navTimer.current)
    unarchive.mutate(item.id)
    setToast(false)
  }

  return (
    <>
      {mode === 'moving' && (
        <div style={pickerWrap}>
          <p style={pickerLabel}>{DETAIL_ACTIONS_MOVE}</p>
          <BucketSelector
            selected={item.bucket}
            onChange={b => { moveBucket.mutate({ id: item.id, bucket: b }); setMode('idle') }}
          />
        </div>
      )}

      {mode === 'snoozing' && (
        <div style={pickerWrap}>
          <p style={pickerLabel}>{SNOOZE_HEADING}</p>
          {(['tomorrow', 'three-days', 'next-week'] as const).map(opt => (
            <button key={opt} onClick={() => handleSnooze(opt)} style={snoozeBtn}>
              {opt === 'tomorrow' ? SNOOZE_TOMORROW : opt === 'three-days' ? SNOOZE_THREE_DAYS : SNOOZE_NEXT_WEEK}
            </button>
          ))}
        </div>
      )}

      {toast && (
        <div style={toastStyle}>
          <span style={{ fontFamily: '"DM Sans", sans-serif', fontSize: 14, color: '#FAF6EE' }}>
            {ARCHIVE_TOAST}
          </span>
          <button onClick={handleUndo} style={{
            background: 'none', border: 'none', cursor: 'pointer',
            fontFamily: '"DM Sans", sans-serif', fontSize: 14, fontWeight: 500,
            color: '#C4883A', padding: 0,
          }}>
            {ARCHIVE_UNDO}
          </button>
        </div>
      )}

      <div style={barStyle}>
        {([
          [DETAIL_ACTIONS_MOVE,    () => setMode(m => m === 'moving'   ? 'idle' : 'moving')],
          [DETAIL_ACTIONS_SHARE,   handleShare],
          [DETAIL_ACTIONS_SNOOZE,  () => setMode(m => m === 'snoozing' ? 'idle' : 'snoozing')],
          [DETAIL_ACTIONS_ARCHIVE, handleArchive],
        ] as [string, () => void][]).map(([label, handler]) => (
          <button key={label} onClick={handler} style={actionBtn}>{label}</button>
        ))}
      </div>
    </>
  )
}

const barStyle: React.CSSProperties = {
  position: 'fixed', bottom: 0, left: '50%', transform: 'translateX(-50%)',
  width: '100%', maxWidth: 430, backgroundColor: '#FAF6EE',
  borderTop: '1px solid #F0E9D8', display: 'flex', zIndex: 80,
  paddingBottom: 'env(safe-area-inset-bottom)',
}
const actionBtn: React.CSSProperties = {
  flex: 1, padding: '16px 0', background: 'none', border: 'none', cursor: 'pointer',
  fontFamily: '"DM Sans", sans-serif', fontSize: 14, fontWeight: 500, color: '#1C1C1A',
}
const pickerWrap: React.CSSProperties = {
  position: 'fixed', bottom: 64, left: '50%', transform: 'translateX(-50%)',
  width: '100%', maxWidth: 430, backgroundColor: '#FAF6EE',
  borderTop: '1px solid #F0E9D8', padding: '16px 16px 8px', zIndex: 80,
}
const pickerLabel: React.CSSProperties = {
  fontFamily: '"DM Sans", sans-serif', fontSize: 13, color: '#8A8A84', margin: '0 0 12px',
}
const snoozeBtn: React.CSSProperties = {
  display: 'block', width: '100%', textAlign: 'left', background: 'none', border: 'none',
  fontFamily: '"DM Sans", sans-serif', fontSize: 15, color: '#1C1C1A',
  padding: '10px 0', cursor: 'pointer', borderBottom: '0.5px solid #F0E9D8',
}
const toastStyle: React.CSSProperties = {
  position: 'fixed', bottom: 80, left: '50%', transform: 'translateX(-50%)',
  backgroundColor: '#1C1C1A', borderRadius: 10, padding: '12px 16px',
  display: 'flex', alignItems: 'center', gap: 16, zIndex: 90, whiteSpace: 'nowrap',
  boxShadow: '0 4px 16px rgba(0,0,0,0.2)',
}
