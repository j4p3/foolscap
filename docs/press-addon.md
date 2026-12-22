# Press add-on

The reading-page vocabulary from the [press proofs](press/README.md), as classes any
Foolscap page can use. It is optional and sits on top of the kit.

```html
<link rel="stylesheet" href="foolscap.css">
<link rel="stylesheet" href="foolscap-press.css">
<script defer src="press/paper-voronoi.js"></script>  <!-- only for the paper ground -->
<script defer src="foolscap-press.js"></script>
```

`site/press.html` is the live specimen. `foolscap-press.js` initialises everything on
`DOMContentLoaded`; call `fcPress.scan(root)` after inserting markup later.

## Components

| Class / hook | What it is | Use |
|---|---|---|
| `.fc-paper` | Fixed, drifting Voronoi ground in four shades of the page colour | One empty `<div>` at the top of `<body>`. Keep the page colour on `<html>` and leave `<body>` transparent. Without WebGL or the bundle the solid ground stays. |
| `.fc-sheet` | Opaque block for running text, with a feathered edge that fades into the ground (`--fc-sheet-feather`, default `0.9rem`) | Wrap paragraphs and notes so they never sit on the texture. Headings and title blocks sit directly on the ground. |
| `.fc-ground` | Softer, feathered ground | Figures, charts and data panels. |
| `.fc-divider` + `svg.fc-wave` + `.fc-register` | Section break: eight threads twist around a rule | One per major section. Dividers carry no number. `fcPress.divider()` builds one. Smaller subdivisions only need type and space. |
| `.fc-matrix` | Five-by-seven dot-matrix cut | Short identifiers: subjects, plate and figure numbers. A–Z, 0–9 and `. - / : + % '`. Anything else stays plain mono. The text stays in the DOM. Add `.fc-matrix-plain` for large numerals. |
| `.fc-rubric`, `.fc-hatch` | Subject line with a hatched spacer | Above a headline. |
| `.fc-credit`, `.fc-caption` | Secondary text in Lora italic | Bylines, captions and notes. No tracking. |
| `.fc-jump` | Underlined text link with a hatch trail | Secondary actions. Primary, secondary and destructive buttons are plated by default. |
| `.fc-punch`, `.fc-tickrule` | Printer's marks | Masthead rail and colophon. |
| `.fc-raster` (+ `.fc-raster-spot`) | Pixel-screen bar fill | Simple measures. Set the width inline and keep the value explicit beside it. |
| `.fc-glitch` | Split-ink image treatment, opt-in | Nothing is glitched unless the implementer asks: wrap a chosen `<img>`. Still by default, moves under the pointer or focus. `fcPress.wrapImages(selector)` wraps images in bulk if you want that. Images the shader cannot read (another origin without CORS, or no WebGL2) get the same band shift and channel split from an SVG filter. |
| `[data-fc-ambient]` | Pause button for the ground and dividers | Put `.fc-ambient` on it with the two icon paths (`.fc-ambient-pause`, `.fc-ambient-resume`). Hidden under reduced motion, which keeps everything still. |
| `[data-fc-glitch-toggle]` | Page-wide glitch switch | Style with `.fc-glitch-toggle`. The choice lasts for the tab session. |

## Rules

- Paragraphs stay still. Motion belongs to the ground, the dividers and, on request, an image.
- Never put a chart, table or calibrated axis inside `.fc-glitch`. Keep it for illustration.
- The two press inks, `--fc-press-spot` and `--fc-press-edge`, are for marks and dividers only,
  never for feedback or data series.
- Everything degrades to the plain kit: no script leaves rules, mono labels and the original image.
