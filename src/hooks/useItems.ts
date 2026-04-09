import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import { rowToFeedItem } from '../lib/transforms'
import type { FeedItem, FilterOption, Bucket, AddItemInput } from '../types'

async function fetchItems(filter: FilterOption): Promise<FeedItem[]> {
  const now = new Date().toISOString()

  let query = supabase
    .from('items')
    .select('*')
    .eq('archived', false)
    .or(`snoozed_until.is.null,snoozed_until.lt.${now}`)

  if (filter === 'quick-wins') {
    query = query
      .eq('type', 'link')
      .lte('read_time_minutes', 5)
      .is('opened_at', null)
      .order('read_time_minutes', { ascending: true })
  } else {
    if (filter !== 'all') query = query.eq('bucket', filter)
    query = query.order('created_at', { ascending: false })
  }

  const { data, error } = await query
  if (error) throw new Error(error.message)
  return (data ?? []).map(rowToFeedItem)
}

async function fetchResurfaceItems(): Promise<FeedItem[]> {
  const now = new Date().toISOString()
  const cutoff = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString()

  const { data, error } = await supabase
    .from('items')
    .select('*')
    .eq('archived', false)
    .is('opened_at', null)
    .lt('created_at', cutoff)
    .or(`snoozed_until.is.null,snoozed_until.lt.${now}`)
    .order('created_at', { ascending: true })

  if (error) throw new Error(error.message)
  return (data ?? []).map(rowToFeedItem)
}

export function useItems(filter: FilterOption) {
  return useQuery({
    queryKey: ['items', filter],
    queryFn: () => fetchItems(filter),
  })
}

export function useResurfaceItems() {
  return useQuery({
    queryKey: ['items', 'resurface'],
    queryFn: fetchResurfaceItems,
    staleTime: 5 * 60 * 1000,
  })
}

export function useArchiveItem() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('items')
        .update({ archived: true })
        .eq('id', id)
      if (error) throw new Error(error.message)
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['items'] }),
  })
}

export function useUnarchiveItem() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('items')
        .update({ archived: false })
        .eq('id', id)
      if (error) throw new Error(error.message)
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['items'] }),
  })
}

export function useSnoozeItem() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, until }: { id: string; until: Date }) => {
      const { error } = await supabase
        .from('items')
        .update({ snoozed_until: until.toISOString() })
        .eq('id', id)
      if (error) throw new Error(error.message)
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['items'] }),
  })
}

export function useUpdateBucket() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, bucket }: { id: string; bucket: Bucket }) => {
      const { error } = await supabase
        .from('items')
        .update({ bucket })
        .eq('id', id)
      if (error) throw new Error(error.message)
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['items'] }),
  })
}

export function useAddItem() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (input: AddItemInput) => {
      const { data: { session }, error: sessionError } = await supabase.auth.getSession()
      if (sessionError || !session) throw new Error('Not authenticated')

      const { error } = await supabase.from('items').insert({
        user_id: session.user.id,
        type: input.type,
        bucket: input.bucket,
        ai_suggested_bucket: input.aiSuggestedBucket ?? null,
        title: input.title,
        summary: input.summary ?? null,
        full_content: input.fullContent ?? null,
        url: input.url ?? null,
        source: input.source ?? null,
        image_url: input.imageUrl ?? null,
        transcription: input.transcription ?? null,
        read_time_minutes: input.readTimeMinutes ?? null,
        archived: false,
      })
      if (error) throw new Error(error.message)
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['items'] }),
  })
}
