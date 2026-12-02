# GHORFTNA — Virtual Computer Desktop

Last updated: 2 December 2026

A fictional operating system ("حوزومبول OS") that lives on a real monitor on the
room's desk. It is part of the existing game — not a separate page — and it
reuses the project's own photos, videos, book and terminal.

## 1. Physical computer

| Piece | Where |
| --- | --- |
| Desk, chair, mug, papers, lamp | already in the scanned room model |
| Monitor (bezel, stand, base, power LED, screen glow) | `components/room/game/ComputerDesk.tsx` |
| Keyboard + mouse + small mouse pad | `components/room/game/ComputerDesk.tsx` |
| Live screen texture (clock, state, brand) | drawn on a 2D canvas → `THREE.CanvasTexture`, refreshed twice a second |
| Screen geometry shared with the UI | `lib/computer/desk.ts` |

Desk anchor numbers come from the real model: desk top at `y = 0.8`, chair at
`z = -1.4`, screen centre at `(-1.15, 1.152, -2.185)` and 0.84 × 0.525 m — a
natural 0.68 m viewing distance from the chair.

**Exactly one computer.** The scanned room model ships its own `computer` node
(a white monitor, keyboard and mouse at `x ≈ -0.95`, offset from the chair).
`Room3D` hides that node by name on load, so only the interactive monitor and
the keyboard/mouse pair above remain — no second screen, no duplicated input
devices. Desk, chair, mug, papers, lamp and everything else stay untouched.

## 2. How the desktop gets onto the monitor

Three approaches were considered:

1. **HTML → texture** (html2canvas / foreignObject): Arabic shaping, video and
   hit-testing all become lossy or impossible.
2. **Render-to-texture in WebGL**: the whole window manager would have to be
   rewritten with three.js meshes and text sprites — no RTL, no video, no DOM
   accessibility.
3. **Projected DOM overlay** (chosen): the real React UI is a DOM element that
   is warped onto the monitor's projected quad with a CSS `matrix3d` homography,
   recomputed every frame in `components/computer/ScreenProjector.tsx`.

The third option keeps true text, RTL, real `<video>`, native scrolling, and
pointer/touch events — while still being stuck to the physical screen. On a
1280×800 window the UI lands at roughly 1143×714 px, i.e. ~0.89 scale, so text
stays crisp.

The projection math (`lib/computer/projection.ts`) solves an 8×8 system for the
homography from the four projected corners, then emits `matrix3d(...)`. Because
the camera in computer mode sits square-on to the screen, the quad is a clean
rectangle; the UI is faded in only after the frame has its first transform.

## 3. Camera, character and input

- Interacting with the desk chair (or the computer) emits the new `computer`
  command. `LozaController` anchors her to the chair, plays the existing sit
  clip, and only calls `onSeated` once she has settled (0.45 s).
- `CameraState.desk` switches the rig to the computer view: eye at Loza's seated
  eye height, 0.68 m from the screen, fov eased 62 → 46 (54 on mobile).
  Loza is hidden in that view so her head never blocks the monitor.
- While the desktop is open the game input is *off*: `controllable` is
  `interactive && !computerOpen`, so `useLozaKeyboard`, `LookControls`, the
  joystick and the HUD are all unmounted. Keyboard and mouse belong to the OS.
- `Escape` closes the front window; with no windows left it leaves the computer.
  The taskbar power button does the same. Closing restores the third-person
  camera behind Loza (`yaw = 0`) so she is framed at the desk, and movement
  wakes her from the anchor as before.
- The room chrome (top bar, "back to 2D") is hidden via
  `body[data-computer="open"]`, so the monitor is the only interface.

## 4. Window system

`lib/computer/windows.ts` — a small `useWindowManager` hook: open, close,
minimise, maximise/restore, focus with a z counter, move, resize. Windows are
clamped to the desktop area; drag/resize deltas are divided by the frame's
current scale so they behave identically at any window size.

