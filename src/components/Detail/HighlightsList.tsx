import { useState } from 'react'
import { Trash2 } from 'lucide-react'
import { useUpdateHighlightNote, useDeleteHighlight } from '../../hooks/useHighlights'
import { DETAIL_HIGHLIGHTS_HEADING } from '../../lib/copy'
import type { Highlight } from '../../types'

const HIGHLIGHT_BG: Record<Highlight['colour'], string> = {
  ochre:  '#FFE5B4',
  green:  '#D4F1D4',
  purple: '#E8D4F1',
}

interface Props {
  itemId: string
  highlights: Highlight[]
}

export default function HighlightsList({ itemId, highlights }: Props) {
  if (!highlights.length) return null

  return (
    <section style={{ padding: '4px 16px 20px' }}>
      <h2 style={{ fontFamily: '"Playfair Display", serif', fontSize: 20, fontWeight: 500,
        color: '#1C1C1A', margin: '0 0 12px' }}>
        {DETAIL_HIGHLIGHTS_HEADING}
      </h2>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {highlights.map(h => (
          <HighlightCard key={h.id} highlight={h} itemId={itemId} />
        ))}
      </div>
    </section>
  )
}

function HighlightCard({ highlight: h, itemId }: { highlight: Highlight; itemId: string }) {
  const [editingNote, setEditingNote] = useState(false)
  const [noteDraft, setNoteDraft] = useState(h.note ?? '')
  const updateNote = useUpdateHighlightNote()
  const deleteHighlight = useDeleteHighlight()

  function handleNoteBlur() {
    setEditingNote(false)
    if (noteDraft !== (h.note ?? '')) {
      updateNote.mutate({ id: h.id, itemId, note: noteDraft })
    }
  }

  return (
    <div style={{
      backgroundColor: '#FFFFFF',
      border: '0.5px solid #F0E9D8',
      borderRadius: 10,
      overflow: 'hidden',
    }}>
      <div style={{ backgroundColor: HIGHLIGHT_BG[h.colour], padding: '10px 14px' }}>
        <p style={{ fontFamily: '"DM Sans", sans-serif', fontSize: 14,
          color: '#1C1C1A', margin: 0, lineHeight: 1.6 }}>
          "{h.selectedText}"
        </p>
      </div>

      <div style={{ padding: '10px 14px' }}>
        {editingNote ? (
          <textarea
            autoFocus
            value={noteDraft}
            onChange={e => setNoteDraft(e.target.value)}
            onBlur={handleNoteBlur}
            placeholder="Add a note..."
            rows={2}
            style={{
              width: '100%', border: 'none', background: 'none', resize: 'none',
              fontFamily: '"DM Sans", sans-serif', fontSize: 13, color: '#4A4A46',
              fontStyle: 'italic', outline: 'none', lineHeight: 1.6, boxSizing: 'border-box',
            }}
          />
        ) : (
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 }}>
            <button onClick={() => { setNoteDraft(h.note ?? ''); setEditingNote(true) }}
              style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', textAlign: 'left', flex: 1 }}>
              <p style={{ fontFamily: '"DM Sans", sans-serif', fontSize: 13,
                color: h.note ? '#4A4A46' : '#8A8A84', fontStyle: 'italic', margin: 0, lineHeight: 1.6 }}>
                {h.note || 'Tap to add a note…'}
              </p>
            </button>
            <button
              onClick={() => deleteHighlight.mutate({ id: h.id, itemId })}
              aria-label="Delete highlight"
              style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 2, flexShrink: 0 }}
            >
              <Trash2 size={14} color="#8A8A84" />
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
