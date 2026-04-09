import { Plus } from 'lucide-react'

interface Props {
  onClick: () => void
}

export default function FAB({ onClick }: Props) {
  return (
    <button
      onClick={onClick}
      aria-label="Add to your trail"
      style={{
        position: 'fixed',
        bottom: 24,
        right: 24,
        width: 56,
        height: 56,
        borderRadius: '50%',
        backgroundColor: '#2C4A3E',
        border: 'none',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: '0 4px 12px rgba(44, 74, 62, 0.3)',
        cursor: 'pointer',
        zIndex: 50,
        // Keeps the FAB inside the 430px container on larger screens
        transform: 'none',
      }}
    >
      <Plus size={24} color="#FAF6EE" strokeWidth={2} />
    </button>
  )
}
