# Michi (道) — Product Requirements Document
**Version:** 0.4  
**Last updated:** April 2026  
**Status:** Ready for Claude Code — Phase 1

---

## Product Overview

**Product Name:** Michi (道)  
**Tagline:** "Your path, marked by you."  
**Category:** Personal knowledge management & capture tool  
**Platform:** Mobile-first PWA (Progressive Web App), optimised for 390–430px viewport. Installable on iOS and Android home screen. React Native conversion planned for Phase 4.

### Vision

Michi helps people capture ideas, links, thoughts, and voice notes in one unified feed — then resurfaces them to encourage follow-through. The app combines the warmth of an explorer's field journal (think Nathan Drake) with modern magazine aesthetics to create a personal capture tool that feels premium, tactile, and intentional.

The core insight: **capture is easy, but retrieval and follow-through are hard.** Michi solves this with smart resurfacing, a four-bucket system that maps to different modes of engagement, and AI that summarises and categorises so the backlog never feels overwhelming.

---

## Design Reference

Two Figma screens have been produced and should be used as the visual reference for implementation. Key design decisions from those screens:

- Feed cards use full-width hero images when available
- The detail view includes a highlight & annotation system with colour-coded text selection
- "Connected on your trail" is the label for related items
- Bottom action bar in detail view: Move | Share | Archive
- The parchment background (#FAF6EE) runs throughout — never pure white as a page background

---

## Design System

### Colour Palette

**Core Colours:**
- **Parchment (Background):** `#FAF6EE`
- **Ink (Primary Text):** `#1C1C1A`
- **Ink Mid (Secondary Text):** `#4A4A46`
- **Ink Light (Tertiary/Meta Text):** `#8A8A84`
- **Forest Green (Primary Action, AI elements):** `#2C4A3E`
- **Forest Green Light (AI card backgrounds):** `#E3EDE9`
- **Ochre (Accent, highlights, my notes):** `#C4883A`
- **Ochre Light (Note backgrounds, banners):** `#F5ECD9`
- **Parchment Dark (Borders):** `#F0E9D8`

**Bucket Colours:**
- **Save:** Background `#E3EDE9`, Text `#1A3D30`
- **Think:** Background `#EDE8F5`, Text `#3A2D60`
- **Make:** Background `#F5ECD9`, Text `#5C3A0A`
- **Do:** Background `#F5E8E3`, Text `#5C2018`

**Highlight Colours (text annotation):**
- **Ochre Highlight:** `#FFE5B4`
- **Green Highlight:** `#D4F1D4`
- **Purple Highlight:** `#E8D4F1`

### Typography

**Font Families (load from Google Fonts):**
- **Display/Headings:** Playfair Display — weights 400, 500
- **Body/UI:** DM Sans — weights 300, 400, 500

**Never use:** Inter, Roboto, or system default fonts.

**Typographic Hierarchy:**
- **App Wordmark:** Playfair Display, 28px, weight 500
- **Page Titles:** Playfair Display, 28px, weight 500
- **Section Headers:** Playfair Display, 20px, weight 500
- **Card Titles:** Playfair Display, 17px, weight 500
- **Body Text:** DM Sans, 15–16px, weight 400, line-height 1.7
- **UI Elements:** DM Sans, 14px, weight 500
- **Meta/Labels:** DM Sans, 13px, weight 400

### Spacing & Layout

- **Mobile container max-width:** 430px, centred on larger screens
- **Horizontal padding:** 16px
- **Card gap:** 10–12px
- **Border radius (cards):** 10px
- **Border radius (buttons/pills):** Full rounded (pills) or 8–10px (buttons)

### Visual Style

**Cards:**
- White background (`#FFFFFF`)
- Border: `0.5px solid #F0E9D8`
- Border radius: 10px
- Padding: 16px
- Tap state: subtle shadow lift (`box-shadow: 0 2px 8px rgba(0,0,0,0.08)`)

**Overall Feel:**
- Warm but modern — not rustic, not generic productivity app
- Tactile but fast — smooth transitions, no lag
- Generous whitespace
- Like a journal you actually want to open every day

---

## Technical Stack

### Frontend
- **Framework:** React 18 + TypeScript
- **Styling:** Tailwind CSS v4 (CSS-first `@theme` in `index.css`, no `tailwind.config.js`)
- **Icons:** lucide-react
- **Fonts:** Google Fonts (Playfair Display, DM Sans)
- **PWA:** Vite PWA plugin — manifest, service worker, installable
- **Data fetching:** TanStack Query (React Query) — cache invalidation, optimistic updates

### Backend
- **Database & Auth:** Supabase (production from day one — not a future consideration)
- **Auth method:** Magic link email (no password required for MVP)

### AI
- **Provider:** Anthropic API (`claude-haiku-4-5-20251001`)
- **Uses:** Link summarisation, AI bucket suggestion, note categorisation
- **Server endpoint:** All AI calls routed through `/api/ai.ts` (Vercel serverless) — API key never exposed client-side. Accepts `action` param: `summarise` | `categorise`

### Voice
- **Transcription:** Web Speech API (browser-native, no extra cost)
- **Fallback:** None in Phase 1. If `SpeechRecognition` is unavailable, voice tab shows a graceful "Voice notes require a supported browser" message. Audio transcription via external API deferred to Phase 4.

### Deployment
- **Host:** Vercel (include `vercel.json` config)
- **PWA manifest:** Include `manifest.json` with Michi name, icons, theme colour `#2C4A3E`

### Environment Variables
```
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
VITE_ANTHROPIC_API_KEY=
```

---

## Supabase Schema

### Table: `items`

```sql
create table items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  type text not null check (type in ('link', 'note', 'voice')),
  bucket text not null check (bucket in ('save', 'think', 'make', 'do')),
  ai_suggested_bucket text check (ai_suggested_bucket in ('save', 'think', 'make', 'do')),
  title text,
  summary text,
  full_content text,
  url text,
  source text,
  image_url text,
  personal_notes text,
  transcription text,
  read_time_minutes integer,           -- estimated read time, set on link save
  opened_at timestamptz,               -- first time user tapped to open (read progress signal)
  snoozed_until timestamptz,           -- hide from feed until this date
  archived boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Enable RLS
alter table items enable row level security;

create policy "Users can only access their own items"
  on items for all
  using (auth.uid() = user_id);
```

### Table: `highlights`

```sql
create table highlights (
  id uuid primary key default gen_random_uuid(),
  item_id uuid references items(id) on delete cascade,
  user_id uuid references auth.users(id) on delete cascade,
  selected_text text not null,
  note text,
  colour text not null check (colour in ('ochre', 'green', 'purple')),
  created_at timestamptz not null default now()
);

alter table highlights enable row level security;

create policy "Users can only access their own highlights"
  on highlights for all
  using (auth.uid() = user_id);
```

### Table: `related_items`

```sql
create table related_items (
  id uuid primary key default gen_random_uuid(),
  item_id uuid references items(id) on delete cascade,
  related_item_id uuid references items(id) on delete cascade,
  user_id uuid references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique(item_id, related_item_id)
);

alter table related_items enable row level security;

create policy "Users can only access their own connections"
  on related_items for all
  using (auth.uid() = user_id);
```

---

## TypeScript Interfaces

```typescript
type Bucket = 'save' | 'think' | 'make' | 'do';
type ItemType = 'link' | 'note' | 'voice';
type HighlightColour = 'ochre' | 'green' | 'purple';

interface FeedItem {
  id: string;
  type: ItemType;
  bucket: Bucket;
  aiSuggestedBucket?: Bucket;
  title: string;
  summary?: string;
  fullContent?: string;
  url?: string;
  source?: string;
  imageUrl?: string;
  personalNotes?: string;
  transcription?: string;
  readTimeMinutes?: number;      // estimated read time for link items
  openedAt?: string;             // first open — used for read progress indicator
  snoozedUntil?: string;         // snooze until date — item hidden from feed until then
  archived: boolean;
  highlights?: Highlight[];
  relatedItems?: RelatedItem[];
  createdAt: string;
  updatedAt: string;
}

interface Highlight {
  id: string;
  itemId: string;
  selectedText: string;
  note?: string;
  colour: HighlightColour;
  createdAt: string;
}

interface RelatedItem {
  id: string;
  title: string;
  bucket: Bucket;
}
```

---

## React Component Structure

```
src/
  components/
    App.tsx               — Root, routing, auth state
    Feed/
      FeedScreen.tsx      — Main feed screen
      FeedCard.tsx        — Individual card (link/note/voice variants)
      FilterPills.tsx     — Bucket filter row
      ResurfaceBanner.tsx — "On your trail" banner
      EmptyState.tsx      — Empty state per filter
    Detail/
      DetailView.tsx      — Full-screen item view
      HighlightMenu.tsx   — Colour picker on text selection
      HighlightsList.tsx  — Saved highlights & notes
      RelatedItems.tsx    — "Connected on your trail"
      TrailNotes.tsx      — Personal notes section
      ActionsBar.tsx      — Move / Share / Archive
    Add/
      AddSheet.tsx        — Bottom sheet container
      LinkTab.tsx         — URL paste + AI summary
      NoteTab.tsx         — Free text input
      VoiceTab.tsx        — Record + transcribe
      BucketSelector.tsx  — 4-chip category picker
    Auth/
      AuthScreen.tsx      — Magic link login
    UI/
      BucketTag.tsx       — Colour-coded pill
      FAB.tsx             — Floating action button
  lib/
    supabase.ts           — Supabase client
    anthropic.ts          — AI summary + categorisation calls
    voice.ts              — Web Speech API wrapper
  hooks/
    useItems.ts           — Feed data fetching & mutations
    useAuth.ts            — Auth state
```

---

## Core Features — Phase 1

### 1. Main Feed Screen

**Top Navigation:**
- Wordmark "michi" in Playfair Display, left-aligned, sticky
- Search icon right-aligned (lucide SearchIcon, 22px) — tapping shows "Search coming soon" toast for now
- Parchment background, 16px horizontal padding, 12px vertical padding
- Bottom border: `0.5px solid #F0E9D8`

**Filter Pills:**
- Horizontal scrollable row below nav
- Options: All · Save · Think · Make · Do · Quick wins
- "Quick wins" filter: shows only unread link items with `readTimeMinutes <= 5`, ordered by read time ascending
- Active: Forest green background (`#2C4A3E`), parchment text
- Inactive: Transparent, `1px solid #F0E9D8`
- DM Sans, 14px, weight 500
- "All" filter shows non-archived, non-snoozed items only

**Resurface Banner:**
- Shows when user has unread items older than 14 days
- Ochre light background, rounded 10px
- Text: "On your trail — [X] things saved [Y] weeks ago, ready to revisit?"
- Tapping banner filters feed to show those older items
- Dismiss (X) button stores dismissal in localStorage, resets weekly

**Feed Cards:**

Each card displays depending on item type:

*Link card:*
- Hero image (192px, full-width, object-cover) if `imageUrl` exists
- Bucket tag pill (below image or top-left if no image)
- Title: Playfair Display, 17px
- Summary: DM Sans, 14px, 2 lines clamped
- Meta row (DM Sans, 13px, ink-light): Source · read time (e.g. "6 min read") · relative date
- Read progress dot: small ochre dot bottom-right if `openedAt` is set but item not archived (signals "started")
- Ochre note icon (lucide StickyNote) if `personalNotes` exists
- Long-press or swipe-left reveals quick actions: Snooze | Archive

*Note card:*
- No image
- Bucket tag
- Content preview: DM Sans, 14px, italic, 3 lines clamped
- Relative date
- Long-press or swipe-left reveals quick actions: Snooze | Archive

*Voice card:*
- Microphone icon indicator (lucide Mic, ochre)
- Bucket tag
- Transcription preview or "Voice note" if no transcription
- Duration + relative date
- Long-press or swipe-left reveals quick actions: Snooze | Archive

**Floating Action Button (FAB):**
- Fixed bottom-right, 24px from edges
- 56px diameter, forest green (`#2C4A3E`)
- Plus icon, parchment colour
- Shadow: `0 4px 12px rgba(44, 74, 62, 0.3)`
- Opens Add Sheet on tap

**Empty State:**
- Compass icon in ochre light circle
- Heading: "No paths here yet"
- Subtext varies by active filter:
  - All: "Tap + to add your first breadcrumb"
  - Save: "Nothing saved yet — paste a link to start"
  - Think: "No thoughts captured yet"
  - Make: "No projects here yet"
  - Do: "Your to-do list is clear"

---

### 2. Detail View

**Layout:**
- Full-screen overlay, slides up from bottom (or page navigation)
- Max-width 430px, parchment background
- Scrollable content
- Fixed bottom actions bar

**Header:**
- Hero image (256px) if `imageUrl` exists
- Close button: overlay top-right if image exists; top-right corner otherwise
- Back to feed on close

**Content Structure (in order):**
1. Bucket tag pill
2. Title: Playfair Display, 28px
3. Meta: source · relative date (ink-light, 13px)
4. Highlight tip banner: "Select text to highlight and annotate" (ochre light, dismissable)
5. Full content: selectable text, 16px, line-height 1.7
6. Highlights & notes section (if highlights exist)
7. Connected on your trail section (if related items exist — manually linked for now, AI-suggested in Phase 3)
8. My trail notes section
9. Fixed bottom actions bar

**Highlight & Annotation System:**

Interaction flow:
1. User selects text in content area
2. Colour picker appears above action bar (floating pill: Ochre | Green | Purple | Cancel)
3. User taps colour — text is highlighted inline
4. Optional: user taps highlighted text → annotation input appears
5. Annotation saved to `highlights` table

Highlights display:
- Section header: "Highlights & notes" (Playfair Display, 20px)
- Each highlight: quoted text on coloured background, annotation in italic below
- White card, subtle border

**Related Items ("Connected on your trail"):**
- Manual connection only in Phase 1 (no AI auto-suggestion yet)
- Section header: link icon (ochre) + "Connected on your trail"
- Each item: bucket colour vertical line + title
- Tappable to open that item's detail view
- "Connect" button opens a picker sheet — searchable list of existing items, tap to link, writes to `related_items` table

**My Trail Notes:**
- Section header with pencil icon (ochre)
- Ochre light textarea when editing
- Italic display when saved
- Placeholder: "No notes yet. Tap the pencil to add your thoughts."
- Saves to `personal_notes` field on blur

**Bottom Actions Bar:**
- Fixed, parchment background, border-top `1px solid #F0E9D8`
- Move: opens bucket selector sheet (to change bucket)
- Share: native Web Share API, falls back to copy link
- Snooze: opens snooze picker (Tomorrow · In 3 days · Next week) — sets `snoozed_until`, item disappears from feed until that date, reappears with an "It's time" indicator
- Archive: sets `archived = true`, removes from feed, shows undo toast ("Marked as done — Undo")

**Read Progress:**
- When user opens a detail view for the first time, set `opened_at = now()` in Supabase
- This powers the read progress dot on feed cards (started but not archived = in progress)
- Archived items = done. Not opened = unread. Opened but not archived = in progress.

---

### 3. Add Sheet

**Appearance:**
- Bottom sheet, slides up from bottom
- Backdrop: `rgba(0, 0, 0, 0.4)`
- Rounded top corners (20px)
- White/parchment background
- Max height 85vh, scrollable content

**Header:**
- Handle bar: 40px × 4px, centred, `#F0E9D8`
- Title: "Add to your trail" (Playfair Display, 24px)
- Close X (top-right, ink-mid)

**Tabs: Link | Note | Voice**
- Light gray container, active tab white, DM Sans 14px weight 500

**Link Tab:**
1. Paste input field (gray background, placeholder "Paste a link from anywhere...")
2. On paste: call AI summarisation endpoint
3. AI Summary card appears (forest green light background):
   - "AI Summary" label with sparkle icon
   - 3 bullet points
   - Loading skeleton while fetching
4. Bucket selector (see below)
5. "Add to trail" button (forest green, full-width)

**Note Tab:**
1. Textarea (6 rows, gray background)
2. Placeholder: "What's on your mind?"
3. Bucket selector
4. "Add to trail" button

**Voice Tab:**
1. Large circular record button (forest green, 72px)
2. Concentric pulse animation while recording
3. Instruction: "Tap to record — AI will transcribe and categorise"
4. After recording stops: transcription appears, editable
5. Bucket selector (AI suggests based on transcription)
6. "Add to trail" button

**Bucket Selector:**
- Label: "AI suggests — confirm or change" (when AI has suggested) or "Choose a bucket"
- 4 chips: Save | Think | Make | Do
- AI-suggested chip has a small "✓ suggested" badge
- User can tap any chip to override
- Selected chip gets bucket background colour

---

### 4. Auth Screen

- Magic link email login (Supabase auth)
- Minimal design: michi wordmark, single email input, "Send me a link" button
- Parchment background
- After link click: redirect to app, session established
- No password required

---

### 5. Archived & Snoozed Items

- Archived items: `archived = true` — hidden from feed permanently unless explicitly viewed
- Snoozed items: `snoozed_until` is set — hidden from feed until that date, then reappear with a subtle "Welcome back" ochre indicator on the card
- Undo toast appears for 5 seconds after archiving ("Marked as done — Undo")
- No dedicated archive screen in Phase 1 — items simply leave the active feed
- Snooze options: Tomorrow · In 3 days · Next week

---

## AI Integration

### Link Summarisation

**Endpoint:** POST `/api/ai.ts` with `{ action: "summarise", url }`  
**Trigger:** On URL paste in Link tab  
**Process:**
1. Fetch URL metadata (title, description, og:image) server-side inside the Vercel function
2. Send page content + URL to Claude (`claude-haiku-4-5-20251001`)
3. Return: `{ title, summary (3 bullets), suggestedBucket, imageUrl, source, readTimeMinutes }`

**Prompt template:**
```
You are helping a user save content to their personal knowledge feed.
Given this article/page content, return a JSON object with:
- title: a clean, concise title
- summary: exactly 3 bullet points (strings), each under 20 words, capturing the key ideas
- suggestedBucket: one of "save", "think", "make", "do" based on whether this is reference material, something to think about, something to build/create, or something to act on
- source: the publication or website name
- readTimeMinutes: estimated reading time as an integer (count words / 200, round to nearest minute, minimum 1)

Content: [PAGE_CONTENT]
URL: [URL]

Respond with valid JSON only.
```

### Note Categorisation

**Endpoint:** POST `/api/ai.ts` with `{ action: "categorise", text }`  
**Trigger:** When user submits a note  
**Process:** Send note text to Claude (`claude-haiku-4-5-20251001`), return `{ suggestedBucket }`

### Voice Transcription

**Primary:** Web Speech API (browser-native, no server call needed)  
**Fallback:** None — show "Voice notes require a supported browser" if `SpeechRecognition` unavailable  
**Post-transcription:** Call `categorise` action to suggest bucket from transcript

---

## User Flows

### Flow 1: Browse & Read

1. Open app → main feed (non-archived items, newest first)
2. See resurface banner if items older than 14 days exist
3. Filter by bucket (optional)
4. Tap card → detail view opens
5. Read content, select text to highlight
6. Choose highlight colour → text highlighted inline
7. Tap highlighted text → add annotation note
8. Write personal trail notes
9. Tap "Connected on your trail" item → navigate to it
10. Tap Archive → item leaves feed (undo available)
11. Close detail → return to feed

### Flow 2: Add Content (Link)

1. Tap FAB → Add Sheet opens
2. Link tab active by default
3. Paste URL → AI fetches summary (loading skeleton)
4. Review 3-bullet summary
5. Confirm or change AI-suggested bucket
6. Tap "Add to trail" → sheet closes, item appears at top of feed

### Flow 3: Add Content (Note)

1. Tap FAB → Add Sheet
2. Tap Note tab
3. Type thought, idea, task, or anything
4. AI suggests bucket (or user picks manually)
5. Tap "Add to trail"

### Flow 4: Add Content (Voice)

1. Tap FAB → Add Sheet → Voice tab
2. Tap record button
3. Speak thought
4. Tap stop → transcription appears
5. Edit transcription if needed
6. Confirm bucket
7. Tap "Add to trail"

### Flow 5: Resurface & Follow-Through

1. See banner: "3 things saved 2 weeks ago, ready to revisit?"
2. Tap banner → feed filters to those older items
3. Review each item
4. Move to "Do" bucket if actionable (via Move in actions bar)
5. Archive if no longer relevant
6. Add notes if new thoughts have emerged

---

## Copy Voice

Explorer-journal language throughout. Every string should feel like it belongs in a field journal, not a generic productivity app.

| ❌ Generic | ✅ Michi |
|-----------|---------|
| "Feed" | "Trail" |
| "Add item" | "Add to your trail" |
| "Reminders" | "On your trail" |
| "Related articles" | "Connected on your trail" |
| "My notes" | "My trail notes" |
| "Archived" | "Marked as done" (toast) / "Archived" (state) |
| "Categories" | "Buckets" |
| "Save" (action) | "Add to trail" |
| "No items yet" | "No paths here yet" |
| "Snooze" | "Rest this for now" |
| "Snoozed item returned" | "Back on your trail" |
| "Quick wins" | "Quick wins" (keep — self-explanatory) |
| "6 min read" | "6 min read" (keep — clarity over journal voice here) |

---

## The Four Buckets

**Save** — Things to remember, references, inspiration  
Mindset: Preservation. Use for articles, quotes, resources.

**Think** — Ideas to explore, questions, concepts  
Mindset: Contemplation. Use for thought-provoking content, questions to sit with.

**Make** — Projects to build, creative work, tutorials  
Mindset: Creation. Use for how-to guides, creative inspiration, skills to develop.

**Do** — Actions to take, tasks, habits  
Mindset: Execution. Use for actionable items, to-buy lists, practices to start.

---

## Development Phases

### Phase 1 — The feed (build now)
- [ ] Supabase project setup + schema migration
- [ ] Auth (magic link)
- [ ] Main feed screen with filter pills including "Quick wins"
- [ ] Feed cards (link / note / voice variants)
- [ ] Read time estimate on link cards
- [ ] Read progress indicator (unread / in-progress / done)
- [ ] Resurface banner (unread items > 14 days old)
- [ ] Empty states per bucket
- [ ] Add Sheet: Link tab with AI summary + read time
- [ ] Add Sheet: Note tab
- [ ] Add Sheet: Voice tab with Web Speech API
- [ ] AI bucket suggestion (confirm/override)
- [ ] Detail view: full content display
- [ ] Detail view: mark as opened on first view
- [ ] Detail view: highlight & annotation system
- [ ] Detail view: my trail notes
- [ ] Detail view: related items (manual connection)
- [ ] Detail view: Move / Snooze / Share / Archive actions
- [ ] Snooze — hide item until chosen date, reappear with indicator
- [ ] Archive state (item leaves feed, undo toast)
- [ ] PWA manifest + Vercel deploy config

### Phase 2 — Follow-through
- Weekly digest (in-app + email via Supabase Edge Functions + Resend)
- "Turn into task" — convert any item to a Do item with checklist
- "Today's trail" view — 1–3 focused items
- Curriculum view grouped by bucket
- Gmail ingestion (items emailed to a Michi address)
- Snooze recurring cadence (e.g. "remind me every Monday")

### Phase 3 — Output & discovery layer
- AI auto-suggest related items
- Connections graph — visual map of your saved items, grouped by theme and bucket, showing emergent patterns in your thinking
- Turn clusters of saved content into essay/post outlines
- Connect Make items to publishing checklists
- Personal curriculum builder

### Phase 4 — Native app
- React Native conversion
- iOS App Store + Google Play submission
- Native share sheet (send links to Michi from any app)
- Push notifications (opt-in) including snooze alerts

---

## Out of Scope (Phase 1)

- Native platform integrations (Instagram, TikTok, X bookmarks) — API restrictions make these unreliable
- Push notifications — revisit in Phase 4
- Collaborative features — single-user only for now
- Search — icon present in nav, shows "coming soon" toast
- Tags beyond the four buckets
- Export / public sharing

---

## Success Metrics (Future)

**Engagement:**
- Items captured per week
- Daily active opens
- Return rate after resurface banner

**Follow-through:**
- Items moved from Save → Do
- Resurface banner click-through rate
- Items archived (signal of completion)
- Quick wins filter usage rate
- Snooze-to-complete rate (snoozed items that eventually get archived)

**Depth:**
- Highlights & annotations created per item
- Personal notes added
- Related items connected

---

## Design Philosophy

**Warm but Modern:** Avoid cold grays and stark whites. Parchment background, ochre accents, forest green actions. Earth tones without being rustic.

**Tactile but Fast:** Visual weight and texture without slowness. Smooth sheet animations, instant feedback, no heavy loading states.

**Personal but Universal:** Unisex aesthetic, welcoming to all ages, professional yet approachable. This is your private journal — it should feel like yours.

**Journal but Digital:** Highlight colours like physical markers. Handwritten-feeling annotations. Explorer journal aesthetic. But: modern interaction patterns and speed.
