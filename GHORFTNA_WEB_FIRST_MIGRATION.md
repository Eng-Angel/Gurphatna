# GHORFTNA — Web-First Migration Report

**Date:** 1 December 2026
**Branch:** `feature/loza-controller` (web project: `ghurfatna`)
**Scope:** Move the playable game from Godot to the Next.js + React Three Fiber project, and rebuild character movement, animation, camera and mobile controls there.

---

## 1. Migration status

**The web project is now the game.** Godot is demoted to a supporting tool: nothing in this delivery requires the Godot editor running (its MCP bridge was disconnected throughout and was not needed).

| Area | Status |
| --- | --- |
| Playable game | Web project (Next.js 15 + R3F), route `/` |
| Godot project | Untouched — no commits, no file edits needed for this work |
| Pre-existing user work | Preserved as-is (no reset, no revert, no deletion) |
| Production build | **Passing** — `next build`, 15 routes |
| TypeScript | **Clean** — `tsc --noEmit` exits 0 |
| Console errors | None in any exercised flow |

Nothing was restarted from scratch and no existing feature was removed. The one structural change to the app surface is that a temporary diagnostic route was promoted to a deliberate, documented dev tool: `app/character-lab` (previously `app/probe-tmp`).

### What was actually blocking the build

The project carried three unimported WIP files from an earlier redesign attempt (`components/room/environment/*`) with 17 type errors. They were not mine and not reachable from any page, but they failed `next build` type-checking. They have been **kept and repaired**, not deleted or excluded from checking:

- added the three missing materials (`ink`, `roseDeep`, `sageDeep`) the components referenced,
- annotated tuple coordinate arrays that `noUncheckedIndexedAccess` widened to `number | undefined`,
- added the missing `h` to the rug field rect, and fallbacks where palette lookups could return `undefined`.

---

## 2. Architecture

The pipeline is one-directional, which is what keeps animation from fighting movement:

```
keyboard/mouse ─┐
virtual joystick ├→ input intent → world direction → velocity → collision resolve → position
touch camera ───┘                                        │
                                                         ├→ orientation (from real velocity)
                                                         └→ speed → animation state → mixer
                                                                         camera follows position only
```

| Concern | Owner | File |
| --- | --- | --- |
| Input → intent | `LozaController` | `components/room/LozaController.tsx` |
| Velocity + collision | `LozaController` + `world.ts` | `components/room/game/world.ts` |
| Skeleton + skin weights | runtime rig | `lib/character/rig.ts` |
| Clips | procedural authoring | `lib/character/clips.ts` |
| Mixer, crossfades, one-shots | animation driver | `lib/character/animation.ts` |
| Per-frame bone posing | `animateCharacters` | `components/room/game/CharacterAnimator.ts` |
| Camera | `CameraRig` / `LookControls` | `components/room/Room3D.tsx` |

**The separation that matters:** the character *node's* `rotation.y` belongs to the controller (navigation only). The animator never writes to it — the lying roll and body lift live on `rotation.z` and `position.y`. Movement logic therefore cannot overwrite an animation transform, and an animation cannot steer the character.

---

## 3. Rigging and animation

The GLB assets genuinely have **0 skins, 0 bones, 0 animations** — Loza and Koka are each a single 400k-triangle Tripo primitive. Blender is not installed in this environment, so authoring a rig offline was not possible.

**The rig is therefore built at runtime, in TypeScript, on the unmodified meshes** (`lib/character/rig.ts`):

- 19 bones: hips, spine, chest, neck, head; shoulder / upperArm / lowerArm / hand ×2; upperLeg / lowerLeg / foot ×2.
- Weights come from **geodesic distance on the mesh surface**, not straight-line distance: vertices are welded into a CSR adjacency graph, each bone's segment is seeded with the nearest surface band, and a bounded Dijkstra propagates along the surface. Straight-line weighting is what makes a resting hand grab the thigh next to it; surface distance stops most of that.
- Top 4 influences per vertex, normalised.
- Cost: ~1.15 s for Loza, 0.76–1.01 s for Koka, paid once at load alongside the existing GLB parse.

**Identity is fully preserved:** geometry, UVs and textures are untouched, and both characters are the original models. No stand-in characters were introduced, and no rigid whole-body fake rig was used — the skeleton genuinely bends limbs.

Thirteen clips are authored procedurally as sampled functions of normalised time: `idle, walk, run, sit, sleep, wave, punch, kiss, hug, interact, jump, land, recoil`. Locomotion speed drives playback rate so the walk and run cycles stay planted at both speeds.

### The honest limitation

These are fused scan meshes with **no edge loops at the joints**, and in the source model the hands rest against the thighs, so hand and thigh surfaces are *literally welded together*. Two consequences:

1. Joints cannot be bent far. A true 90° sit shreds the jeans into visible shards. Sitting and lying poses are therefore authored at shallow angles (perched sit, straight-legged sleep) that read correctly and survive skinning.
2. A large arm bend drags a little thigh geometry with it, because no distance metric can separate two surfaces that occupy the same space. Arcs in the lying pose are kept small for this reason.

