live aap: file:///C:/Users/hp/Documents/study/FORESIGHT/foresight-preview%2007.html

# FORESIGHT

A working, responsive concept application built from the attached FORESIGHT design brief. It combines a ground-level architectural blueprint city with a cursor-local photo reveal and a practical spatial-planning workspace.

## Run locally

```bash
npm install
npm run dev
```

Open the address shown by Vite. For a production build, run `npm run build`.

## What works

- Ground-level blueprint city derived from the same architectural image as the photo reveal; pointer/touch reveal and six selectable categories.
- Category-specific optional forms, objectives and free-text challenges, local reference-file selection/preview/removal, and rule-based review questions.
- Dimension-driven Three.js floor model with orbit, zoom, pan, top view, 2D plan fallback, selectable floors where a floor count was entered, and add/move/remove schematic objects.
- Basic boundary, overlap and 0.6 m edge-clearance flags; footprint and labeled-position calculations; baseline comparison, named layout snapshots, browser-local project saves, and text report export.
- Responsive layout, semantic controls and reduced-motion support.

## Important scope limits

This is a prototype, not a live sensor-connected digital twin. The guided review uses explicit rules, **not a connected AI service**. Reference files remain in the current browser session and are **not analyzed, uploaded to a server or persisted**. The 3D geometry is a rectangular sketch based on manually entered measurements; object dimensions are illustrative presets. Its calculations do not establish usable area, regulatory occupancy, financial outcomes, accessibility, safety, structural adequacy or real-world feasibility. The photographic city scene is conceptual, not a source of measured geometry. Browser-local projects are not cloud-synced. Multi-floor views reuse the entered floor dimensions as a schematic template; floor-specific surveyed plans are not generated.

## Project structure

- `src/App.jsx` — site, workflows and interaction state
- `src/data.js` — category schemas, object presets, review prompts and basic geometry checks
- `src/Model3D.jsx` — dimension-driven Three.js scene and 2D fallback
- `src/style.css` — visual system and responsive design
- `public/city-street.jpg` — photographic city scene
- `public/city-blueprint.jpg` — edge-derived, aligned blueprint scene
- `make_blueprint.py` — source-image blueprint conversion script