`components/computer/DesktopWindow.tsx` renders the chrome (traffic lights,
title, eight resize handles) and drags/resizes with pointer capture. Buttons in
the title bar are excluded from the drag start, otherwise capture would swallow
their click.

Resizing works from all four edges and all four corners (`data-resize-dir` on
each handle). Each handle moves only its own edge, the left/top edges also shift
the window origin, and the result is clamped to the app's minimum size and to
the desktop area — so a window can never be dragged or resized out of reach.

## 5. Applications

Registered in `lib/computer/apps.tsx` — the single source of truth for icons,
taskbar entries, initial sizes and window content. Adding an app is one entry
plus one component that accepts `AppProps` (`lib/computer/appTypes.ts`).

| App | Content | Notes |
| --- | --- | --- |
| الصور | `data/memories.ts` (`MEMORIES`) | viewer, prev/next, thumbnails, fullscreen toggle, maximise |
| الفيديوهات | `data/memories.ts` (`CINEMA_MEMORIES`) | real `<video>`, native timeline/volume, loading + error states |
| الكتاب | `/book/page-01…20.webp` | fit-to-window page viewer with zoom (see below) |
| رسالة كوكا | `data/kokaMessage.ts` | envelope opening animation, configurable letter |
| حوزومبول | `data/terminal.ts` | the old terminal overlay, preserved as an app |

### Book viewer

Pages are A4 (1323 × 1871). The viewer measures its viewport with a
`ResizeObserver` and sizes the page in pixels: `fit = min((w − pad) / 1323,
(h − pad) / 1871)`, then `page = natural × fit × zoom`. Nothing relies on CSS
`max-height: 100%` inside an auto-sized grid track (which silently resolves to
`none` and lets the page overflow — that was why only part of the page used to
be visible).

- default state is **fit**: the whole page, aspect ratio intact, centred, never
  cropped or stretched;
- `−` / `+` zoom 1.25× per press, `ملاءمة` returns to fit at any time, `١:١` is
  actual pixels;
- when the zoomed page is larger than the window it lives in a scroll container,
  so the rest of the page is reachable instead of being clipped;
- page arrows, `←`/`→`, and swiping still work (swipe is ignored while the page
  is scrollable, so it never fights the scroll);
- everything re-fits automatically when the window is resized, maximised or
  restored.

### Koka's message

`data/kokaMessage.ts` ships with `status: "placeholder"` and **no invented
text**. The app shows a tasteful "لسه بتتكتب" state. When the real letter
arrives, fill `opening`, `paragraphs`, `closing`, `signature` (and optional
`ps`, `dateLabel`, English lines) and flip `status` to `"ready"` — nothing in
the desktop needs to change.

## 6. Mobile

The desktop UI is not projected onto the small monitor on narrow screens: at
390×844 the monitor would be a ~200 px sliver and unreadable. `useCompactViewport`
(≤ 720 px) switches to a full-screen desktop: icons in a top grid, one full-area
window at a time with a visible "رجوع", and the taskbar acting as a launcher.
The 3D camera stays on the normal third-person view behind it, so the room and
Loza remain present.

## 7. Tests

```bash
node scripts/test/computer.mjs          # 46 checks, desktop 1280×800
node scripts/test/computer-mobile.mjs   # 13 checks, touch 390×844
node scripts/test/computer-room.mjs     # screenshots of the physical monitor
node scripts/test/book.mjs              # 29 checks, book viewer + window resizing
VIEW_W=1024 VIEW_H=700 SHOT_TAG=-1024 node scripts/test/book.mjs   # same, smaller viewport
```

`book.mjs` measures the real page rectangle and asserts it sits inside the
viewport, keeps the 1871/1323 ratio, is centred, grows on zoom, becomes
scrollable rather than clipped, returns to fit, matches actual size, survives
edge/corner resizing and maximise/restore, and still flips pages in RTL — at
1280×800 and at 1024×700.

They drive the real game: approach the desk, sit, camera hand-off, every app,
dragging, resizing, maximise/restore, focus, minimise, RTL, video playback,
Escape, exit, and movement restored afterwards.
