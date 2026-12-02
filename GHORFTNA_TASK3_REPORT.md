# Task 3 — Gameplay Data Cleanup & Fresh-Launch Verification

Date: 2026-12-02

Branch: `feature/loza-controller`

Scope: new video integration, two-song playback, gameplay-persistence audit, test-data cleanup, fresh first-launch verification, final validation.

## 1. New content integrated

### New video

- Source supplied by the user: `public/WhatsApp Video 2026-12-02 at 7.44.04 PM.mp4`.
- The file was moved (not deleted) to a stable content path:
  - `public/photos/video5.mp4`
- Poster extracted from the video at 2 seconds:
  - `public/photos/video5-poster.jpg`
- Added to `CINEMA_MEMORIES` in `data/memories.ts` as `video5`, caption `فيديو خامس`.
- Because both the room cinema and the desktop Videos app read `CINEMA_MEMORIES`, the new video appears in both.
- Metadata: 12.05 s, 720×1280, H.264/AAC, 4,082,792 bytes.

### Two songs

The Photos surface is the room's memories wall (`حيطة الذكريات`), implemented by `components/room/features/Gallery.tsx`. The two songs are now available there as a compact sequential player, and the existing record player (`RecordPlayer`, labelled `أغانينا`) still exposes the same tracks.

- `data/music.ts`: two tracks:
  - `ياللي معاك` — عمرو جابر — 169.68 s.
  - `إحساسي معاك` — رامي صبري — 212.05 s.
- `components/room/features/Gallery.tsx` (photo mode only): play/pause, previous/next, current track/artist, automatic advance on `ended`, and continued playback while browsing photos. The player is not rendered in cinema/video mode, so it cannot overlap the video's own audio.
- `components/room/features/RecordPlayer.tsx`: playlist, previous/next, track selection, automatic advance on `ended`, and continued playback across track changes.
- `data/hotspots.ts`: record label changed from singular `أغنيتنا` to plural `أغانينا`.
- `data/copy.ts` (record section only): plural note and a playlist-appropriate missing-file message.

