import { useState } from 'react'
import { Pencil } from 'lucide-react'
import { useUpdatePersonalNotes } from '../../hooks/useItem'
import {
  DETAIL_TRAIL_NOTES_HEADING, DETAIL_TRAIL_NOTES_PLACEHOLDER,
  DETAIL_TRAIL_NOTES_INPUT_PLACEHOLDER,
} from '../../lib/copy'

interface Props {
  itemId: string
  notes: string | undefined
}

export default function TrailNotes({ itemId, notes }: Props) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(notes ?? '')
  const update = useUpdatePersonalNotes()

  function handleBlur() {
    setEditing(false)
    if (draft !== (notes ?? '')) {
      update.mutate({ id: itemId, notes: draft })
    }
  }

  return (
    <section style={{ padding: '20px 16px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
        <Pencil size={16} color="#C4883A" />
        <h2 style={{ fontFamily: '"Playfair Display", serif', fontSize: 20, fontWeight: 500,
          color: '#1C1C1A', margin: 0 }}>
          {DETAIL_TRAIL_NOTES_HEADING}
        </h2>
      </div>

      {editing ? (
        <textarea
          autoFocus
          value={draft}
          onChange={e => setDraft(e.target.value)}
          onBlur={handleBlur}
          placeholder={DETAIL_TRAIL_NOTES_INPUT_PLACEHOLDER}
          rows={5}
          style={{
            width: '100%', padding: '12px 14px', borderRadius: 10,
            border: '1px solid #F0E9D8', backgroundColor: '#F5ECD9',
            fontFamily: '"DM Sans", sans-serif', fontSize: 15, color: '#1C1C1A',
            outline: 'none', resize: 'none', lineHeight: 1.7, boxSizing: 'border-box',
          }}
        />
      ) : (
        <button
          onClick={() => { setDraft(notes ?? ''); setEditing(true) }}
          style={{
            background: 'none', border: 'none', padding: 0, cursor: 'pointer',
            textAlign: 'left', width: '100%',
          }}
        >
          <p style={{
            fontFamily: '"DM Sans", sans-serif', fontSize: 15,
            color: notes ? '#4A4A46' : '#8A8A84',
            fontStyle: notes ? 'italic' : 'normal',
            lineHeight: 1.7, margin: 0,
          }}>
            {notes || DETAIL_TRAIL_NOTES_PLACEHOLDER}
          </p>
        </button>
      )}
    </section>
  )
}
