# SAVÁ: website concept proposal (v2, "the print is the site")

A standalone concept site for SAVÁ ®, Sânia Bacar's contemporary streetwear label from Maputo.
Static HTML/CSS/JS, no build step, runs offline. The design contract is in `DESIGN.md`.

## Run it

```bash
cd sava-site && python3 -m http.server 8000   # then open http://localhost:8000
```

## The idea

Her own caption is the brief: *"Between tension and flow, structure and freedom."*
She already made that tension as two prints. The diagonal SAVÁ **monogram** is the structure, and the loose white **wave** on cobalt is the flow.

The hero is a live WebGL version of the wave print. Where your pointer goes, the waves straighten into the monogram, with a thin ochre seam. On load, the monogram relaxes into waves once, and that is the only motion that plays without you.

| Section | What it is |
|---|---|
| Hero | The live print, a runway photo of the wave shirt, and her logotype (an SVG trace). |
| Quote | Her Jan 2025 caption, plus a plain line on who she is. |
| Two prints | Monogram, wave, and the polo that uses both. |
| Runway | SAFW SS24 looks in a native horizontal rail with scroll snap (works on touch and keyboard). |
| Depth | One runway photo as points: flat, then cut from the wall, then turned. Scroll-scrubbed. |
| T-shirts | 9 drag-to-turn turntables on her render backdrop. Arrow keys work too. |
| So far | A real timeline (Apr 2024, Jan 2025, Jul 2025) with campaign credits. |
| Order | WhatsApp CTA on a still of the same print. |

## What changed from v1, and why

The redesign follows Anthropic's frontend-design skill and the `avoid-ai-design` tells catalog.
- **Palette.** The near-black + vermilion ground (SD2) is gone. Every colour is now sampled from her material: runway white, print cobalt, tile ink, patchwork ochre, and her render grey.
- **Type.** Instrument Serif (T2), the single italic accent words (SD5), and the JetBrains Mono labels are gone. Display type is Anybody, set wide and light to echo her logotype. Body text is Schibsted Grotesk.
- **Chrome.** These are removed:
  - mono all-caps eyebrows and the numbered (01)–(09) labels (SD4/SD6)
  - `·` meta strings and ↗ arrows
  - the custom cursor, grain, 000→100 loader and marquee
  - Lenis scroll-jacking, and fade-ups on every section (M1)
- **The denim premise is gone.** Press said "denim", but the photos show printed knit and woven pieces. The site now argues from what is actually on the garments.
- **Copy.** Invented city copy ("colour you can taste") is cut. Every claim traces to her posts, press, or what the photos show.
- **Accessibility.** `:focus-visible`, a skip link, alt text, keyboard-turnable tees, and `prefers-reduced-motion` handling (static print, no intro, depth jumps to state) are all in. WebGL only re-renders when something changes, which matters on low-end Android.

## WebGPU hero (Vercel's vgpu)

The hero print has two renderers that draw the same math:
- **WebGPU** through [vgpu](https://vgpu.sh), Vercel's WebGPU library. The shader lives in `gpu/hero.wgsl` and is bundled into `vendor/sava-gpu.js`.
- **WebGL** through three.js. This one is used when the browser has no WebGPU, when WebGPU fails to start within 3 s, or when the GPU device is lost mid-visit.

Add `?gl` to the URL to force WebGL. The browser console logs which renderer won, and `document.documentElement.dataset.renderer` says it too. To rebuild after editing the WGSL: `cd gpu && npm install && npm run build` (see `gpu/README.md`). The site itself still needs no build step.

Honest scope: vgpu only renders the hero. The depth point cloud stays on three.js, because vgpu is a shader and effect library, not a scene graph you'd want for 40k points with camera moves.

## Reality check

- The **logo** in the page is my trace of her logotype. Ask her for the vector file.
- **Look names and tee colour names are descriptions**, not her product names.
- The runway photos carry the "©2024 Vine Imagery | SA Fashion Week SS24" watermark. Get a usage OK before going live.
- The **depth map is a cutout** (a subject mask with a soft relief), not real 3D reconstruction. Running a Depth Anything v2 map through the same shader is a small change.
- **Not a shop.** It has no cart and no payments. The WhatsApp number is a placeholder.
- The footer says "Concept proposal, not the official SAVÁ site" on purpose.

## Files

```
index.html  DESIGN.md  css/style.css  js/main.js  js/photos.js
gpu/ (vgpu source)  vendor/ (three r149, gsap 3.12.5 + ScrollTrigger, sava-gpu.js = vgpu 0.6.0 bundle)  fonts/ (Anybody, Schibsted Grotesk)  img/  screenshots/
```