Locomotion — walking, running, turning, idle breathing, gestures — is where the rig is strong, and that is the dominant state of play. A proper fix is retopology plus hand weighting in Blender, which needs the asset pipeline, not more code.

---

## 4. Controller and camera

**Movement** uses exponential acceleration rather than instant velocity, so starts and stops have weight:

- `ACCEL_LAMBDA = 11`, `DECEL_LAMBDA = 15`
- walk `1.55` m/s, run `2.95` m/s, diagonal input normalised
- orientation is taken from *actual* velocity after collision resolution, so walking into furniture turns the character into the slide instead of spinning in place
- no rotation at all while idle

**Camera** (third person): orbit by drag, wheel zoom clamped `0.5–1.35`, collision-driven boom shortening, smoothing, and a sit-specific lift so the chair back stops occluding the character. First person toggles on `V` with a 0.28 s eased transition that does not teleport the character. First and third person share one controller and one physics body.

**Mobile** is a separate input path, not desktop reuse: a virtual stick with a `0.16` dead zone and rescaling outside it (so a small thumb push is gentle, a big one runs), an independent touch area for the camera so the two thumbs never fight, and dedicated action buttons.

---

## 5. Verification

All suites drive a real headless Chrome against the running dev server, with hardware GPU (`--use-angle=d3d11`) and **frame-based** waits — wall-clock waits are meaningless because the simulation clamps `delta`.

| Suite | Result | What it covers |
| --- | --- | --- |
| `scripts/test/gameplay.mjs` | **28/28** | all 8 directions, diagonal normalisation, acceleration ramp, deceleration to idle, facing, no idle spin, camera orbit does not move the character, camera-relative movement after orbiting, wheel zoom, FP/TP toggle without teleport, FP movement, jump + land, no console/page/network errors |
| `scripts/test/interactions.mjs` | **10/10** | chair anchor, stand up, `E` opens the modal, `Escape` closes, bed anchor, wake, camera keeps safe distance (`2.49`) and stays inside the room |
| `scripts/test/mobile.mjs` | **8/8** | canvas on a 390×844 touch viewport, joystick presence, joystick drag moves the character and reaches run speed, release settles to `speed = 0`, camera drag orbits, camera drag does not move the character, no errors |
| `scripts/test/features.mjs` | **20/20** | all nine personalised overlays open with Arabic RTL content and close on `Escape` |
| `scripts/test/perf.mjs` | measured | frame rate + render stats |

Feature preservation was checked by exercising every overlay module (book, memories, cinema, mailbox, record, window, computer, games shelf, door) rather than by trusting a diff — all still mount, render RTL and close cleanly. Note that the `F01–F76` numbering lives in the Godot design documents and does not map one-to-one onto this codebase, so preservation was verified by feature module, not by walking that agenda.

---

## 6. Performance

| Viewport | Frame rate | Triangles | Draw calls | Textures |
| --- | --- | --- | --- | --- |
| 1280×800 desktop | ~60 fps | 880,910 | 134 | 26 |
| 390×844 phone-sized | ~60 fps | 854,462 | 66 | 26 |

Measured on an NVIDIA RTX A2000 via D3D11, vsync-capped at 60 in both cases — so these numbers say "comfortably above 60", not "exactly 60".

**This is not an Android measurement.** The phone-sized run uses the same desktop GPU with an emulated viewport and touch input. It proves the layout and touch controls work; it says nothing about an Adreno/Mali chip.

The real risk for phones is the triangle count: 800k of the 880k triangles are the two characters. Combined with a ~1.1 s rigging cost at load, a mid-range Android device will need decimation (or a lower-detail character path) before "runs well on realistic hardware" can be claimed.

---

## 7. Known issues

1. **Deep joint bends tear the mesh.** Root cause is the asset (fused shell, no edge loops), not the rig. Mitigated by authoring shallow sit/sleep poses. Needs Blender retopo for a true fix.
2. **Hand–thigh fusion** drags a small patch of thigh geometry at large arm angles. Same root cause.
3. **~800k triangles of character geometry** — the dominant mobile risk.
4. **~1.1 s rigging at load** on top of GLB parse. Cached after first load, but it is a visible first-run cost.
5. **Android is unverified on real hardware.** Emulated touch/layout only.
6. `components/room/environment/*` is type-clean and buildable but still **imported nowhere** — abandoned WIP that now compiles instead of blocking the build.
7. `app/character-lab` is a developer-only inspection route that ships in the bundle. It is not reachable from the game UI, but it is part of the build.

---

## 8. Remaining work

1. **Decimate the characters** (400k → ~60–80k triangles) or add a mobile LOD path — the prerequisite for real phone performance.
2. **Test on a physical Android device**, and record actual frame times there.
3. **Retopologise + hand-weight in Blender** for a proper sit/sleep and full-range arms. This is the only route to fixing issues 1 and 2 rather than working around them.
4. **Precompute rig weights offline** and ship them (or a decimated pre-rigged asset) to remove the ~1.1 s load cost.
5. Decide whether `app/character-lab` stays in production or moves behind a dev-only guard.
