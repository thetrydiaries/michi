import { useRef, useState } from 'react'
import { Search } from 'lucide-react'
import FilterPills from './FilterPills'
import FeedCard from './FeedCard'
import EmptyState from './EmptyState'
import ResurfaceBanner from './ResurfaceBanner'
import FAB from '../UI/FAB'
import {
  APP_NAME, NAV_SEARCH_COMING_SOON, ARCHIVE_TOAST, ARCHIVE_UNDO,
  LOADING_FEED, ERROR_FEED,
} from '../../lib/copy'

const SEARCH_TOAST_DURATION = 2500
import {
  useItems, useResurfaceItems,
  useArchiveItem, useUnarchiveItem, useSnoozeItem,
} from '../../hooks/useItems'
import type { FeedItem, FilterOption } from '../../types'

const BANNER_DISMISS_KEY = 'michi_resurface_dismissed'

function isBannerDismissed(): boolean {
  const ts = localStorage.getItem(BANNER_DISMISS_KEY)
  if (!ts) return false
  // Resets weekly
  return Date.now() - Number(ts) < 7 * 24 * 60 * 60 * 1000
}

interface Props {
  onAddOpen: () => void
}

export default function FeedScreen({ onAddOpen }: Props) {
  const [filter, setFilter] = useState<FilterOption>('all')
  const [resurface, setResurface] = useState(false)
  const [bannerDismissed, setBannerDismissed] = useState(isBannerDismissed)
  const [toastItem, setToastItem] = useState<FeedItem | null>(null)
  const [searchToast, setSearchToast] = useState(false)
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const searchToastTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const feedQuery = useItems(filter)
  const resurfaceQuery = useResurfaceItems()
  const archiveMutation = useArchiveItem()
  const unarchiveMutation = useUnarchiveItem()
  const snoozeMutation = useSnoozeItem()

  const displayedItems = resurface
    ? (resurfaceQuery.data ?? [])
    : (feedQuery.data ?? [])

  const showBanner = !bannerDismissed
    && !resurface
    && (resurfaceQuery.data?.length ?? 0) > 0

  function handleArchive(id: string) {
    const item = displayedItems.find(i => i.id === id)
    archiveMutation.mutate(id)
    if (item) {
      setToastItem(item)
      if (toastTimer.current) clearTimeout(toastTimer.current)
      toastTimer.current = setTimeout(() => setToastItem(null), 5000)
    }
  }

  function handleUndo() {
    if (!toastItem) return
    unarchiveMutation.mutate(toastItem.id)
    setToastItem(null)
    if (toastTimer.current) clearTimeout(toastTimer.current)
  }

  function handleSnooze(id: string, until: Date) {
    snoozeMutation.mutate({ id, until })
  }

  function handleDismissBanner() {
    setBannerDismissed(true)
    localStorage.setItem(BANNER_DISMISS_KEY, String(Date.now()))
  }

  function handleBannerTap() {
    setResurface(true)
    setBannerDismissed(true)
  }

  function handleFilterChange(f: FilterOption) {
    setFilter(f)
    setResurface(false)
  }

  const isLoading = resurface ? resurfaceQuery.isLoading : feedQuery.isLoading
  const isError = resurface ? resurfaceQuery.isError : feedQuery.isError

  return (
    <div style={{ minHeight: '100dvh', backgroundColor: '#FAF6EE', paddingBottom: 96 }}>

      {/* Sticky nav */}
      <div style={{
        position: 'sticky', top: 0, zIndex: 40,
        backgroundColor: '#FAF6EE',
        borderBottom: '0.5px solid #F0E9D8',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '12px 16px',
      }}>
        <span style={{ fontFamily: '"Playfair Display", serif', fontSize: 28, fontWeight: 500, color: '#1C1C1A' }}>
          {APP_NAME}
        </span>
        <button
          onClick={() => {
            if (searchToastTimer.current) clearTimeout(searchToastTimer.current)
            setSearchToast(true)
            searchToastTimer.current = setTimeout(() => setSearchToast(false), SEARCH_TOAST_DURATION)
          }}
          aria-label="Search"
          style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4, display: 'flex' }}
        >
          <Search size={22} color="#1C1C1A" />
        </button>
      </div>

      <FilterPills active={filter} onChange={handleFilterChange} />

      {showBanner && (
        <ResurfaceBanner
          items={resurfaceQuery.data ?? []}
          onTap={handleBannerTap}
          onDismiss={handleDismissBanner}
        />
      )}

      <div style={{ padding: '0 16px' }}>
        {isLoading && (
          <p style={{ fontFamily: '"DM Sans", sans-serif', fontSize: 14, color: '#8A8A84',
            textAlign: 'center', marginTop: 48 }}>{LOADING_FEED}</p>
        )}

        {isError && (
          <p style={{ fontFamily: '"DM Sans", sans-serif', fontSize: 14, color: '#5C2018',
            textAlign: 'center', marginTop: 48 }}>{ERROR_FEED}</p>
        )}

        {!isLoading && !isError && displayedItems.length === 0 && (
          <EmptyState filter={resurface ? 'all' : filter} />
        )}

        {!isLoading && !isError && displayedItems.map(item => (
          <FeedCard
            key={item.id}
            item={item}
            onArchive={handleArchive}
            onSnooze={handleSnooze}
          />
        ))}
      </div>

      <FAB onClick={onAddOpen} />

      {/* Search coming soon toast */}
      {searchToast && (
        <div style={{
          position: 'fixed', bottom: 112, left: '50%', transform: 'translateX(-50%)',
          backgroundColor: '#1C1C1A', borderRadius: 10,
          padding: '12px 16px', zIndex: 60, whiteSpace: 'nowrap',
          boxShadow: '0 4px 16px rgba(0,0,0,0.2)',
        }}>
          <span style={{ fontFamily: '"DM Sans", sans-serif', fontSize: 14, color: '#FAF6EE' }}>
            {NAV_SEARCH_COMING_SOON}
          </span>
        </div>
      )}

      {/* Archive undo toast */}
      {toastItem && (
        <div style={{
          position: 'fixed', bottom: 96, left: '50%', transform: 'translateX(-50%)',
          backgroundColor: '#1C1C1A', borderRadius: 10,
          padding: '12px 16px', display: 'flex', alignItems: 'center', gap: 16,
          boxShadow: '0 4px 16px rgba(0,0,0,0.2)', zIndex: 60,
          whiteSpace: 'nowrap',
        }}>
          <span style={{ fontFamily: '"DM Sans", sans-serif', fontSize: 14, color: '#FAF6EE' }}>
            {ARCHIVE_TOAST}
          </span>
          <button onClick={handleUndo} style={{
            background: 'none', border: 'none', cursor: 'pointer',
            fontFamily: '"DM Sans", sans-serif', fontSize: 14,
            fontWeight: 500, color: '#C4883A', padding: 0,
          }}>
            {ARCHIVE_UNDO}
          </button>
        </div>
      )}
    </div>
  )
}
