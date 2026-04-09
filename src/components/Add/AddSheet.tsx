import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import LinkTab from './LinkTab'
import NoteTab from './NoteTab'
import VoiceTab from './VoiceTab'
import { ADD_SHEET_TITLE, ADD_TAB_LINK, ADD_TAB_NOTE, ADD_TAB_VOICE } from '../../lib/copy'

type Tab = 'link' | 'note' | 'voice'

interface Props {
  isOpen: boolean
  onClose: () => void
}

export default function AddSheet({ isOpen, onClose }: Props) {
  const [visible, setVisible] = useState(false)
  const [tab, setTab] = useState<Tab>('link')

  // Defer the CSS translate so the enter animation fires after mount
  useEffect(() => {
    if (isOpen) requestAnimationFrame(() => setVisible(true))
    else setVisible(false)
  }, [isOpen])

  if (!isOpen && !visible) return null

  function handleSuccess() {
    setVisible(false)
    setTimeout(onClose, 250) // wait for exit animation
  }

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed', inset: 0, zIndex: 100,
        backgroundColor: `rgba(0,0,0,${visible ? 0.4 : 0})`,
        transition: 'background-color 0.25s',
        display: 'flex', alignItems: 'flex-end', justifyContent: 'center',
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: 430,
          maxHeight: '85vh',
          backgroundColor: '#FAF6EE',
          borderRadius: '20px 20px 0 0',
          overflowY: 'auto',
          transform: `translateY(${visible ? '0%' : '100%'})`,
          transition: 'transform 0.25s cubic-bezier(0.32, 0.72, 0, 1)',
        }}
      >
        {/* Handle */}
        <div style={{ display: 'flex', justifyContent: 'center', paddingTop: 12 }}>
          <div style={{ width: 40, height: 4, borderRadius: 2, backgroundColor: '#F0E9D8' }} />
        </div>

        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '16px 20px 0' }}>
          <h2 style={{ fontFamily: '"Playfair Display", serif', fontSize: 24, fontWeight: 500,
            color: '#1C1C1A', margin: 0 }}>
            {ADD_SHEET_TITLE}
          </h2>
          <button onClick={onClose} aria-label="Close" style={{
            background: 'none', border: 'none', cursor: 'pointer', padding: 4, display: 'flex',
          }}>
            <X size={22} color="#4A4A46" />
          </button>
        </div>

        {/* Tabs */}
        <div style={{ padding: '16px 20px 0' }}>
          <div style={{ display: 'flex', backgroundColor: '#F0E9D8', borderRadius: 10, padding: 3 }}>
            {([['link', ADD_TAB_LINK], ['note', ADD_TAB_NOTE], ['voice', ADD_TAB_VOICE]] as [Tab, string][]).map(([t, label]) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                style={{
                  flex: 1, padding: '8px 0', borderRadius: 8, border: 'none',
                  backgroundColor: tab === t ? '#FFFFFF' : 'transparent',
                  color: tab === t ? '#1C1C1A' : '#8A8A84',
                  fontFamily: '"DM Sans", sans-serif',
                  fontSize: 14, fontWeight: 500, cursor: 'pointer',
                  transition: 'background-color 0.15s, color 0.15s',
                }}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Tab content */}
        <div style={{ padding: '20px 20px 40px' }}>
          {tab === 'link' && <LinkTab onSuccess={handleSuccess} />}
          {tab === 'note' && <NoteTab onSuccess={handleSuccess} />}
          {tab === 'voice' && <VoiceTab onSuccess={handleSuccess} />}
        </div>
      </div>
    </div>
  )
}
