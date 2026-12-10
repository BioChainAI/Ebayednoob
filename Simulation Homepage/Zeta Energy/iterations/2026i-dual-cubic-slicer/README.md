# 2026i — Dual 3×3×3 Cubic Slicer & Windowed Workspace

- **Iteration ID:** `2026i-dual-cubic-slicer` (iteration 2 in the hub)
- **Original filename:** `zeta_energy_system_2026i_geometric_engine_torsional_pump_edition_1.html`
- **Original document title:** Zeta Energy System — Hoard (2026i) Geometric Engine & Torsional Markov Pump
- **Stored file:** [simulation.html](simulation.html) (hub navigation added; simulation logic unchanged)
- **Original upload SHA-256:** `eca0e0839a19c2d4528ee79c2439c29dac1574d63455c5a862205e49de365ca4`
- **Overview:** [index.html](index.html)

The upload carries the same document title and edition label as
[`2026i-torsional-pump`](../2026i-torsional-pump/README.md) but is a different,
larger file (2,533 lines against 1,570). The folder name describes its most
visible addition; it is not a label taken from the upload.

## Differences from `2026i-torsional-pump`

- The fixed panels are replaced by four floating, tabbed windows (Controls,
  Dual Slicer, 64b Spectrum, 720 Pump) with a dock and a Reset Layout button.
  The old `toggleSlicer` / `toggleSpectrum` buttons are gone.
- The field is a 3×3×3 grid of 27 voxel regions with a region isolation filter,
  outer-stream opacity, cubic grid, and 3D bridge toggles.
- The slicer has two slices (A, B) with separate voxel and depth, a Δk offset,
  a collision cutoff, two layout modes, and a mini spinor clock (k0–k7).
- The spectrum panel selects a voxel by x, y, z or follows slice A/B, and has
  twelve chart boxes.
- The sequencer adds a frame-speed slider, speed presets, closure-jump buttons,
  and a telemetry grid.

The only changes to the uploaded file are a `companion-links` nav at the top of
the Controls window and its four CSS rules.

## Companion material

None was supplied with this upload. The overview and simulation link to the
iteration 1 explorer and monograph as shared 2026i reference; those documents
do not describe this iteration's new features.

External dependencies are unchanged: Tailwind, Three.js r128, OrbitControls,
Chart.js (Tailwind and Chart.js unversioned), and KaTeX 0.16.9 from CDNs.