The uncommitted desktop Photos app (part of the primary agent's computer feature) also received the same player during local verification. It is intentionally not part of this commit because the computer feature is outside Task 3's tracked scope; the room Photos player is the committed surface. Playback state is in-memory only and is not persisted.

## 2. Persistence audit

### Browser storage

| Mechanism | Key | What is stored | Test data found? | Action |
|---|---|---|---|---|
| Zustand `persist` (localStorage) | `ghurfatna-store` | `soundOn`, `achievements`, `introSeen`, `mode`, `scene`, `threeHintSeen`, `discoveries`, `collectibles`, `playerPose` | No default/test values in source; only created at runtime | Fresh profiles start with no key. Defaults are the intended first-time state. |
| localStorage | `ghurfatna-book-page` | Last open book page (2D book and desktop Book app) | No value in source | Preserved as user reading progress. Fresh profiles have no key. |
| localStorage | `ghurfatna-white-page` | The line the player writes behind the door | No value in source | Preserved as user-authored content. Fresh profiles have no key. |
| sessionStorage | — | None used by the game | — | No action. |
| IndexedDB | — | None used by the game | — | No action. |
| Cookie | `loza_session` | Gate authentication session (httpOnly) | Auth only, not gameplay | Preserved. |
| Save files | — | None | — | No action. |

Runtime check on an isolated profile:

- Before the intro: `localStorage = []`, `sessionStorage = []`, `indexedDB = []`, no readable cookies.
- After the intro: `localStorage = ["ghurfatna-store"]`; still no `sessionStorage` or `IndexedDB`.
- The created store contained the fresh defaults only:
  - `achievements: []`
  - `discoveries: []`
  - `collectibles: []`
  - `playerPose: null`
  - `mode: "night"`
  - `scene: "2d"`
  - `soundOn: true`
  - `threeHintSeen: false`
  - `introSeen: true` (set only after the intro CTA)

### Supabase / server persistence

- `supabase/schema.sql` defines `letters`, `guestbook`, `wishes`, `achievements`, `quiz_runs`, `drawings`, `white_page`, and `gate_attempts`.
- `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are empty in `.env.local`, so Supabase is not configured and `isSupabaseConfigured` is false.
- The frontend does not call the achievements/wishes/guestbook/drawings APIs; the only API fetch in the app is `/api/letters`, which serves static `data/letters.ts` content.
- Therefore there are no Supabase rows to inspect or delete in this environment. No schema, migration, or table was modified.
- If Supabase is configured later, `wishes`, `guestbook`, `drawings`, and `white_page` must be treated as user-authored content and must not be broadly deleted.

### Non-persistence / test-only paths

- `scripts/test/harness.mjs` seeds `ghurfatna-store` inside ephemeral Puppeteer profiles. It is test tooling, not shipped runtime data.
- `?debug=1` only toggles a read-only debug overlay; it does not persist state.
- Audio playback state in `Gallery` and `PhotosApp` (selected track, play/pause) is in-memory React state only. It is not written to localStorage/sessionStorage/IndexedDB, and unmounting the component pauses the audio.
- `app/character-lab` is a development route and does not write gameplay state.
- `tsconfig.tsbuildinfo`, `.next`, and test screenshots are build/test artifacts, not gameplay data.

## 3. Reset / cleanup performed

- No source-baked test progress was found. The app's defaults already represent a never-played first launch.
- No Supabase data was deleted because Supabase is not configured and no remote records exist.
- Fresh-state verification used a new isolated Puppeteer browser profile. That profile was closed after the test, so its localStorage/IndexedDB data was discarded automatically.
- I did not clear another user's or the primary agent's browser profile. No real session was destroyed.
- The new video was moved, not copied/deleted; all original photos, videos, songs, book pages, models, letters, auth configuration, and schema were preserved.
- `ghurfatna-book-page` and `ghurfatna-white-page` were deliberately left alone because they represent reading position and user-authored content, not test-generated gameplay flags.
- The project's existing Help → Reset action (`resetProgress`) remains available for a player who explicitly wants to reset gameplay progress. It does not delete the door message or the saved book page.

## 4. Fresh first-launch verification

Executed with an isolated headless Chrome profile against the already-running dev server on `http://localhost:3000`. The gate was bypassed with the existing `loza_session` cookie so the room state could be inspected without guessing the gate password.

Result: **49/49 checks passed**.

Key evidence:

- No `ghurfatna-store` before the intro.
- Intro dialog `أهلًا يا لوزة` is visible, with CTA `يلا نبدأ 🤍`.
- After the CTA, the persisted state has zero achievements, zero discoveries, zero collectibles, no saved pose, night mode, 2D scene, sound on, and no 3D hint seen.
- The 2D room exposes the book, memories wall, cinema, mailbox, record player, window, computer, games shelf, and door.
- Record player lists exactly two songs with correct titles/artists. First track plays, then automatically advances to the second while staying in the playing state.
- Room Photos (`حيطة الذكريات`) displays the two-song player. The first track plays, automatically advances to the second, and remains playing; the now-playing label updates to `إحساسي معاك — رامي صبري`.
- Cinema lists five videos. The new fifth video loads with its poster, 12.05 s duration, 720×1280 dimensions, and no media error.
- Desktop opens after sitting at the computer. Desktop Videos lists five videos and plays the new fifth video. Desktop Photos (including the same sequential player in the uncommitted desktop feature) and Book still open without runtime errors.
- No page errors were recorded on the fresh page or the desktop page.

Evidence files (audit-only, not part of the commit):

- `GHORFTNA_INDEPENDENT_AUDIT/task3-results.json`
- `GHORFTNA_INDEPENDENT_AUDIT/storage-audit.json`

## 5. Validation

| Check | Result |
|---|---|
| `npx tsc --noEmit --incremental false` | Passed (exit 0). |
| `git diff --check` | No whitespace errors. |
| Targeted fresh/video/song/Photos/desktop test | 49/49 passed. |
| `npm run build` | Passed in an isolated archive of the exact staged tree (Next.js 15.5.27; compiled successfully, 14/14 static pages). The primary agent's running `.next` was not touched. |
| Official `scripts/test/*.mjs` suites | Not run: they write into `scripts/test/shots/`, which belongs to the primary agent. The targeted test covered the changed surfaces. |
| Mobile/touch and physical audio output | Not exercised in this task. |
| Gate password entry | Not exercised; the existing session cookie was used to avoid guessing credentials. |
| Supabase remote checks | Not applicable; Supabase is unconfigured. |

## 6. Files committed for this task

- `data/memories.ts`
- `public/photos/video5.mp4`
- `public/photos/video5-poster.jpg`
- `data/music.ts`
- `public/music/Albumaty.Com_amrw_gabr_yally_maak_.mp3`
- `public/music/Albumaty.Com_ramy_sbri_ehsasy_maak.mp3`
- `components/room/features/RecordPlayer.tsx`
- `components/room/features/Gallery.tsx` (photo-mode music player hunk only)
- `data/hotspots.ts`
- `data/copy.ts` (record section hunk only)
- `GHORFTNA_TASK3_REPORT.md`

Deliberately excluded from the commit:

- `GHORFTNA_INDEPENDENT_AUDIT/` (audit evidence and scripts)
- `scripts/test/` and test screenshots
- The primary agent's unrelated uncommitted features (computer, quests, 3D controller, models, package changes, other docs)
- The desktop `PhotosApp.tsx` music player, because that app belongs to the uncommitted computer feature; the committed Photos surface is the room memories wall
- Supabase schema/migrations, auth config, and original gift assets

## 7. Ambiguous data deliberately left untouched

- `ghurfatna-white-page`: user-authored door message.
- `ghurfatna-book-page`: user reading position.
- `loza_session`: authentication cookie.
- The gate's `first_login` and `opened_gate` achievements are intentional onboarding markers, not test-generated progress. The fresh-room verification bypassed the gate with the existing session cookie, so it observed zero achievements; a real first login will intentionally record those two.
- Any Supabase records that may exist in a future configured environment.
- Test screenshots and scripts under `scripts/test/`.
- The primary agent's browser profile/session.
- `data/kokaMessage.ts`: intentional placeholder content, not test data.
