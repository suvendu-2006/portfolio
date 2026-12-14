# PLAN — Pen-written intro ("Hello" → "Namaste", Apple boot style)

> **This plan is IMPLEMENTED in the repo** (`components/preloader.tsx` +
> `data/intro-strokes.ts` + `tools/generate-intro-strokes.mjs`). This document is
> the spec of record: it explains the user's requirements verbatim, the
> architecture, every constant, and the acceptance checklist. Any agent can
> re-verify, re-tune, or regenerate the assets from it.

---

## 1. The requirement — verbatim from the user

> 1. First page: black screen, pure black screen.
> 2. A dot appears.
> 3. The dot goes above. It's a little bit high. You have to adjust that dot
>    according to the text size.
> 4. The dot goes upward.
> 5. From the dot "Hello" is written: H, then E, L, L, O.
> 6. Another page appears.
> 7. After "Hello" "Namaste" appears.
>
> When I boot any Apple device, all individual words from a complete word are
> written separately. When you boot the device, "Welcome" appears, then W,
> then E, and so on. I need exactly this style. All words should be written
> continuously not preloaded.

Additional locked visual & motion requirements:
- **Colored rainbow ink stroke** (`#ff5e7e → #ff9f43 → #ffd166 → #5fbdaa → #38bdf8 → #818cf8`) with **no ambient background glow / halo** behind the text on pure `#000000` black.
- **Exact Apple Macintosh Skeletal proportions & consistency** across both `"hello"` and `"namaste"` (bold chunky ~26% x-height monoline `strokeW = 16.0`, `~10.5°` forward slant, `x-height = 62` (`y = 98..160`), compact ascenders `~1.87×` x-height (`ascender = 45`) on `h`/`l`, signature low-left diagonal `h` entry, continuous clockwise `o` with Apple wave flick, `~38`-unit leg rhythm in `n`/`m`, matching `a1`/`a2`, plump `s`, compact un-looped spiked `t` (`~1.5×` x-height) matching `Macintosh Skeletal`, shared `e`).
- **Real cursive flow**: `"hello"` writes in **1 continuous unbroken stroke** (`0` pen lifts), `"namaste"` writes in **2 motions** (`1` continuous word body `n → a → m → a → s → t → e`, lifting **only** for the thick slightly bowed `t` crossbar written left-to-right at x-height last).
- **Fluid 60/120fps motion**: exact De Casteljau cubic Bézier rendering with curvature-modulated pen dynamics (`Two-Thirds Power Law` slowdown at tight bowls & turnarounds) inside an atomic HiDPI Retina `<canvas>` pass so ink and white tip dot stay 100% locked.

## 2. Requirement → implementation mapping

| # | User's step | Implementation |
| --- | --- | --- |
| 1 | Pure black screen | Stage `div` = `fixed inset-0 z-[120] grid place-items-center bg-black` + `<canvas>` filled with `#000000` (pure black in **both themes**, zero ambient glow) |
| 2 | A dot appears | White pen dot (`r = coreR * 1.48` subtle `rgba(255,255,255,0.22)` edge + `r = word.strokeW * 0.5 + 0.15 = 8.15` `#ffffff` core) fades in smoothly at centre over `T.dotIn` ms |
| 3 | Dot goes above / adjust to text size | Dot arches smoothly along a cubic Bézier to the first stroke's start (`first.startX, first.startY`), derived from real stroke geometry |
| 4 | Dot glides smoothly into writing | Unified `rAF` timeline (`T.rise` + `first.durMs`) transitions straight into the initial word stroke with clamped `dt` deltas and 2 warmup frames at mount |
| 5 | "Hello" written continuously | Single unbroken rainbow cursive motion rendered via exact De Casteljau cubic Béziers + pre-baked curvature LUT, led atomically by the white pen dot |
| 6 | Another page appears | Completed `"hello"` and dot fade smoothly (`T.clear1`), followed by a pure `#000` black beat (`T.swap`), then the dot re-appears at centre |
| 7 | "Namaste" appears | Word body writes continuously (`n → a → m → a → s → t → e`), pen hops gently (`sin(πp) * -12` arc lift) to draw the `t` crossbar last, holds (`T.hold2`), fades dot (`T.dotOut`), dissolves (`T.fade`) into Hero |

## 3. The stroke data (`tools/generate-intro-strokes.mjs` → `data/intro-strokes.ts`)

Instead of bitmap skeletonization (which introduces Y-pinch funnels and inconsistent glyph widths across `h/l/t`, `a`, `s`, and `o`) or bundling proprietary `.otf` font files, `tools/generate-intro-strokes.mjs` generates unified **Macintosh Skeletal-proportioned monoline cursive splines** from original parametric glyph templates:

- **Shared metrics**: `strokeW = 16.0`, `ascender = 45`, `x-height = 62` (`y = 98..160`), `t` stem height = `70` (bar `97`), `slant ≈ 10.5°`, `~38`-unit leg rhythm in `n`/`m`.
- **Spline pipeline**: Centripetal Catmull–Rom (`alpha = 0.5`) densification (`1.0` unit spacing) → Schneider cubic Bézier fitter (`err = 0.22`) stitched cleanly at span endpoints.
- **Output (`data/intro-strokes.ts`)**:
  - `HELLO_WORD`: **1 motion** (`w: 378, h: 139.1, baseline: 128.1, strokeW: 16`).
  - `NAMASTE_WORD`: **2 motions** (body + `t` bar last; `w: 596, h: 111.6, baseline: 98, strokeW: 16`).
