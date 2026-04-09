# Changelog

## [Unreleased] — Phase 1 review pass (2026-04-08)

### Security
- **SSRF prevention** — `api/ai.ts` now validates all URLs through `isSafeUrl()` before fetching, blocking loopback, link-local, and RFC-1918 private ranges (`localhost`, `127.*`, `10.*`, `192.168.*`, `172.16-31.*`, `169.254.*`)
- **API auth** — Added shared-secret check (`INTERNAL_API_SECRET` / `VITE_INTERNAL_API_SECRET`) between the client and `/api/ai.ts`. Skipped gracefully if the variable is unset (local dev without `vercel dev`)
- **JSON parse guard** — `safeJsonParse()` wraps all `JSON.parse` calls in `api/ai.ts`; returns `null` on failure and responds `502` rather than throwing unhandled exceptions

### Performance
- **Module-level Anthropic client** — `new Anthropic(...)` is now hoisted to module scope in `api/ai.ts`, reused across warm Vercel invocations instead of constructed per-request
- **Code-split heavy routes** — `DetailView` and `AddSheet` are now loaded via `React.lazy()` + `Suspense`, removing them from the initial JS bundle
- **Memoised highlight segments** — `applyHighlights()` result in `DetailView` is wrapped in `useMemo`, avoiding recomputation on unrelated re-renders

### Bug fixes
- **Archive undo was a no-op** — `ActionsBar` `handleUndo` now calls `useUnarchiveItem` properly; navigation is delayed 5 seconds via `useRef` timer so the toast is visible long enough to act on
- **Search `alert()`** — Replaced `window.alert(NAV_SEARCH_COMING_SOON)` in `FeedScreen` with an inline dark toast (auto-dismisses after 2.5 s)

### Code quality
- **Shared `rowToFeedItem`** — Extracted to `src/lib/transforms.ts`; both `useItems.ts` and `useItem.ts` now import from there, eliminating duplication
- **Copy coverage** — Added `VOICE_RECORDING` constant to `copy.ts`; `VoiceTab` no longer contains hardcoded strings
- **Locale-aware speech** — `recognition.lang` now uses `navigator.language` with `'en-US'` as fallback instead of hardcoded `'en-US'`
- **`.env.example`** — Documents `INTERNAL_API_SECRET` and `VITE_INTERNAL_API_SECRET`
