# Lattice Letter Studio

![Original modular glyph montage](site/art/cover.svg)

Independent fictional editorial lettering showcase and actual modular glyph construction bench. Four original elementary 5×7 bit-grid symbols (A,C,E,L) can be edited, rotated and reflected to produce a constrained geometric preview. This is not a font file, trademark, complete alphabet or production typography.

## Contents
- [Live site](https://brajesh31-dev.github.io/lattice-letter-studio/)
- [Glyph archive](site/work.html)
- [Glyph bench](site/bench.html)
- [Model](docs/MODEL.md)
- [Design](docs/DESIGN.md)
- [Accessibility](docs/ACCESSIBILITY.md)
- [Testing](docs/TESTING.md)
- [Security](SECURITY.md)
- [Contributing](CONTRIBUTING.md)

## Exact discrete geometry
Each original symbol is a rectangular binary lattice of 35 cells. One native button toggles a single bit. Clockwise rotation maps a point (x,y) to (H−1−y,x), swapping width and height; horizontal reflection maps (x,y) to (W−1−x,y). Four rotations and two reflections independently restore the original. Each transform preserves filled-cell count.

A preview accepts up to eight symbols drawn only from A,C,E,L, automatically uppercased and filtered. The currently selected glyph uses its applied grid in every occurrence; other symbols retain their fixed original shapes. Each filled bit creates an exact source SVG rectangle at (14x,14y), width13 height13. No font file or shaping engine is generated.

## Interaction
Choose a glyph to begin its original draft, preserving the symbolic preview string. Use native cell buttons with Tab and Space/Enter to toggle. Rotate or Reflect alters the draft's actual grid. Apply commits both grid and text; Undo restores up to30 prior applied states; Reset returns to A,5×7, original18 filled cells and LACE. Draft status remains textual and the applied preview does not change until commit. Editing one glyph does not maintain custom versions of other symbols.

Default A has18 filled cells. Toggle row1,column1 on gives19. Rotate yields7×5 with first row all ones and last row1111110. Reflect yields last row0111111. Applied ACELA displays two copies of that same edited grid. Archive L begins with11 filled cells.

```mermaid
flowchart LR
 A[Native cell edit] --> B[Draft transform]
 C[Constrained symbol string] --> B
 B --> D[Apply and history]
 D --> E[Actual SVG rectangles]
 D --> F[Shape and count receipts]
```

## Development
Runtime uses local HTML/CSS/ES modules/SVG only. Node24 model fixture tests every original glyph and every one-bit edit (plus unchanged), each of four rotations with and without reflection: 4×36×8=1152 independently mapped geometries. It also verifies preview normalization and history.

```sh
npm test
npm install --no-save --no-package-lock --ignore-scripts --no-audit --no-fund playwright@1.62.1
CHROMIUM_PATH=/path/to/chrome npm run test:browser
```

Actual hosted browser checks native grid coordinates and aria-pressed, keyboard focus retention, exact transformed bits, actual source SVG rectangles/viewboxes and repeated-symbol preview, filter, draft/apply/undo/reset and archive. Canonical routes, original art, 404, overflow and page errors are tested at four widths in both motion preferences. Pages deploys after successful tests; CodeQL scans JavaScript and Actions. The initial hosted results are recorded below.

## Provenance
Official Framer [TYPO](https://www.framer.com/marketplace/templates/typo/) informed only broad typographic editorial hierarchy. All elementary glyph patterns, SVG specimens, source, layout and text are independently authored. No actual font, protected typeface assets, logo, brand claim, trademark, external media, transactions, audio, license grant, release or package publication.

## Verified deployment — 29 December 2026

The original source `d09ed8e415ff4da31553e57dcb27e6f259e472bc` passed the model and CodeQL gates, but the first hosted browser run read the archive L page's static A fallback before the module initialized. A test-only synchronization improvement waited for the exact L route and the last actual generated grid cell, preserving every existing geometry assertion. Repair commit `fffd2193812a738f2ea51d79bb74ad812f88ed5c` passed [Pages and all eight hosted journeys](https://github.com/brajesh31-dev/lattice-letter-studio/actions/runs/52540060363) and [CodeQL](https://github.com/brajesh31-dev/lattice-letter-studio/actions/runs/52540060447). A separate transpose/reversal oracle passed 44,064 comparisons over 1,152 transforms and 40,320 bit positions. Directly on the live site, Space toggled a cell with focus retained, draft A18→19, rotation and reflection produced the expected 7×5 grid, Apply changed both A occurrences in ACELA, Undo and Reset restored the original, and the archive L correctly initialized 11 cells. All four original archive plates loaded. See [test evidence](docs/TESTING.md).
