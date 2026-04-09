import { Compass } from 'lucide-react'
import { EMPTY_HEADING, EMPTY_SUBTEXT } from '../../lib/copy'
import type { FilterOption } from '../../types'

interface Props {
  filter: FilterOption
}

export default function EmptyState({ filter }: Props) {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '64px 32px',
      gap: 12,
      textAlign: 'center',
    }}>
      <div style={{
        width: 64,
        height: 64,
        borderRadius: '50%',
        backgroundColor: '#F5ECD9',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 4,
      }}>
        <Compass size={28} color="#C4883A" strokeWidth={1.5} />
      </div>

      <h3 style={{
        fontFamily: '"Playfair Display", serif',
        fontSize: 20,
        fontWeight: 500,
        color: '#1C1C1A',
        margin: 0,
      }}>
        {EMPTY_HEADING}
      </h3>

      <p style={{
        fontFamily: '"DM Sans", sans-serif',
        fontSize: 15,
        color: '#8A8A84',
        margin: 0,
        lineHeight: 1.6,
      }}>
        {EMPTY_SUBTEXT[filter]}
      </p>
    </div>
  )
}
