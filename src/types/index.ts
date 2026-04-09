export type Bucket = 'save' | 'think' | 'make' | 'do'
export type ItemType = 'link' | 'note' | 'voice'
export type HighlightColour = 'ochre' | 'green' | 'purple'
export type FilterOption = Bucket | 'all' | 'quick-wins'

export interface FeedItem {
  id: string
  type: ItemType
  bucket: Bucket
  aiSuggestedBucket?: Bucket
  title: string
  summary?: string
  fullContent?: string
  url?: string
  source?: string
  imageUrl?: string
  personalNotes?: string
  transcription?: string
  readTimeMinutes?: number
  openedAt?: string
  snoozedUntil?: string
  archived: boolean
  highlights?: Highlight[]
  relatedItems?: RelatedItem[]
  createdAt: string
  updatedAt: string
}

export interface Highlight {
  id: string
  itemId: string
  selectedText: string
  note?: string
  colour: HighlightColour
  createdAt: string
}

export interface RelatedItem {
  id: string           // the related item's id
  connectionId: string // the related_items row id — needed for deletion
  title: string
  bucket: Bucket
}

/** Input for creating a new item */
export interface AddItemInput {
  type: ItemType
  bucket: Bucket
  aiSuggestedBucket?: Bucket
  title: string
  summary?: string
  fullContent?: string
  url?: string
  source?: string
  imageUrl?: string
  transcription?: string
  readTimeMinutes?: number
}

/** Shape returned by the /api/ai.ts summarise action */
export interface AISummaryResult {
  title: string
  summary: string[]
  suggestedBucket: Bucket
  source: string
  imageUrl?: string
  readTimeMinutes: number
}

/** Shape returned by the /api/ai.ts categorise action */
export interface AICategoriseResult {
  suggestedBucket: Bucket
}
