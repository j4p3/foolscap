# Foolscap · Readability audit and press proofs

20 December 2026 · Local working tree on `cooper-bt-display` at `1662a6c`, including outstanding palette and Plot edits

**Two themes, one independent image treatment.** Newsprint and Blueprint set the paper and type. Glitch splits the colors of the illustration in either theme. The reading page gets its digital character from engraved wave dividers, dot-matrix labels and a pixel chart. The paragraphs stay still.

[Open the interactive proofs](index.html) · [Reading view](index.html?proof=newsprint&view=reader) · [Newsprint reader](previews/reader.webp) · [Blueprint reader](previews/reader-blueprint.webp)

![Newsprint and Blueprint reading headers, with matching dot-matrix type and wave separators](previews/editions.webp)

Open `docs/press/index.html` in a browser. Toggle **Glitch** below the image to compare split and aligned ink. **Play motion** animates the image. In Blueprint, click the ship, drag with a mouse or use **Move lens**. The small pause control next to the themes stops the drifting paper and section dividers together. The choice carries over to **Read the story** in the same tab. With reduced motion enabled, both stay still.

The examples use local fonts, original canvas artwork, SVG and custom WebGL2 shaders. On a fresh checkout, the usual font and token build supplies the generated CSS and text faces. The cover and reading sample live outside the deployed site. They use a shortened adaptation of the Atlantic article and its ledger, with no independent historical fact-check.

### How the page gets its digital character

![Blueprint section divider, first reading column and chart](previews/sections.webp)

