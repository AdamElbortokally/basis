# Illustration data guide

How to fill the `illustration` block of a phone file so the drawing matches the real phone. Read `docs/ILLUSTRATION-AUDIT-2026-11.md` for why this exists.

## The rule

The drawing is **original SVG**. You may *look at* the brand's official product page (your own browser tab) to see the layout, then describe what you saw in numbers. You must never trace, embed, download, screenshot into the repo, or copy any manufacturer or press image. Every drawn layout fact carries a proof: the official page URL, the date, the method (`"visual"` or `"text"`), and for `"visual"` a `seen` sentence naming what you saw.

Anything you cannot see stays out of the data. Missing fields are drawn neutral (grey, dashed placeholder, no cutout), never guessed.

## Schema (in `lib/types.ts`)

All sizes are fractions: x, w, r and x-offsets of the **back's width**; y, h and y-offsets of the back's **height**. Lens and extra positions are fractions of the **module box** (they may sit outside it, -0.5 to 1.5).

| Field | Meaning |
|---|---|
| `camera` | A named preset (`"generic"` = dashed placeholder, `"island-3"`, `"pill-vertical"`, ...). Use either this or `rear`. |
| `rear.shape` | `rounded-rect`, `circle`, `pill`, `bar` (full-width band), `none` (no raised plate; the box is only a frame of reference) |
| `rear.anchor`, `dx`, `dy` | `top-left` / `top-center` / `top-right`; dx moves toward the centre (top-center: positive = right), dy moves down |
| `rear.w`, `h` | Module size. `radius`: corner radius of a rounded-rect as a fraction of its shorter side |
| `rear.glass` | Optional darker window inside the module (`x,y,w,h` of the module box) |
| `rear.lenses[]` | `{x, y, r, ring}`: centre in the module box, outer radius as a fraction of back width (big about 0.10 to 0.14, small about 0.05), `ring` = `single` / `double` / `bare`. Count must equal `lenses` |
| `rear.extras[]` | `{kind, x, y, r}`: `flash`, `sensor`, `lidar`, `mic`, `laser-af` |
| `front` | `{style, x, w, h}`: `punch-hole`, `pill`, `island`, `notch`, `under-display` (none visible); x = centre as a fraction of screen width |
| `body` | `radius`, `bezel` (fractions of back width), `edge` (`flat`/`curved`), `finish` (`matte`/`glossy`/`glass`/`transparent`), `keys[]` `{side, y, len}` (side as you hold the phone facing the screen) |
| `cover` | Foldables: `{face, x, y, w, h, radius, front}` of the outer screen on the closed phone (`face: "back"` for a flip; `"front"` draws a book fold's closed phone from its cover side) |
| `form`, `dims`, `folded` | As before: `bar` / `fold` / `flip`, official size, folded size |
| `verified.layout` | Proof for `camera`/`rear`/`cover`. `rear` and `cover` require `method: "visual"` |
| `verified.front` | Proof for `front` |
| `verified.body` | Proof for anything in `body` |

A proof is `{ url, checked: "YYYY-MM-DD", method: "visual", seen: "..." }`. The URL must be https, on the brand's own domain, and listed in the phone's `sources` (add the product page as a `verified` source with a note that it was used only for the drawing's layout). `seen` must be a real description (25+ characters).

Validation (`npm run validate`) checks all of this, plus ranges (no lens r of 0.9), lens count equal to the spec, `verified: null` meaning fully neutral, and dimensions appearing in the spec rows. Never weaken a rule to get a build through; fix the data.

## Visual-check procedure

1. Open the brand's official product page in **your own browser tab** (the layout page, not a retailer or GSMArena). Use the colour the data names when the page lets you pick.
2. Find pictures of the **back** (module), the **front** (cutout, bezel), and the **side** (keys). Product heroes, "design" and "colours" sections work. Zoom in.
3. Write down facts in words first: shape of the module, where it sits, how many lens rings and their relative sizes, where the flash and sensors are, front cutout and where, key positions, how rounded the corners are.
4. Convert to fractions. Pictures are often shot at an angle, so widths look narrower than real (compare height to width against the official dimensions and correct). Say in `note` that values are estimated by eye.
5. If the picture shows more or fewer camera windows than the spec's camera count, say so in `note` and draw the spec's count (the others are `extras`).
6. Record the page URL, today's date and `seen`. Never download or save the pictures.
7. If the page does not load, shows an error, or the picture is too small or ambiguous to tell, leave that field out. Do not substitute memory or other sites' pictures.

## Worked examples

**1. Pixel 10 Pro (wide pill with a visor).**
```ts
rear: {
  shape: "pill", anchor: "top-center", dx: 0, dy: 0.11, w: 0.98, h: 0.21, radius: 0.5,
  glass: { x: 0.05, y: 0.04, w: 0.7, h: 0.88, radius: 0.5 },
  lenses: [{ x: 0.17, y: 0.5, r: 0.05, ring: "bare" }, { x: 0.4, y: 0.5, r: 0.06, ring: "bare" }, { x: 0.6, y: 0.5, r: 0.05, ring: "bare" }],
  extras: [{ kind: "flash", x: 0.92, y: 0.32, r: 0.045 }, { kind: "sensor", x: 0.88, y: 0.72, r: 0.04 }],
},
body: { radius: 0.15, keys: [{ side: "right", y: 0.33, len: 0.04 }, { side: "right", y: 0.45, len: 0.1 }] },
```

**2. Galaxy S26 Ultra (pill with stacked lenses, extras outside it).**
```ts
rear: {
  shape: "pill", anchor: "top-left", dx: 0.096, dy: 0.03, w: 0.245, h: 0.347,
  lenses: [{ x: 0.54, y: 0.16, r: 0.101, ring: "double" }, { x: 0.54, y: 0.49, r: 0.101, ring: "double" }, { x: 0.54, y: 0.82, r: 0.101, ring: "double" }, { x: 1.29, y: 0.2, r: 0.053 }],
  extras: [{ kind: "flash", x: 1.26, y: 0.36, r: 0.018 }, { kind: "sensor", x: 1.29, y: 0.51, r: 0.053 }],
},
front: { style: "punch-hole", x: 0.5, w: 0.05 },
body: { radius: 0.07, bezel: 0.025, edge: "flat" },
```

**3. Galaxy Z Flip8 (flip; lenses float on a cover screen).**
```ts
form: "flip", dims: {...}, folded: {...},
rear: { shape: "none", anchor: "top-left", dx: 0, dy: 0, w: 1, h: 0.25,
  lenses: [{ x: 0.13, y: 0.4, r: 0.095, ring: "double" }, { x: 0.31, y: 0.4, r: 0.095, ring: "double" }],
  extras: [{ kind: "flash", x: 0.47, y: 0.48, r: 0.025 }] },
cover: { face: "back", x: 0.03, y: 0.02, w: 0.94, h: 0.96, radius: 0.07 },
body: { radius: 0.08, bezel: 0.02, edge: "flat" },
```
Each has `verified.layout` (and `front` / `body` where drawn) like:
```ts
layout: { url: "https://www.samsung.com/us/smartphones/galaxy-s26-ultra/", checked: "2026-11-05", method: "visual",
  seen: "Back view: a tall raised pill outline at the top left holding three large lenses stacked in a column; two smaller round windows to its right with a small flash dot between them." },
```

## Checklist for each phone

- [ ] Official product page opened in my own tab; colour matches the `colour` in the data.
- [ ] Back, front and side pictures looked at; nothing saved, traced or copied.
- [ ] Product page added to `sources` (verified, note says "drawing layout only").
- [ ] `rear` (or a preset with a proof) with lens count equal to the spec; extras for the rest.
- [ ] `front` only if the cutout was clearly seen; `verified.front` present.
- [ ] `body` only for what was seen (radius, bezel, edge, finish, keys); `verified.body` present.
- [ ] Foldable: `form`, `dims`, `folded`, `cover` with `face`.
- [ ] Every proof: official https URL, `checked` as today's date, `method: "visual"`, a real `seen`.
- [ ] `note` says what was estimated by eye and what was not seen.
- [ ] Preview at the phone page, a library card (84x112) and `/ar/`; compare with the official picture side by side.
- [ ] `npm run validate`, `npm run build` pass; add Arabic only if new UI strings were added (none are needed for data).
- [ ] Update `docs/ILLUSTRATION-AUDIT-2026-11.md` row for the phone.
