import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import { rowToFeedItem } from '../lib/transforms'
import type { FeedItem } from '../types'

export function useItem(id: string) {
  return useQuery({
    queryKey: ['item', id],
    queryFn: async (): Promise<FeedItem> => {
      const { data, error } = await supabase
        .from('items')
        .select('*')
        .eq('id', id)
        .single()
      if (error) throw new Error(error.message)
      return rowToFeedItem(data)
    },
    enabled: Boolean(id),
  })
}

export function useMarkOpened() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('items')
        .update({ opened_at: new Date().toISOString() })
        .eq('id', id)
      if (error) throw new Error(error.message)
    },
    onSuccess: (_, id) => {
      qc.invalidateQueries({ queryKey: ['item', id] })
      qc.invalidateQueries({ queryKey: ['items'] })
    },
  })
}

export function useUpdatePersonalNotes() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, notes }: { id: string; notes: string }) => {
      const { error } = await supabase
        .from('items')
        .update({ personal_notes: notes })
        .eq('id', id)
      if (error) throw new Error(error.message)
    },
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: ['item', id] })
    },
  })
}
