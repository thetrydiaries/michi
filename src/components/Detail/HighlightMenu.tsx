import type { HighlightColour } from '../../types'

const COLOURS: { colour: HighlightColour; bg: string; label: string }[] = [
  { colour: 'ochre',  bg: '#FFE5B4', label: 'Ochre' },
  { colour: 'green',  bg: '#D4F1D4', label: 'Green' },
  { colour: 'purple', bg: '#E8D4F1', label: 'Purple' },
]

interface Props {
  onPick: (colour: HighlightColour) => void
  onCancel: () => void
}

export default function HighlightMenu({ onPick, onCancel }: Props) {
  return (
    // Fixed just above the actions bar (which is 64px tall + safe area)
    <div style={{
      position: 'fixed',
      bottom: 72,
      left: '50%',
      transform: 'translateX(-50%)',
      zIndex: 90,
      backgroundColor: '#1C1C1A',
      borderRadius: 999,
      padding: '8px 14px',
      display: 'flex',
      alignItems: 'center',
      gap: 12,
      boxShadow: '0 4px 16px rgba(0,0,0,0.25)',
    }}>
      {COLOURS.map(({ colour, bg, label }) => (
        <button
          key={colour}
          onClick={() => onPick(colour)}
          aria-label={`Highlight ${label}`}
          style={{
            width: 28,
            height: 28,
            borderRadius: '50%',
            backgroundColor: bg,
            border: '2px solid rgba(255,255,255,0.2)',
            cursor: 'pointer',
          }}
        />
      ))}
      <div style={{ width: 1, height: 20, backgroundColor: 'rgba(255,255,255,0.15)' }} />
      <button
        onClick={onCancel}
        style={{
          background: 'none',
          border: 'none',
          color: '#8A8A84',
          fontFamily: '"DM Sans", sans-serif',
          fontSize: 13,
          cursor: 'pointer',
          padding: '0 2px',
        }}
      >
        Cancel
      </button>
    </div>
  )
}
