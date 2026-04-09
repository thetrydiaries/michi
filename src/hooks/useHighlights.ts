import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import type { Highlight, RelatedItem, HighlightColour, Bucket } from '../types'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function rowToHighlight(row: Record<string, any>): Highlight {
  return {
    id: row.id,
    itemId: row.item_id,
    selectedText: row.selected_text,
    note: row.note ?? undefined,
    colour: row.colour as HighlightColour,
    createdAt: row.created_at,
  }
}

export function useHighlights(itemId: string) {
  return useQuery({
    queryKey: ['highlights', itemId],
    queryFn: async (): Promise<Highlight[]> => {
      const { data, error } = await supabase
        .from('highlights')
        .select('*')
        .eq('item_id', itemId)
        .order('created_at', { ascending: true })
      if (error) throw new Error(error.message)
      return (data ?? []).map(rowToHighlight)
    },
    enabled: Boolean(itemId),
  })
}

export function useAddHighlight() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (input: { itemId: string; selectedText: string; colour: HighlightColour }) => {
      const { data: { session }, error: sErr } = await supabase.auth.getSession()
      if (sErr || !session) throw new Error('Not authenticated')
      const { error } = await supabase.from('highlights').insert({
        item_id: input.itemId,
        user_id: session.user.id,
        selected_text: input.selectedText,
        colour: input.colour,
      })
      if (error) throw new Error(error.message)
    },
    onSuccess: (_, { itemId }) => qc.invalidateQueries({ queryKey: ['highlights', itemId] }),
  })
}

export function useUpdateHighlightNote() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, itemId, note }: { id: string; itemId: string; note: string }) => {
      const { error } = await supabase.from('highlights').update({ note }).eq('id', id)
      if (error) throw new Error(error.message)
      return itemId
    },
    onSuccess: (itemId) => qc.invalidateQueries({ queryKey: ['highlights', itemId] }),
  })
}

export function useDeleteHighlight() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, itemId }: { id: string; itemId: string }) => {
      const { error } = await supabase.from('highlights').delete().eq('id', id)
      if (error) throw new Error(error.message)
      return itemId
    },
    onSuccess: (itemId) => qc.invalidateQueries({ queryKey: ['highlights', itemId] }),
  })
}

export function useRelatedItems(itemId: string) {
  return useQuery({
    queryKey: ['related', itemId],
    queryFn: async (): Promise<RelatedItem[]> => {
      const { data: rows, error } = await supabase
        .from('related_items')
        .select('id, related_item_id')
        .eq('item_id', itemId)
      if (error) throw new Error(error.message)
      if (!rows?.length) return []

      const { data: items, error: iErr } = await supabase
        .from('items')
        .select('id, title, bucket')
        .in('id', rows.map(r => r.related_item_id))
      if (iErr) throw new Error(iErr.message)

      return (items ?? []).map(item => {
        const row = rows.find(r => r.related_item_id === item.id)!
        return { id: item.id, connectionId: row.id, title: item.title ?? '', bucket: item.bucket as Bucket }
      })
    },
    enabled: Boolean(itemId),
  })
}

export function useAddRelatedItem() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ itemId, relatedItemId }: { itemId: string; relatedItemId: string }) => {
      const { data: { session }, error: sErr } = await supabase.auth.getSession()
      if (sErr || !session) throw new Error('Not authenticated')
      const { error } = await supabase.from('related_items').insert({
        item_id: itemId, related_item_id: relatedItemId, user_id: session.user.id,
      })
      if (error) throw new Error(error.message)
    },
    onSuccess: (_, { itemId }) => qc.invalidateQueries({ queryKey: ['related', itemId] }),
  })
}

export function useRemoveRelatedItem() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ connectionId, itemId }: { connectionId: string; itemId: string }) => {
      const { error } = await supabase.from('related_items').delete().eq('id', connectionId)
      if (error) throw new Error(error.message)
      return itemId
    },
    onSuccess: (itemId) => qc.invalidateQueries({ queryKey: ['related', itemId] }),
  })
}
