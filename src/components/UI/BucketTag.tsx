import { BUCKET_LABELS } from '../../lib/copy'
import type { Bucket } from '../../types'

const BUCKET_STYLES: Record<Bucket, { bg: string; color: string }> = {
  save:  { bg: '#E3EDE9', color: '#1A3D30' },
  think: { bg: '#EDE8F5', color: '#3A2D60' },
  make:  { bg: '#F5ECD9', color: '#5C3A0A' },
  do:    { bg: '#F5E8E3', color: '#5C2018' },
}

interface Props {
  bucket: Bucket
  size?: 'sm' | 'md'
}

export default function BucketTag({ bucket, size = 'sm' }: Props) {
  const { bg, color } = BUCKET_STYLES[bucket]
  return (
    <span style={{
      display: 'inline-block',
      backgroundColor: bg,
      color,
      fontFamily: '"DM Sans", sans-serif',
      fontSize: size === 'sm' ? 11 : 13,
      fontWeight: 500,
      padding: size === 'sm' ? '2px 8px' : '4px 10px',
      borderRadius: 999,
      letterSpacing: '0.02em',
      textTransform: 'uppercase',
    }}>
      {BUCKET_LABELS[bucket]}
    </span>
  )
}