- **Background.** [Pitch Pine Software](https://pitchpinesoftware.com/) uses a gently drifting Voronoi shader. Its published bundle matched the local Pitch Pine build. [paper.js](paper.js) keeps its four shades per theme, 0.55 scale, 0.28 distortion, 0.008 gap and 0.3 speed. Paragraphs and notes share a solid block of the active page color. Section headings and the entire title, blurb and byline area sit directly over the texture. Charts retain a softer, translucent ground. The local [Paper Shaders](https://shaders.paper.design/) 0.0.82 subset includes its [license](vendor/LICENSE) and [notice](vendor/NOTICE). No network connection is required.
- **Section breaks.** Eight fine strands separate one by one, twist around the horizontal rule, then close in sequence. Each divider takes 28–34 seconds to cycle. Once completely flat, the weave starts again at a new random position. The moving portion is capped at 260px wide and about 14px tall, with 38% opacity on paper and 31% on blueprint. The registration marks stay still. Dividers carry no numbers. Motion pauses offscreen, in hidden tabs, with reduced motion or via the header control.
- **Short labels.** A custom five-by-seven pixel alphabet sets the subject, plate and figure numbers. Each glyph keeps its source text in the DOM. Forced colors reveal plain text. Actual prose, control labels and axis ticks keep conventional letterforms.
- **Secondary text.** Lora italic carries the byline at 14.4px, captions at about 14.6px and notes at about 15px at the standard root size. The existing secondary ink retains 6.33:1 contrast on cream. The main article stays at 18px on phones and 19px on desktop. No tracking is applied to the italic copy.
- **Measurements.** The second figure uses a pixel screen for bar fills. The 3.6-day crossing occupies a quarter of the length of the 14.4-day crossing. Both values remain explicit. Decorative image distortion never touches the chart.
- **Repetition.** A ruled masthead, barcode-like print marks and diagonal hatching connect the quieter parts of the page to the image. Use one wave per major section. Smaller subdivisions only need type and space.

## Where the reading experience breaks

The strongest asset is the existing relationship between Cooper BT, Lora and Plex Mono. The biggest loss of legibility comes from page structure. The current front page asks readers to parse a dateline, navigation, strapline, publication title, printer's line, two rules, kicker, second headline, italic deck, byline, highlighter, chips, plated action and framed chart before repeating the same lead in the index. There are enough signals for several stories, all attached to one.

### The first screen on a phone

![Current article on the left, proposed reading view on the right, both at 390 CSS pixels](previews/mobile.webp)

The original uses the first screen to introduce navigation and summary panels. The reading proof shows the actual argument. The cover remains available for exploration. A direct article link should land on the reading view.

| Chromium measurement | Original article | Reading proof |
|---|---:|---:|
| Document width on a 320px screen | 571px | 320px |
| Document width on a 390px screen | 571px | 390px |
| First paragraph top at 390px | 1,204px | 450px |
| First paragraph top at 1440px | 412px | 497px |

The 754px mobile gain includes an edited deck and removal of the preamble. The first desktop paragraph sits 85px lower than the original, partly due to the larger type and the full-width divider. These are layout measurements. Reading speed and comprehension still need participant testing.

### Repair order

| Priority | Finding and evidence | Recommended change |
|---|---|---|
| P0 · Rendering | The documented build succeeds with no `site/assets/vendor/`. All three pages reference D3 and Plot there. Local loads failed, followed by undefined globals. The styleguide's graph setup follows the failing chart code. Copying the two installed bundles into a temporary build restored plots. | Add a vendor step to the build, declare D3 directly if its bundle is consumed, and fail verification on a missing figure or graph. Isolate chart failures from theme and graph setup. Make the browser path, base URL and output directory in [verify-site.mjs](../../scripts/verify-site.mjs) configurable. They point at another machine. |
| P0 · Reflow | [Article](../../site/posts/shrinking-atlantic.html) uses an implicit mobile grid track. Its wide table contributes to a 547px prose box at 390px. The rail, chips and other narrow layouts have their own constraints. At 320px the front page measured 383px and the styleguide 355px. | Use a shrinkable track and article, wrap the rail and chip group, allow control height to grow. Keep table scrolling local. Size charts to container width, reducing ticks or moving labels outside at small sizes. Recheck [320px reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html). |
| P0 · Evidence | [Front page](../../site/index.html) gives 28.51 knots for 1933. Article data and table give 28.92. The days caption describes hatching where the Plot spec draws a dashed rule. | Reconcile the record with its source, then generate chart, table and accessible summary from one dataset. The proof takes 28.92 from the article. Identify equivalent crossing days separately from recorded voyage time. |
| P1 · Reading order | The aside precedes the story in source order, so a contents box, statistics and warning all come before the opening on phones. Superscripts lack links. | Put prose first. Offer contents as a disclosure after the introduction, put uncertainty with the relevant figure, and connect notes and backlinks. Keep one useful marginal figure beside the argument at wide sizes. |
| P1 · Affordance | Static topic spans inherit a pointer cursor, the front page has six empty hash destinations and chip text can escape its 24px box. Only the front page implements theme pressed-state sync, after the chart call. | Reserve chips for actual filtering. Use plain topics and dates for metadata. Use a single shared theme control with synchronized state, real links, visible keyboard focus and a skip link. |
| P1 · Contrast | The generic ochre focus ring on paper measures **2.21:1**. Small Fig. 2 and Fig. 3 annotations use series 2 at **3.82:1** on paper. The Fig. 1 step is grid ink at **1.37:1**. Token checks cover other roles and grounds. | Use primary ink for focus on paper, a contrasting offset for inverse surfaces, axis ink for annotation text and chart ink for meaningful lines. Test actual backgrounds. Use the [3:1 non-text criterion](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) for necessary graphic cues and [4.5:1 for normal text](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html). |
| P2 · System drift | [Styleguide](../../site/styleguide.html) snapshots semantic swatches once. Switching to Blueprint leaves the page swatch cream. Cooper maps weights 500–800 to one face. The article plot helper sets 11px axis text. | Bind swatches directly to CSS variables. Demonstrate the true face, hierarchy by size and italic, 13–14px ticks and a long wrapping label. Split the guide into reading, controls, data and graph examples with working navigation. |

**Smallest useful production experiment.** In a temporary browser override, setting `.fc-prose { min-width: 0 }` alone changed the 390px page from 571px wide to 390px, with a 342px prose column. The narrower sidebar then wrapped more and pushed the opening down to 1,244px. At 320px the document was still 322px wide. Hiding the aside after the grid and rail changes moved the 390px opening to 612px. Preserve the useful content through relocation. A width fix alone misses the main reading problem.

## What previous reviews covered

I checked the working tree including ignored project output, documentation, scripts, tests, file history and commit messages across local and remote-tracking branches. No standalone usability study, participant findings or independent design best-practices report surfaced. The available evidence is a design brief, executable checks and remediation history. Prior verification counts below are the authors' records.

| Record | What it established | What to carry forward |
|---|---|---|
| [Principles](../principles.md), [guidelines](../guidelines.md), [token taxonomy](../tokens.md) and initial commit `705378b` | Three type voices, an approximately 66-character measure, 4px rhythm, numbered figures, scarce offset emphasis and paper/blueprint modes. The first commit reports 34 contrast pairs across the modes and a headless check. | Retain the editorial structure and token tiers. Relax the preference for adding rules whenever density rises. Separate sections with space first. |
| `49485dc` and `d9d665d` · [Graph guidance](../graph.md) | Early graph review darkened an ochre series that measured 2.2:1 and replaced a default node fill at 1.18:1. Follow-up work validated helper inputs, corrected hit and edge geometry, added keyboard movement and activation, preserved browser shortcuts and kept dimmed labels legible. Tables and pan/move controls provide alternatives. | Preserve the keyboard model, explicit names, table equivalents and distinct shape/texture cues. Apply equivalent rigor to ordinary charts. |
| `2180abd` and `b1639db` · TG-04 | Added five graph inks, objective brackets, minimum 44px hit areas and redundant state cues. A recovery fixed keyboard focus masking valid/invalid link styles. Separate focus outlines and butt-capped dashes keep the verdict visible. The commit reports 76 tests, 128 contrast checks, 1,648 browser assertions and six clean page/mode runs. | Keep the graph contract scoped. A generic focus or visual-effects override could undo these fixes. |
| `01d7e9c` · TG-25-F | Completion checks had measured 1.0–2.2:1 on filled marks. Splitting filled and open/dimmed foregrounds resolved 26 historical failures. The reported minimum became 3.22:1. Disabled and ARIA-disabled buttons gained matching presentation. | Test composited states, including selection plus focus, actual fill and hover. Styling alone does not suppress ARIA-disabled activation. |
| `d93c2ea`, `1662a6c` and local edits | Cooper BT replaced Playfair. The working tree extends the chart ramp from six to twelve, adds contrast pairs and updates rendering, resize and cleanup behavior. | Keep Cooper for display. Treat twelve as capacity. Use small multiples or a highlighted series when comparison becomes difficult. |

**Current rerun.** In a scratch copy with existing dependencies, `npm test` passed 76/76 and `npm run build` passed, with 180 passing contrast checks across both themes. The [gate](../../scripts/check-contrast.mjs) reports 11.54:1 body ink on paper and 16.01:1 on blueprint. These are strong grounds. [Contract](../../tests/graph-contract.test.mjs) and [helper](../../tests/graph-helper.test.mjs) tests concentrate on graph behavior. The current browser findings above explain why a passing gate can coexist with missing charts and clipped prose.

## Two themes and an image effect

The references come from [Teknium's Uncommon Web](https://webdev.teknium.io/). These are original implementations of selected ideas. The illustration and geometry stay constant so the effect of each treatment is visible.

| Direction | What to borrow | Editorial use |
|---|---|---|
| **[Newsprint](previews/newsprint.webp)** · default | [Paper Shaders Dithering](https://webdev.teknium.io/d/dither/demos/paper-shaders-dithering/) and [Shader Lab](https://webdev.teknium.io/d/gl3/demos/shader-lab-dither-crt/) suggest reducing tone to a print screen. Here a rotated dot grid breaks up the solar disc and hull, while a displacement field moves the water. | A warm, quiet front page with a single vermilion spot. Retire the competing yellow highlight and plated button on illustrated covers. Keep ochre for issues without a plate. |
| **[Blueprint](previews/blueprint.webp)** · dark edition | [Shaders glass lens](https://webdev.teknium.io/d/gl3/demos/shaders-com-liquid-hero/) suggests a drafting loupe. A local radial distortion magnifies the liner with a narrow color fringe. | Use for engineering features and annotated cutaways. A globe grid lives inside the plate. Never magnify or displace calibrated axes with it. Place useful labels in HTML outside the lens. |
| **[Glitch](previews/interference.webp)** · image toggle | [PowerGlitch](https://webdev.teknium.io/d/fx/demos/powerglitch-signal-lost/) uses CSS slices. This version uses a fragment shader to offset bands and separate color channels with the same composition as Newsprint. | Enabled on the cover in either theme, with movement by request. The choice survives a trip to the reading view and back. Highly saturated fringes compete with fine detail, so avoid this treatment for documentary diagrams. |

## How to implement the redesign

1. **Repair and baseline.** Fix the P0 items first. Add browser checks to a clean build, including all three templates in both themes. Assert the expected figure count, readable labels, correct theme state, no page overflow and working links. Keep the graph tests unchanged.
2. **Separate the templates.** Give the front page a restrained masthead, one lead, one illustration and a chronological index of the remaining stories. Move notices and production credits into the colophon. Give article URLs a compact header, one uninterrupted reading column and occasional wide evidence. Keep the specimen sheet dense enough for comparison, with its own contents navigation.
3. **Promote only the proven decisions into [DTCG tokens](../../tokens/foolscap.tokens.json).** Add semantic reading and annotation roles before component aliases. Start with Lora 18/30 mobile and 19/31 desktop, a 34em maximum column, left alignment and sentence-case credits. Check actual line lengths with Lora loaded. Reserve Plex caps at moderate tracking for short identifiers. Use normal case for controls and explanatory captions. Use Cooper's italic once, for the word that carries the headline. Keep existing compact control and graph metrics separate.
4. **Isolate artwork.** A proposed editorial figure owns its poster, canvas, caption and controls. A data figure owns chart geometry, takeaway and equivalent table. The two never share a postprocessing surface. Give illustration spot ink its own semantic role independent of feedback colors. Keep the image effect independent of the theme preference in production. Store motion as a separate preference if readers request it.
5. **Budget and test.** The cover illustration starts still and caps animation at 30fps and 1,800px wide. The separate background shader has a 1920 × 1080 pixel budget and pauses in hidden tabs. The reader omits the illustration shader. Without WebGL2 the engraving and solid page colors remain. Reduced motion disables automatic drift and hides playback. For production, ship a static poster first and defer GPU allocation until interaction. Check actual power use on integrated graphics, print, forced colors, keyboard-only use and a screen reader before rollout.

### Decision test

Run short comparative sessions with regular long-form readers and people who use magnification or keyboard navigation. Counterbalance the order of the two layouts. Ask each person to begin the story, find the 1933 speed, explain the long plateau, reach the note and return, and stop the effect. Record wrong turns, task time, answer accuracy and whether motion distracted them. Ask which version feels most like Foolscap after the tasks. Ship the simpler reading template first if comprehension holds and navigation improves. Retain motion only where readers can explain what it adds.

### Verification boundary

The current site was measured locally in headless Chromium at 320, 390 and 1440 CSS pixels before and after supplying the two missing bundles in a scratch copy. The proofs were exercised at 320, 360, 390, 820, 1024, 1280 and 1440px with no document overflow observed. At 200% root text size the document still fit at 320, 390, 820 and 1440px with the table expanded. I checked play and pause, edition changes, the lens, a reduced-motion preference, fallback without WebGL2 and the expandable ledger. This is a heuristic and implementation review. It does not establish conformance or substitute for participant sessions, Safari/Firefox checks or hardware performance testing.
