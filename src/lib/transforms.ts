import type { FeedItem, Bucket, ItemType } from '../types'

/**
 * Maps a raw Supabase items row (snake_case) to our FeedItem type (camelCase).
 * Single source of truth — imported by useItems and useItem.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function rowToFeedItem(row: Record<string, any>): FeedItem {
  return {
    id: row.id,
    type: row.type as ItemType,
    bucket: row.bucket as Bucket,
    aiSuggestedBucket: row.ai_suggested_bucket ?? undefined,
    title: row.title ?? '',
    summary: row.summary ?? undefined,
    fullContent: row.full_content ?? undefined,
    url: row.url ?? undefined,
    source: row.source ?? undefined,
    imageUrl: row.image_url ?? undefined,
    personalNotes: row.personal_notes ?? undefined,
    transcription: row.transcription ?? undefined,
    readTimeMinutes: row.read_time_minutes ?? undefined,
    openedAt: row.opened_at ?? undefined,
    snoozedUntil: row.snoozed_until ?? undefined,
    archived: row.archived,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}
