import { X } from 'lucide-react'
import { RESURFACE_BANNER } from '../../lib/copy'
import { weeksAgo } from '../../lib/utils'
import type { FeedItem } from '../../types'

interface Props {
  items: FeedItem[]
  onTap: () => void
  onDismiss: () => void
}

export default function ResurfaceBanner({ items, onTap, onDismiss }: Props) {
  if (items.length === 0) return null

  // Use the oldest item to calculate how many weeks ago the oldest save is
  const oldest = items[items.length - 1]
  const weeks = weeksAgo(oldest.createdAt)

  return (
    <div style={{
      margin: '0 16px 10px',
      backgroundColor: '#F5ECD9',
      borderRadius: 10,
      padding: '12px 14px',
      display: 'flex',
      alignItems: 'center',
      gap: 10,
    }}>
      <button
        onClick={onTap}
        style={{
          flex: 1,
          background: 'none',
          border: 'none',
          padding: 0,
          cursor: 'pointer',
          textAlign: 'left',
          fontFamily: '"DM Sans", sans-serif',
          fontSize: 13,
          color: '#5C3A0A',
          lineHeight: 1.5,
        }}
      >
        {RESURFACE_BANNER(items.length, weeks)}
      </button>
      <button
        onClick={onDismiss}
        aria-label="Dismiss"
        style={{
          background: 'none',
          border: 'none',
          padding: 4,
          cursor: 'pointer',
          flexShrink: 0,
          display: 'flex',
          alignItems: 'center',
        }}
      >
        <X size={16} color="#C4883A" />
      </button>
    </div>
  )
}
