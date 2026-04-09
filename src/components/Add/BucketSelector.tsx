import { BUCKET_LABELS, BUCKET_SELECTOR_AI_LABEL, BUCKET_SELECTOR_MANUAL_LABEL, BUCKET_AI_BADGE } from '../../lib/copy'
import type { Bucket } from '../../types'

const BUCKETS: Bucket[] = ['save', 'think', 'make', 'do']

const SELECTED_STYLE: Record<Bucket, { bg: string; color: string }> = {
  save:  { bg: '#E3EDE9', color: '#1A3D30' },
  think: { bg: '#EDE8F5', color: '#3A2D60' },
  make:  { bg: '#F5ECD9', color: '#5C3A0A' },
  do:    { bg: '#F5E8E3', color: '#5C2018' },
}

interface Props {
  selected: Bucket | null
  suggested?: Bucket
  onChange: (b: Bucket) => void
}

export default function BucketSelector({ selected, suggested, onChange }: Props) {
  return (
    <div>
      <p style={{ fontFamily: '"DM Sans", sans-serif', fontSize: 13, color: '#8A8A84', margin: '0 0 10px' }}>
        {suggested ? BUCKET_SELECTOR_AI_LABEL : BUCKET_SELECTOR_MANUAL_LABEL}
      </p>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {BUCKETS.map(b => {
          const isSelected = selected === b
          const isSuggested = suggested === b
          const { bg, color } = SELECTED_STYLE[b]
          return (
            <button
              key={b}
              onClick={() => onChange(b)}
              style={{
                position: 'relative',
                padding: '8px 16px',
                borderRadius: 999,
                border: `1px solid ${isSelected ? 'transparent' : '#F0E9D8'}`,
                backgroundColor: isSelected ? bg : 'transparent',
                color: isSelected ? color : '#4A4A46',
                fontFamily: '"DM Sans", sans-serif',
                fontSize: 14,
                fontWeight: 500,
                cursor: 'pointer',
              }}
            >
              {BUCKET_LABELS[b]}
              {isSuggested && (
                <span style={{
                  position: 'absolute',
                  top: -8, right: -4,
                  backgroundColor: '#2C4A3E',
                  color: '#FAF6EE',
                  fontSize: 9,
                  fontWeight: 500,
                  fontFamily: '"DM Sans", sans-serif',
                  padding: '2px 5px',
                  borderRadius: 999,
                  whiteSpace: 'nowrap',
                }}>
                  {BUCKET_AI_BADGE}
                </span>
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}
