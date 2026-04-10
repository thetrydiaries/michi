import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, X } from 'lucide-react'
import { useItem, useMarkOpened } from '../../hooks/useItem'
import { useHighlights, useAddHighlight } from '../../hooks/useHighlights'
import BucketTag from '../UI/BucketTag'
import HighlightMenu from './HighlightMenu'
import HighlightsList from './HighlightsList'
import TrailNotes from './TrailNotes'
import RelatedItems from './RelatedItems'
import ActionsBar from './ActionsBar'
import { relativeDate, applyHighlights } from '../../lib/utils'
import { DETAIL_HIGHLIGHT_TIP } from '../../lib/copy'
import type { HighlightColour } from '../../types'

const TIP_KEY = 'michi_highlight_tip_dismissed'

export default function DetailView() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { data: item, isLoading, isError } = useItem(id ?? '')
  const { data: highlights = [] } = useHighlights(id ?? '')
  const markOpened = useMarkOpened()
  const addHighlight = useAddHighlight()

  const [selectedText, setSelectedText] = useState('')
  const [tipDismissed, setTipDismissed] = useState(() => !!localStorage.getItem(TIP_KEY))
  const hasMarkedOpened = useRef(false)

  // Mark as opened once on first view
  useEffect(() => {
    if (item && !item.openedAt && !hasMarkedOpened.current) {
      hasMarkedOpened.current = true
      markOpened.mutate(item.id)
    }
  }, [item]) // eslint-disable-line react-hooks/exhaustive-deps

  // Detect text selection within the content area
  useEffect(() => {
    function onSelectionChange() {
      const sel = window.getSelection()
      if (!sel || sel.isCollapsed) { setSelectedText(''); return }
      const text = sel.toString().trim()
      setSelectedText(text.length > 2 ? text : '')
    }
    document.addEventListener('selectionchange', onSelectionChange)
    return () => document.removeEventListener('selectionchange', onSelectionChange)
  }, [])

  function handleHighlightPick(colour: HighlightColour) {
    if (!selectedText || !item) return
    addHighlight.mutate({ itemId: item.id, selectedText, colour })
    window.getSelection()?.removeAllRanges()
    setSelectedText('')
  }

  function dismissTip() {
    setTipDismissed(true)
    localStorage.setItem(TIP_KEY, '1')
  }

  const segments = useMemo(
    () => applyHighlights(item?.fullContent ?? item?.summary ?? '', highlights),
    [item?.fullContent, item?.summary, highlights],
  )
  const hasImage = Boolean(item?.imageUrl)

  if (isLoading) return <div style={loadingStyle}>Loading…</div>
  if (isError || !item) return <div style={loadingStyle}>Item not found.</div>

  return (
    <div style={{ minHeight: '100dvh', backgroundColor: '#FAF6EE', paddingBottom: 100 }}>

      {/* Hero image or plain header */}
      {hasImage ? (
        <div style={{ position: 'relative' }}>
          <img src={item.imageUrl} alt="" style={{ width: '100%', height: 256, objectFit: 'cover', display: 'block' }} />
          <button onClick={() => navigate(-1)} aria-label="Back"
            style={{ position: 'absolute', top: 16, right: 16, ...closeBtn, backgroundColor: 'rgba(0,0,0,0.4)' }}>
            <X size={18} color="#FAF6EE" />
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', alignItems: 'center', padding: '14px 16px',
          borderBottom: '0.5px solid #F0E9D8', position: 'sticky', top: 0,
          backgroundColor: '#FAF6EE', zIndex: 10 }}>
          <button onClick={() => navigate(-1)} aria-label="Back"
            style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4, display: 'flex' }}>
            <ArrowLeft size={22} color="#1C1C1A" />
          </button>
        </div>
      )}

      <div style={{ padding: '20px 16px 0' }}>
        <BucketTag bucket={item.bucket} size="md" />

        <h1 style={{ fontFamily: '"Playfair Display", serif', fontSize: 28, fontWeight: 500,
          color: '#1C1C1A', margin: '12px 0 8px', lineHeight: 1.3 }}>
          {item.title}
        </h1>

        <p style={{ fontFamily: '"DM Sans", sans-serif', fontSize: 13, color: '#8A8A84', margin: '0 0 20px' }}>
          {[item.source, relativeDate(item.createdAt)].filter(Boolean).join(' · ')}
        </p>

        {/* Highlight tip banner */}
        {!tipDismissed && (
          <div style={{ backgroundColor: '#F5ECD9', borderRadius: 10, padding: '10px 14px',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
            <span style={{ fontFamily: '"DM Sans", sans-serif', fontSize: 13, color: '#5C3A0A' }}>
              {DETAIL_HIGHLIGHT_TIP}
            </span>
            <button onClick={dismissTip} style={{ background: 'none', border: 'none',
              cursor: 'pointer', padding: 4, display: 'flex' }}>
              <X size={14} color="#C4883A" />
            </button>
          </div>
        )}

        {/* Selectable content with inline highlights */}
        {/* Known limitation: native text selection UX on mobile is browser-controlled */}
        <div style={{ fontFamily: '"DM Sans", sans-serif', fontSize: 16, color: '#1C1C1A',
          lineHeight: 1.7, userSelect: 'text', cursor: 'text', marginBottom: 24 }}>
          {segments.map((seg, i) =>
            seg.highlight ? (
              <mark key={i} style={{
                backgroundColor: seg.highlight.colour === 'ochre' ? '#FFE5B4'
                  : seg.highlight.colour === 'green' ? '#D4F1D4' : '#E8D4F1',
                borderRadius: 3,
                padding: '0 2px',
              }}>
                {seg.text}
              </mark>
            ) : (
              <span key={i}>{seg.text}</span>
            )
          )}
        </div>

        {item.url && (
          <a href={item.url} target="_blank" rel="noopener noreferrer"
            style={{ fontFamily: '"DM Sans", sans-serif', fontSize: 14, color: '#2C4A3E',
              display: 'inline-block', marginBottom: 24 }}>
            Read original →
          </a>
        )}
      </div>

      <HighlightsList itemId={item.id} highlights={highlights} />
      <RelatedItems itemId={item.id} />
      <TrailNotes itemId={item.id} notes={item.personalNotes} />

      {selectedText && (
        <HighlightMenu onPick={handleHighlightPick} onCancel={() => {
          window.getSelection()?.removeAllRanges()
          setSelectedText('')
        }} />
      )}

      <ActionsBar item={item} />
    </div>
  )
}

const loadingStyle: React.CSSProperties = {
  minHeight: '100dvh', backgroundColor: '#FAF6EE', display: 'flex',
  alignItems: 'center', justifyContent: 'center',
  fontFamily: '"DM Sans", sans-serif', fontSize: 14, color: '#8A8A84',
}
const closeBtn: React.CSSProperties = {
  width: 36, height: 36, borderRadius: '50%', border: 'none',
  display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
}
