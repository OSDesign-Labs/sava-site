# WebGPU hero (vgpu)

The hero print renders with [vgpu](https://vgpu.sh) (Vercel's WebGPU library) when the browser supports WebGPU, and falls back to three.js/WebGL otherwise. `js/main.js` keeps all interaction state; `hero-gpu.js` only draws it.

- `hero.wgsl`: the print shader (wave, monogram lens, intro, ochre seam). Same math as the GLSL fallback in `js/main.js`, so if you change one, change the other.
- `hero-gpu.js`: `init`, `surface`, `effect` and `frame` from vgpu.
- The built output is `../vendor/sava-gpu.js`, which is already committed, so the site still needs no build step to run.

Rebuild after editing:

```bash
cd gpu && npm install && npm run build
```

Add `?gl` to the page URL to force the WebGL path. `document.documentElement.dataset.renderer` says which renderer won.
