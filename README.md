# THE CLASSIC VAULT

A private digital automobile museum and interactive 3D WebGL showcase presenting ten of the world's most legendary vintage collector cars (1938–1966) in an obsidian, charcoal, champagne gold, and warm bronze aesthetic.

---

## Multi-Page Architecture

The Classic Vault is built as a true multi-page static website with consistent navigation and relative links compatible with local HTTP servers and GitHub Pages:

- **`index.html`** — Full-screen cinematic hero, vault telemetry summary, curated vehicle highlights, and architectural philosophy.
- **`collection.html`** — Complete ten-car museum gallery with era/origin filtering, live search, technical Dossier quick-view modal, and `EXPLORE CAR` links into the 3D showroom.
- **`experience.html`** — Full-screen Three.js WebGL museum turntable loading genuine binary glTF 2.0 (`.glb`) models (`?car=<slug>`), featuring mouse/touch orbit, zoom, 6 camera presets (including **Interior Cabin**), 3 studio lighting moods (*Showroom*, *Chiaroscuro*, *Bronze*), toggleable headlights, auto-rotate turntable, spec & provenance drawer, and an honest Studio Plate fallback mode.
- **`about.html`** — Curatorial philosophy, subterranean museum architecture, and 3D preservation methodology.
- **`contact.html`** — Private salon locations, concierge viewing inquiry form, and visitor protocol FAQ.

---

## The Ten Classic Cars

1. **Ferrari 250 GTO (1962)** — `assets/models/ferrari-250-gto.glb`
2. **Mercedes-Benz 300 SL Gullwing (1957)** — `assets/models/mercedes-300sl-gullwing.glb`
3. **Aston Martin DB5 (1963)** — `assets/models/aston-martin-db5.glb`
4. **Jaguar E-Type Series 1 (1961)** — `assets/models/jaguar-e-type.glb`
5. **Lamborghini Miura P400 (1966)** — `assets/models/lamborghini-miura-p400.glb`
6. **Porsche 356 Speedster (1955)** — `assets/models/porsche-356-speedster.glb`
7. **Shelby Cobra 427 (1965)** — `assets/models/shelby-cobra-427.glb`
8. **Bugatti Type 57 Atlantic (1938)** — `assets/models/bugatti-type-57-atlantic.glb`
9. **Ferrari 250 GT SWB (1961)** — `assets/models/ferrari-250-gt-swb.glb`
10. **Cadillac Eldorado Biarritz (1959)** — `assets/models/cadillac-eldorado-biarritz.glb`

---

## Project Structure

```text
the-classic-vault/
├── index.html
├── collection.html
├── experience.html
├── about.html
├── contact.html
├── css/
│   └── styles.css
├── js/
│   ├── cars-data.js
│   ├── collection.js
│   ├── contact.js
│   ├── experience.js
│   ├── main.js
│   └── vendor/three/          # Vendored Three.js ESM + OrbitControls + GLTFLoader + RoomEnvironment
├── assets/
│   ├── images/
│   │   ├── hero-vault.jpg
│   │   └── cars/              # Studio plates for all 10 cars
│   └── models/                # 10 binary .glb 3D coachwork models
└── scripts/
    └── generate-models.mjs    # Parametric Three.js -> GLB generator
```

---

## How to Run Locally

Because browsers enforce CORS rules on ES module imports (`<script type="importmap">`) and `.glb` `fetch()` requests, serve the directory over a local HTTP server rather than opening `index.html` via `file://`.

### Option 1: Node.js (`npx serve`)
```bash
npx serve .
```
Then open the printed `http://localhost:3000` URL in your browser.

### Option 2: Python 3
```bash
python -m http.server 8080
```
Then open `http://localhost:8080`.

### Option 3: VS Code Live Server
Open the `the-classic-vault` folder in VS Code and click **Go Live**.

---

## Deploying to GitHub Pages

1. Push the contents of `the-classic-vault/` to a GitHub repository (if `node_modules/` exists locally from running the GLB generator, exclude it via `.gitignore`).
2. In **Settings → Pages**, set the source to your `main` branch root (`/`).
3. All links, scripts, Three.js modules, images, and `.glb` models use relative `./` paths, so the site works seamlessly under both root domains and `/<repo-name>/` subpaths.

---

## Regenerating 3D GLB Models (Optional)

If you want to customize or regenerate the 10 `.glb` files:

```bash
npm install
npm run generate-models
```

---

## Technical & Asset Provenance Notes

- **Zero Paid APIs / Keys**: Three.js (`r170`) is vendored locally in `js/vendor/three/` with no external runtime CDN or API key required for 3D rendering.
- **Honest 3D Modeling**: Each `.glb` asset is a bespoke multi-part digital coachwork model created specifically for this museum, including smooth-shaded bodywork, era-accurate wheels, emissive lighting lenses, and a full inspectable interior cabin. If WebGL is unavailable, `experience.html` transparently switches to a Studio Plate fallback view.
