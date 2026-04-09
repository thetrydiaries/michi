import { FILTER_LABELS } from '../../lib/copy'
import type { FilterOption } from '../../types'

const FILTERS: FilterOption[] = ['all', 'save', 'think', 'make', 'do', 'quick-wins']

interface Props {
  active: FilterOption
  onChange: (f: FilterOption) => void
}

export default function FilterPills({ active, onChange }: Props) {
  return (
    <div style={{
      display: 'flex',
      gap: 8,
      overflowX: 'auto',
      padding: '10px 16px',
      scrollbarWidth: 'none',
      // Prevents scroll chaining to the page on iOS
      WebkitOverflowScrolling: 'touch',
    }}>
      {FILTERS.map(f => (
        <button
          key={f}
          onClick={() => onChange(f)}
          style={{
            flexShrink: 0,
            padding: '6px 14px',
            borderRadius: 999,
            border: active === f ? 'none' : '1px solid #F0E9D8',
            backgroundColor: active === f ? '#2C4A3E' : 'transparent',
            color: active === f ? '#FAF6EE' : '#4A4A46',
            fontFamily: '"DM Sans", sans-serif',
            fontSize: 14,
            fontWeight: 500,
            cursor: 'pointer',
            whiteSpace: 'nowrap',
          }}
        >
          {FILTER_LABELS[f]}
        </button>
      ))}
    </div>
  )
}