- **Regeneration**: `node tools/generate-intro-strokes.mjs data/intro-strokes.ts`

## 4. Engine spec — `components/preloader.tsx`

### 4.1 Timeline constants

```ts
const T = {
  dotIn: 240,     // white pen dot breathes in at center
  rise: 460,      // C1 velocity-matched glide into first stroke start
  speed: 455,     // lush Apple-pace continuous cursive velocity (~12px/frame at 60Hz on big monitors)
  hopMin: 180,    // shortest pen-lift hop duration (e.g. up to "t" crossbar)
  hopMax: 270,    // longest pen-lift hop duration
  hopSpeed: 840,  // pen-lift hop velocity
  hold1: 320,     // pause after "hello" completes
  clear1: 280,    // smooth fade to pure black before page 2
  swap: 120,      // pure black beat before "namaste"
  hold2: 380,     // pause after "namaste" completes
  dotOut: 240,    // dot fades out smoothly before stage dissolve
  fade: 720,      // silky stage crossfade into hero on large screens
  failsafe: 20000 // safety cutoff so slower devices never truncate
};
```

### 4.2 Runtime architecture

- **Retina HiDPI `<canvas>` (`alpha: false`, `1.5 <= dpr <= 2`):** Displays responsively up to `1020px` (`min(84vw, 32vh aspect-scaled, 1020px)`), caching completed motions into an offscreen bitmap (`doneCanvas`), completed segments into `Path2D` prefixes, and the feathered halo radial gradient into a vector `CanvasGradient` (`cachedHaloGrad`) for zero shimmer on any monitor DPI.
- **Single Uninterrupted `rAF` Timeline + `C¹` Approach + Arc-Length Cusp Cushioning:** Runs a single wall-phase-locked `requestAnimationFrame` timeline (`dotIn → rise → stroke → hop → bar → hold → dissolve`) with off-frame Skia shader warm-up, `48` samples per cubic, seamless `b.segT * f` segment transitions, constant `1.0x` silky loop velocity paired with arc-length-invariant (`ARC_R = 14`, `SMOOTH_R = 22`) deceleration strictly on `>105°` hairpin cusps (`maxDeltaV ~ 1.0`), and a `C¹` tangent-matched launch into `"h"` and `"n"`.
- **Zero Cold-Load Contention:** Defers Hero `<video>` playback (`preload="metadata"` + `data-intro !== "pending"`) and pauses background `.comets` CSS animations while the black preloader curtain is active, guaranteeing smooth frame #1 timing even on cold loads.

### 4.3 Gate, Skip & Scroll Contract

- Sets `html[data-intro="pending"]` at mount and `html[data-intro="done"]` in `finish()` (`app/globals.css`, `components/hero.tsx`, `components/letter-matrix.tsx` listen for `"done"`).
- Strips hashes, resets `history.scrollRestoration = "manual"`, pins `scrollTo(0, 0)` while pending.
- `pointerdown`, `touchstart`, `keydown`, `wheel` (capture) trigger instant skip; Spacebar / scroll keys (`SCROLL_KEYS` + `SCROLL_CODES`) install a 200ms `onScrollKeyGuard` (`keydown`/`keypress`/`keyup`) + `snapTop` (`behavior: "instant"`) so skipping via `Space` never scrolls past `y = 0`.
- `prefers-reduced-motion: reduce` calls `finish()` immediately at mount.

## 5. Files

| File | Status |
| --- | --- |
| `tools/generate-intro-strokes.mjs` | implemented — unified Macintosh Skeletal-proportioned spline generator |
| `data/intro-strokes.ts` | generated — `HELLO_WORD` (1 motion) + `NAMASTE_WORD` (2 motions) |
| `components/preloader.tsx` | implemented — HiDPI De Casteljau Canvas stroke engine |
| `PLAN-pen-intro.md` | spec of record synced to current implementation |

## 6. Acceptance checklist

1. Reload → **pure `#000000` black screen**, zero ambient background glow.
2. White dot fades in cleanly at centre (`r = strokeW * 0.5 + 0.15 = 8.15` core), arcs onto `h`.
3. **"hello"** writes smoothly in **1 continuous rainbow stroke** (compact `h`/`l` loops, clockwise `o` with Apple wave flick), dot locked cleanly to tip with zero protruding ink ahead of it.
4. Fade to brief black beat → **"namaste"** writes in the exact same consistent chunky Macintosh Skeletal weight/slant/height (`a1 === a2`, plump `s`, compact un-looped spiked `t`, `e` matching `hello`) → pen hops gently to draw `t` crossbar last.
5. Dissolve into Hero (`html[data-intro="done"]`), `"S U V E N D U"` matrix & background sky video run smoothly, scroll unlocked cleanly at `y = 0`.
6. Pressing **Space** mid-intro skips straight to Hero **at `y = 0` (`0% scrolled`)**.
7. Dark & light themes both preserve `#000000` preloader + clean Hero theme switch; lint, typecheck, and build exit `0` with 0 console errors.
