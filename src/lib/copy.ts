import type { Bucket, FilterOption } from '../types'

// ─── App chrome ──────────────────────────────────────────────────────────────

export const APP_NAME = 'michi'
export const APP_TAGLINE = 'Your path, marked by you.'

// ─── Navigation ──────────────────────────────────────────────────────────────

export const NAV_SEARCH_COMING_SOON = 'Search is coming soon'

// ─── Filter pills ─────────────────────────────────────────────────────────────

export const FILTER_LABELS: Record<FilterOption, string> = {
  all: 'All',
  save: 'Save',
  think: 'Think',
  make: 'Make',
  do: 'Do',
  'quick-wins': 'Quick wins',
}

// ─── Bucket labels & descriptions ────────────────────────────────────────────

export const BUCKET_LABELS: Record<Bucket, string> = {
  save: 'Save',
  think: 'Think',
  make: 'Make',
  do: 'Do',
}

export const BUCKET_DESCRIPTIONS: Record<Bucket, string> = {
  save: 'Things to remember, references, inspiration',
  think: 'Ideas to explore, questions, concepts',
  make: 'Projects to build, creative work, tutorials',
  do: 'Actions to take, tasks, habits',
}

// ─── Feed cards ───────────────────────────────────────────────────────────────

export const CARD_READ_TIME = (mins: number) => `${mins} min read`
export const CARD_VOICE_FALLBACK_TITLE = 'Voice note'
export const CARD_NOTE_PERSONAL_NOTES_INDICATOR_LABEL = 'Has trail notes'

// ─── Empty states ─────────────────────────────────────────────────────────────

export const EMPTY_HEADING = 'No paths here yet'

export const EMPTY_SUBTEXT: Record<FilterOption, string> = {
  all: 'Tap + to add your first breadcrumb',
  save: 'Nothing saved yet — paste a link to start',
  think: 'No thoughts captured yet',
  make: 'No projects here yet',
  do: 'Your to-do list is clear',
  'quick-wins': 'No quick reads right now',
}

// ─── Resurface banner ─────────────────────────────────────────────────────────

export const RESURFACE_BANNER = (count: number, weeks: number) =>
  `On your trail — ${count} ${count === 1 ? 'thing' : 'things'} saved ${weeks} ${weeks === 1 ? 'week' : 'weeks'} ago, ready to revisit?`

// ─── Add sheet ────────────────────────────────────────────────────────────────

export const ADD_SHEET_TITLE = 'Add to your trail'
export const ADD_SHEET_CLOSE_LABEL = 'Close'

export const ADD_TAB_LINK = 'Link'
export const ADD_TAB_NOTE = 'Note'
export const ADD_TAB_VOICE = 'Voice'

export const LINK_INPUT_PLACEHOLDER = 'Paste a link from anywhere...'
export const LINK_AI_SUMMARY_LABEL = 'AI Summary'
export const LINK_AI_LOADING = 'Summarising...'
export const LINK_AI_ERROR = 'Could not fetch summary — you can still save the link'

export const NOTE_PLACEHOLDER = "What's on your mind?"

export const VOICE_RECORDING = 'Listening… tap to stop'
export const VOICE_INSTRUCTION = 'Tap to record — AI will transcribe and categorise'
export const VOICE_UNSUPPORTED = 'Voice notes require a supported browser (Chrome or Safari on iOS 15+)'
export const VOICE_TRANSCRIBING = 'Transcribing...'
export const VOICE_TRANSCRIPT_PLACEHOLDER = 'Your transcription will appear here'

export const BUCKET_SELECTOR_AI_LABEL = 'AI suggests — confirm or change'
export const BUCKET_SELECTOR_MANUAL_LABEL = 'Choose a bucket'
export const BUCKET_AI_BADGE = '✓ suggested'

export const ADD_CTA = 'Add to trail'

// ─── Detail view ──────────────────────────────────────────────────────────────

export const DETAIL_HIGHLIGHT_TIP = 'Select text to highlight and annotate'
export const DETAIL_HIGHLIGHT_TIP_DISMISS = 'Dismiss'

export const DETAIL_HIGHLIGHTS_HEADING = 'Highlights & notes'
export const DETAIL_HIGHLIGHTS_EMPTY = 'No highlights yet. Select text above to add one.'

export const DETAIL_RELATED_HEADING = 'Connected on your trail'
export const DETAIL_RELATED_CONNECT = 'Connect'
export const DETAIL_RELATED_EMPTY = 'Nothing connected yet'
export const DETAIL_RELATED_SEARCH_PLACEHOLDER = 'Search your trail...'

export const DETAIL_TRAIL_NOTES_HEADING = 'My trail notes'
export const DETAIL_TRAIL_NOTES_PLACEHOLDER = 'No notes yet. Tap the pencil to add your thoughts.'
export const DETAIL_TRAIL_NOTES_INPUT_PLACEHOLDER = 'Add your thoughts...'

export const DETAIL_ACTIONS_MOVE = 'Move'
export const DETAIL_ACTIONS_SHARE = 'Share'
export const DETAIL_ACTIONS_SNOOZE = 'Rest this'
export const DETAIL_ACTIONS_ARCHIVE = 'Done'

// ─── Snooze ───────────────────────────────────────────────────────────────────

export const SNOOZE_HEADING = 'Rest this for now'
export const SNOOZE_TOMORROW = 'Tomorrow'
export const SNOOZE_THREE_DAYS = 'In 3 days'
export const SNOOZE_NEXT_WEEK = 'Next week'
export const SNOOZE_INDICATOR = 'Back on your trail'

// ─── Archive / undo ───────────────────────────────────────────────────────────

export const ARCHIVE_TOAST = 'Marked as done'
export const ARCHIVE_UNDO = 'Undo'

// ─── Auth ────────────────────────────────────────────────────────────────────

export const AUTH_HEADING = 'michi'
export const AUTH_SUBHEADING = 'Your path, marked by you.'
export const AUTH_EMAIL_PLACEHOLDER = 'your@email.com'
export const AUTH_CTA = 'Send me a link'
export const AUTH_SENT_HEADING = 'Check your inbox'
export const AUTH_SENT_BODY = (email: string) =>
  `We sent a magic link to ${email}. Tap it to enter your trail.`
export const AUTH_ERROR_GENERIC = 'Something went wrong. Try again.'

// ─── Errors & loading ────────────────────────────────────────────────────────

export const LOADING_FEED = 'Loading your trail...'
export const ERROR_FEED = 'Could not load your trail. Pull to refresh.'
export const ERROR_SAVE_ITEM = 'Could not save — please try again'
export const ERROR_UPDATE_ITEM = 'Could not update — please try again'
