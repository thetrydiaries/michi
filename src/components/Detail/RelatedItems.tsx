import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Link2, X } from 'lucide-react'
import { useRelatedItems, useAddRelatedItem, useRemoveRelatedItem } from '../../hooks/useHighlights'
import { supabase } from '../../lib/supabase'
import BucketTag from '../UI/BucketTag'
import {
  DETAIL_RELATED_HEADING, DETAIL_RELATED_CONNECT,
  DETAIL_RELATED_SEARCH_PLACEHOLDER,
} from '../../lib/copy'
import type { Bucket } from '../../types'

interface PickerItem { id: string; title: string; bucket: Bucket }

interface Props { itemId: string }

export default function RelatedItems({ itemId }: Props) {
  const navigate = useNavigate()
  const { data: related = [] } = useRelatedItems(itemId)
  const addRelated = useAddRelatedItem()
  const removeRelated = useRemoveRelatedItem()

  const [pickerOpen, setPickerOpen] = useState(false)
  const [pickerItems, setPickerItems] = useState<PickerItem[]>([])
  const [search, setSearch] = useState('')
  const [pickerVisible, setPickerVisible] = useState(false)

  async function openPicker() {
    const { data, error } = await supabase
      .from('items')
      .select('id, title, bucket')
      .neq('id', itemId)
      .eq('archived', false)
      .order('created_at', { ascending: false })
    if (error) return
    setPickerItems((data ?? []) as PickerItem[])
    setPickerOpen(true)
    requestAnimationFrame(() => setPickerVisible(true))
  }

  function closePicker() {
    setPickerVisible(false)
    setTimeout(() => { setPickerOpen(false); setSearch('') }, 250)
  }

  function handleConnect(target: PickerItem) {
    addRelated.mutate({ itemId, relatedItemId: target.id })
    closePicker()
  }

  const connectedIds = new Set(related.map(r => r.id))
  const filtered = pickerItems.filter(i =>
    !connectedIds.has(i.id) &&
    i.title.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <>
      <section style={{ padding: '4px 16px 20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Link2 size={16} color="#C4883A" />
            <h2 style={{ fontFamily: '"Playfair Display", serif', fontSize: 20, fontWeight: 500,
              color: '#1C1C1A', margin: 0 }}>{DETAIL_RELATED_HEADING}</h2>
          </div>
          <button onClick={openPicker} style={{
            background: 'none', border: '1px solid #F0E9D8', borderRadius: 999,
            fontFamily: '"DM Sans", sans-serif', fontSize: 13, fontWeight: 500,
            color: '#2C4A3E', padding: '4px 12px', cursor: 'pointer',
          }}>{DETAIL_RELATED_CONNECT}</button>
        </div>

        {related.length === 0 ? (
          <p style={{ fontFamily: '"DM Sans", sans-serif', fontSize: 14, color: '#8A8A84', margin: 0 }}>
            Nothing connected yet
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {related.map(r => (
              <div key={r.id} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ width: 3, alignSelf: 'stretch', borderRadius: 2,
                  backgroundColor: r.bucket === 'save' ? '#1A3D30' : r.bucket === 'think' ? '#3A2D60'
                    : r.bucket === 'make' ? '#5C3A0A' : '#5C2018' }} />
                <button onClick={() => navigate(`/item/${r.id}`)}
                  style={{ flex: 1, background: 'none', border: 'none', cursor: 'pointer',
                    textAlign: 'left', padding: 0 }}>
                  <span style={{ fontFamily: '"DM Sans", sans-serif', fontSize: 14, color: '#1C1C1A' }}>
                    {r.title}
                  </span>
                </button>
                <button onClick={() => removeRelated.mutate({ connectionId: r.connectionId, itemId })}
                  aria-label="Remove connection"
                  style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 2 }}>
                  <X size={13} color="#8A8A84" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {pickerOpen && (
        <div onClick={closePicker} style={{ position: 'fixed', inset: 0, zIndex: 110,
          backgroundColor: `rgba(0,0,0,${pickerVisible ? 0.4 : 0})`, transition: 'background-color 0.25s',
          display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}>
          <div onClick={e => e.stopPropagation()} style={{
            width: '100%', maxWidth: 430, maxHeight: '70vh', backgroundColor: '#FAF6EE',
            borderRadius: '20px 20px 0 0', display: 'flex', flexDirection: 'column',
            transform: `translateY(${pickerVisible ? '0%' : '100%'})`,
            transition: 'transform 0.25s cubic-bezier(0.32, 0.72, 0, 1)',
          }}>
            <div style={{ padding: '16px 16px 8px' }}>
              <input value={search} onChange={e => setSearch(e.target.value)}
                placeholder={DETAIL_RELATED_SEARCH_PLACEHOLDER} style={{
                  width: '100%', padding: '10px 14px', borderRadius: 10,
                  border: '1px solid #F0E9D8', backgroundColor: '#F5F1E8',
                  fontFamily: '"DM Sans", sans-serif', fontSize: 14, color: '#1C1C1A',
                  outline: 'none', boxSizing: 'border-box',
                }} />
            </div>
            <div style={{ overflowY: 'auto', padding: '0 16px 32px' }}>
              {filtered.map(item => (
                <button key={item.id} onClick={() => handleConnect(item)} style={{
                  display: 'flex', alignItems: 'center', gap: 10, width: '100%',
                  background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left',
                  padding: '12px 0', borderBottom: '0.5px solid #F0E9D8',
                }}>
                  <BucketTag bucket={item.bucket} />
                  <span style={{ fontFamily: '"DM Sans", sans-serif', fontSize: 14, color: '#1C1C1A' }}>
                    {item.title}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  )
}
