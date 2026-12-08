/* SAVÁ concept site: the live print hero, the depth stage, the tee turntables.
   Design contract: DESIGN.md. Only the hero load sequence moves on its own. */
(function () {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const mobile = matchMedia("(max-width: 860px)").matches;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const PHOTOS = Object.assign({ tees: [], depth: null }, window.SAVA_PHOTOS || {});
  const COBALT = "#2259a0", OCHRE = "#f3a12e";
  const loadImg = (src) => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
  gsap.registerPlugin(ScrollTrigger);

  /* ---------- nav ---------- */
  const nav = $(".nav");
  const onScroll = () => nav.classList.toggle("is-scrolled", scrollY > 8);
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  /* ---------- WhatsApp placeholder ---------- */
  const wa = $(".js-wa");
  wa && wa.addEventListener("click", (e) => {
    e.preventDefault();
    $(".order__note").textContent = "Her WhatsApp number goes here once Sânia confirms it.";
  });

  const NOISE = `
  vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
  vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
  vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
  vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
  float snoise(vec3 v){
    const vec2 C=vec2(1.0/6.0,1.0/3.0); const vec4 D=vec4(0.0,0.5,1.0,2.0);
    vec3 i=floor(v+dot(v,C.yyy)); vec3 x0=v-i+dot(i,C.xxx);
    vec3 g=step(x0.yzx,x0.xyz); vec3 l=1.0-g; vec3 i1=min(g.xyz,l.zxy); vec3 i2=max(g.xyz,l.zxy);
    vec3 x1=x0-i1+C.xxx; vec3 x2=x0-i2+C.yyy; vec3 x3=x0-D.yyy;
    i=mod289(i);
    vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
    float n_=0.142857142857; vec3 ns=n_*D.wyz-D.xzx;
    vec4 j=p-49.0*floor(p*ns.z*ns.z); vec4 x_=floor(j*ns.z); vec4 y_=floor(j-7.0*x_);
    vec4 x=x_*ns.x+ns.yyyy; vec4 y=y_*ns.x+ns.yyyy; vec4 h=1.0-abs(x)-abs(y);
    vec4 b0=vec4(x.xy,y.xy); vec4 b1=vec4(x.zw,y.zw);
    vec4 s0=floor(b0)*2.0+1.0; vec4 s1=floor(b1)*2.0+1.0; vec4 sh=-step(h,vec4(0.0));
    vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy; vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
    vec3 p0=vec3(a0.xy,h.x); vec3 p1=vec3(a0.zw,h.y); vec3 p2=vec3(a1.xy,h.z); vec3 p3=vec3(a1.zw,h.w);
    vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
    p0*=norm.x; p1*=norm.y; p2*=norm.z; p3*=norm.w;
    vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0); m=m*m;
    return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
  }`;

  /* ---------- HERO: her wave print, live. The pointer straightens it into the monogram. ----------
     One state object, two interchangeable renderers:
       1. WebGPU through Vercel's vgpu (vendor/sava-gpu.js, source in gpu/), when the browser has it;
       2. WebGL through three.js, everywhere else. Add ?gl to the URL to force it.
     Both run the same math (same noise, same logotype strokes), so they look the same. */
  const GPU_BUNDLE = new URL("../vendor/sava-gpu.js?v=4", document.currentScript.src).href;
  const hero = (function () {
    const field = $(".hero__field");
    let canvas = $(".hero__gl");
    const u = { time: 3.0, aspect: 1, scale: 1, lensX: -5, lensY: -5, r: 0, structure: reduce ? -0.1 : 1.1 };
    let backend = null, dirty = true, visible = true;
    const waiting = [];

    function webglBackend(cv) {
      let renderer;
      try { renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: false }); } catch (e) { return null; }
      renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.5 : 2));
      const scene = new THREE.Scene(), camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
      const uniforms = {
        uTime: { value: 0 }, uAspect: { value: 1 }, uScale: { value: 1 },
        uLens: { value: new THREE.Vector2() }, uR: { value: 0 }, uStruct: { value: 0 },
        uCobalt: { value: new THREE.Color(COBALT) }, uOchre: { value: new THREE.Color(OCHRE) },
      };
      const mat = new THREE.ShaderMaterial({
        uniforms, extensions: { derivatives: true },
        vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
        fragmentShader: `
          uniform float uTime, uAspect, uScale, uR, uStruct; uniform vec2 uLens;
          uniform vec3 uCobalt, uOchre;
          varying vec2 vUv;
          ${NOISE}
          // strokes of her logotype (same list as gpu/hero.wgsl)
          float seg(vec2 q, vec2 a, vec2 b){ vec2 pa = q - a, ba = b - a; float t = clamp(dot(pa, ba)/dot(ba, ba), 0.0, 1.0); return length(pa - ba*t); }
          float wordmark(vec2 q){
            float d = 1e9;
            d = min(d, seg(q, vec2(86.0,4.5), vec2(19.0,4.5)));   d = min(d, seg(q, vec2(19.0,4.5), vec2(8.7,8.7)));
            d = min(d, seg(q, vec2(8.7,8.7), vec2(4.5,19.0)));    d = min(d, seg(q, vec2(4.5,19.0), vec2(4.5,23.5)));
            d = min(d, seg(q, vec2(4.5,23.5), vec2(8.7,33.8)));   d = min(d, seg(q, vec2(8.7,33.8), vec2(19.0,38.0)));
            d = min(d, seg(q, vec2(19.0,38.0), vec2(69.0,38.0))); d = min(d, seg(q, vec2(69.0,38.0), vec2(79.3,42.2)));
            d = min(d, seg(q, vec2(79.3,42.2), vec2(83.5,52.5))); d = min(d, seg(q, vec2(83.5,52.5), vec2(83.5,57.0)));
            d = min(d, seg(q, vec2(83.5,57.0), vec2(79.3,67.3))); d = min(d, seg(q, vec2(79.3,67.3), vec2(69.0,71.5)));
            d = min(d, seg(q, vec2(69.0,71.5), vec2(2.0,71.5)));
            d = min(d, seg(q, vec2(100.0,76.0), vec2(145.0,4.0))); d = min(d, seg(q, vec2(145.0,4.0), vec2(190.0,76.0)));
            d = min(d, seg(q, vec2(196.0,4.0), vec2(241.0,76.0))); d = min(d, seg(q, vec2(241.0,76.0), vec2(286.0,4.0)));
            d = min(d, seg(q, vec2(292.0,76.0), vec2(337.0,4.0))); d = min(d, seg(q, vec2(337.0,4.0), vec2(382.0,76.0)));
            d = min(d, seg(q, vec2(349.0,-9.0), vec2(373.0,-21.0)));
            return d;
          }
          float wave(vec2 p){
            float w1 = snoise(vec3(p.x*1.3, p.y*3.4, uTime*0.06));
            float w2 = snoise(vec3(p.x*3.6, p.y*11.0, uTime*0.09 + 4.0));
            float f = p.x*17.0 + w1*1.3 + w2*0.42;
            float s = abs(fract(f) - 0.5)*2.0;
            float thr = 0.56 + 0.16*snoise(vec3(p.x*2.2, p.y*5.0, 9.0));
            float aa = fwidth(f)*1.6;
            return smoothstep(thr - aa, thr + aa, s);
          }
          float monogram(vec2 p){
            float a = -0.98; mat2 R = mat2(cos(a), sin(a), -sin(a), cos(a));
            vec2 r = (R*p)*vec2(3.3, 9.85);
            r.x += mod(floor(r.y), 2.0)*0.5;
            vec2 fr = fract(r); vec2 q = vec2(fr.x, 1.0 - fr.y)*vec2(448.0, 150.0) - vec2(30.0, 48.0); // glyph space is y-down
            float d = wordmark(q);
            float aa = fwidth(d)*0.8 + 0.5;
            return 1.0 - smoothstep(6.5 - aa, 6.5 + aa, d);
          }
          void main(){
            vec2 p = vec2(vUv.x*uAspect, vUv.y) / uScale;
            vec2 l = vec2(uLens.x*uAspect, uLens.y) / uScale;
            float d = distance(p, l) + snoise(vec3(p*6.0, uTime*0.2))*0.012;
            float R = uR / uScale;
            float lens = 1.0 - smoothstep(R - 0.004, R + 0.004, d);
            float fieldN = snoise(vec3(p*1.4, 2.0))*0.5 + 0.5;
            float intro = smoothstep(fieldN - 0.04, fieldN + 0.04, uStruct);
            float m = max(lens, intro);
            float ink = mix(wave(p), monogram(p), m);
            vec3 col = mix(uCobalt, vec3(1.0), ink);
            float seam = (1.0 - smoothstep(0.0, 0.006, abs(d - R - 0.006))) * step(0.01, R);
            float iseam = (1.0 - smoothstep(0.0, 0.012, abs(fieldN - uStruct))) * step(-0.05, uStruct) * step(uStruct, 1.05);
            col = mix(col, uOchre, max(seam, iseam));
            gl_FragColor = vec4(col, 1.0);
          }`,
      });
      scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat));
      let size = "";
      return {
        kind: "webgl", canvas: cv,
        render(s) {
          const w = field.clientWidth, h = field.clientHeight;
          if (size !== w + "x" + h) { renderer.setSize(w, h, false); size = w + "x" + h; }
          uniforms.uTime.value = s.time; uniforms.uAspect.value = s.aspect; uniforms.uScale.value = s.scale;
          uniforms.uLens.value.set(s.lensX, s.lensY); uniforms.uR.value = s.r; uniforms.uStruct.value = s.structure;
          renderer.render(scene, camera);
        },
      };
    }

    async function pickBackend() {
      const forceGL = /[?&]gl\b/.test(location.search);
      if (!forceGL && "gpu" in navigator) {
        try {
          const timeout = new Promise((_, rej) => setTimeout(() => rej(new Error("WebGPU init timed out")), 3000));
          const mod = await Promise.race([import(GPU_BUNDLE), timeout]);
          return await Promise.race([mod.createGpuHero(canvas), timeout]);
        } catch (e) {
          console.info("[SAVÁ] WebGPU path unavailable, using WebGL:", e && e.message);
          const fresh = canvas.cloneNode(false); canvas.replaceWith(fresh); canvas = fresh; // a canvas keeps its first context type
        }
      }
      return webglBackend(canvas);
    }
    function use(b) {
      backend = b;
      document.documentElement.dataset.renderer = b ? b.kind : "none";
      if (b) console.info("[SAVÁ] hero renderer:", b.kind);
      dirty = true;
    }
    pickBackend().then((b) => {
      use(b);
      // if the GPU device is lost later (driver reset, tab in background on mobile), carry on in WebGL
      if (b && b.onFail) b.onFail(() => {
        b.dispose();
        const fresh = canvas.cloneNode(false); canvas.replaceWith(fresh); canvas = fresh;
        backend = null;
        // the GPU process may be restarting right now, so give WebGL a few tries
        let tries = 0;
        (function retry() {
          const gl = webglBackend(canvas);
          if (gl) { use(gl); gl.render(u); paintOrderBandSoon(); }
          else if (++tries < 6) setTimeout(retry, 400 * tries);
          else document.documentElement.dataset.renderer = "none";
        })();
      });
      waiting.splice(0).forEach((cb) => cb());
    });

    function measure() {
      const w = field.clientWidth, h = field.clientHeight;
      u.aspect = w / h; u.scale = h / 800; // keep strand width constant in CSS px
      dirty = true;
    }
    measure();
    addEventListener("resize", measure);

    let tx = -5, ty = -5, rTarget = 0, lastX = 0, lastY = 0, flow = 0;
    field.addEventListener("pointermove", (e) => {
      const r = field.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = 1 - (e.clientY - r.top) / r.height;
      if (u.r < 0.01) { u.lensX = x; u.lensY = y; }
      tx = x; ty = y; rTarget = mobile ? 0.13 : 0.17;
      flow += Math.min(Math.hypot(e.clientX - lastX, e.clientY - lastY), 60) * 0.0009;
      lastX = e.clientX; lastY = e.clientY;
    });
    field.addEventListener("pointerdown", (e) => { lastX = e.clientX; lastY = e.clientY; });
    field.addEventListener("pointerleave", () => (rTarget = 0));
    ScrollTrigger.create({ trigger: field, start: "top bottom", end: "bottom top", onToggle: (s) => (visible = s.isActive) });

    return {
      state: u,
      get canvas() { return backend ? backend.canvas : null; },
      ready(cb) { backend !== null ? cb() : waiting.push(cb); },
      markDirty() { dirty = true; },
      renderNow() { // a clean still (no lens), drawn in the same task so a 2D copy can be taken
        if (!backend) return false;
        backend.render(Object.assign({}, u, { r: 0 })); dirty = true; return true;
      },
      tick(force) {
        if (!backend || (!visible && !force)) return;
        const lx = u.lensX, ly = u.lensY, r = u.r;
        u.lensX += (tx - u.lensX) * 0.14; u.lensY += (ty - u.lensY) * 0.14;
        u.r += (rTarget - r) * 0.12;
        if (Math.abs(u.r - rTarget) < 1e-4) u.r = rTarget;
        if (!reduce) { u.time += flow; flow *= 0.9; if (flow < 1e-5) flow = 0; }
        const moved = Math.abs(u.lensX - lx) + Math.abs(u.lensY - ly) + Math.abs(u.r - r) > 1e-5 || flow > 0;
        if (!moved && !dirty && !force) return;
        dirty = false;
        backend.render(u);
      },
    };
  })();

  /* ---------- order band: a still of the same print ---------- */
  function paintOrderBandSoon() { requestAnimationFrame(() => paintOrderBand()); }
  function paintOrderBand() {
    const c = $(".order__print"); if (!c || !hero.renderNow()) return;
    const src = hero.canvas, w = c.clientWidth, h = c.clientHeight;
    const dpr = src.width / Math.max(1, src.clientWidth);
    c.width = Math.round(w * dpr); c.height = Math.round(h * dpr);
    const g = c.getContext("2d");
    // same strand size as the hero: draw the hero still at 1:1, tiled with alternate copies mirrored
    for (let x = 0, i = 0; x < c.width; x += src.width, i++) for (let y = 0, j = 0; y < c.height; y += src.height, j++) {
      g.save();
      g.translate(x + (i % 2 ? src.width : 0), y + (j % 2 ? src.height : 0));
      g.scale(i % 2 ? -1 : 1, j % 2 ? -1 : 1);
      g.drawImage(src, 0, 0);
      g.restore();
    }
  }

  /* ---------- DEPTH: one runway photo, cut out and turned in space ---------- */
  const depth = (function () {
    const canvas = $(".depth__gl");
    if (!PHOTOS.depth) { $(".depth").remove(); return null; }
    let renderer;
    try { renderer = new THREE.WebGLRenderer({ canvas, antialias: false }); } catch (e) { $(".depth").remove(); return null; }
    renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.5 : 2));
    renderer.setClearColor(COBALT);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 50);
    camera.position.set(0, 0, 4.4);
    const N = mobile ? 110 : 180;
    let rows = N, dirty = true;
    function sample(img, w, h) {
      const c = document.createElement("canvas"); c.width = w; c.height = h;
      const g = c.getContext("2d");
      g.drawImage(img, 0, 0, w, h);
      return g.getImageData(0, 0, w, h).data;
    }
    function buildGeo(src, depthSrc, aspect) {
      rows = Math.round(N / aspect);
      const px = sample(src, N, rows), dpx = depthSrc ? sample(depthSrc, N, rows) : null;
      const count = N * rows, sx = 2.7 * Math.min(aspect, 1), sy = sx / aspect;
      const pos = new Float32Array(count * 3), col = new Float32Array(count * 3), lum = new Float32Array(count);
      for (let y = 0; y < rows; y++) for (let x = 0; x < N; x++) {
        const i = y * N + x, k = i * 4;
        pos[i * 3] = (x / (N - 1) - 0.5) * sx;
        pos[i * 3 + 1] = -(y / (rows - 1) - 0.5) * sy;
        col[i * 3] = px[k] / 255; col[i * 3 + 1] = px[k + 1] / 255; col[i * 3 + 2] = px[k + 2] / 255;
        lum[i] = dpx ? dpx[k] / 255 : 0.5;
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      geo.setAttribute("aColor", new THREE.BufferAttribute(col, 3));
      geo.setAttribute("aLum", new THREE.BufferAttribute(lum, 1));
      return geo;
    }
    const uniforms = { uP: { value: 0 }, uSize: { value: 1 } };
    const mat = new THREE.ShaderMaterial({
      uniforms,
      vertexShader: `
        uniform float uP, uSize;
        attribute vec3 aColor; attribute float aLum;
        varying vec3 vC;
        void main(){
          vec3 p = position;
          float dp = smoothstep(0.3, 0.65, uP);
          p.z += (aLum - 0.5) * 1.3 * dp;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_PointSize = uSize * (1.0 + dp*0.4) / -mv.z;
          float hide = step(aLum, 0.05) * smoothstep(0.1, 0.32, uP);
          gl_PointSize *= 1.0 - hide;
          gl_Position = projectionMatrix * mv;
          if (hide > 0.97) gl_Position = vec4(2.0, 2.0, 2.0, 1.0); // drivers clamp size to >= 1px, so clip instead
          vC = aColor;
        }`,
      fragmentShader: `
        varying vec3 vC;
        void main(){ vec2 c = gl_PointCoord - 0.5; if (dot(c, c) > 0.25) discard; gl_FragColor = vec4(vC, 1.0); }`,
    });
    const points = new THREE.Points(new THREE.BufferGeometry(), mat);
    scene.add(points);
    Promise.all([loadImg(PHOTOS.depth.src), PHOTOS.depth.depth ? loadImg(PHOTOS.depth.depth) : null]).then(([img, dimg]) => {
      points.geometry = buildGeo(img, dimg, img.naturalWidth / img.naturalHeight); resize();
    }).catch(() => {});

    function resize() {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.position.z = camera.aspect < 1 ? 6.0 : 4.4;
      camera.updateProjectionMatrix();
      uniforms.uSize.value = (h * renderer.getPixelRatio()) / Math.max(N, rows) * 2.7;
      dirty = true;
    }
    resize();
    addEventListener("resize", resize);

    let visible = false, progress = 0;
    const steps = $$(".js-step");
    const mark = (p) => { const idx = p < 0.3 ? 0 : p < 0.66 ? 1 : 2; steps.forEach((el, i) => el.classList.toggle("is-on", i === idx)); };
    ScrollTrigger.create({ trigger: ".depth", start: "top bottom", end: "bottom top", onToggle: (s) => { visible = s.isActive; dirty = true; } });
    ScrollTrigger.create({ trigger: ".depth", start: "top top", end: "bottom bottom", onUpdate: (s) => { progress = s.progress; mark(progress); } });
    return {
      tick() {
        if (!visible) return;
        const before = uniforms.uP.value;
        uniforms.uP.value += (progress - before) * (reduce ? 1 : 0.1);
        if (Math.abs(uniforms.uP.value - before) < 1e-4 && !dirty) return;
        dirty = false;
        const p = uniforms.uP.value, turn = gsap.utils.clamp(0, 1, (p - 0.45) / 0.5);
        points.rotation.y = -1.05 * turn;
        points.rotation.x = 0.18 * turn;
        points.position.x = camera.aspect > 1 ? 0.6 : 0;
        points.position.y = camera.aspect > 1 ? 0 : -0.75;
        renderer.render(scene, camera);
      },
    };
  })();

  /* ---------- TEES: 36-frame turntables from her highlights ---------- */
  const teeGrid = $(".tees__grid");
  if (PHOTOS.tees.length && teeGrid) {
    const FR = 36;
    teeGrid.innerHTML = PHOTOS.tees.map((t) => `<div class="tee" tabindex="0" role="img" aria-label="SAVÁ T-shirt, ${t.name}. Use the arrow keys to turn it.">
        <div class="tee__spin" style="background-image:url(${t.sprite})${t.bg ? ";background-color:" + t.bg : ""}"></div>
        <span class="tee__name">${t.name}</span>
      </div>`).join("");
    const tees = $$(".tee", teeGrid).map((el) => ({ el, spin: $(".tee__spin", el), f: 0, shown: -1 }));
    const setFrame = (t, f) => {
      t.f = f; f = ((Math.round(f) % FR) + FR) % FR;
      if (f === t.shown) return;
      t.shown = f;
      t.spin.style.backgroundPosition = `${(f % 6) * 20}% ${Math.floor(f / 6) * 20}%`;
    };
    tees.forEach((t) => {
      setFrame(t, 0);
      let x0 = null, f0 = 0;
      t.el.addEventListener("pointerenter", (e) => { x0 = e.clientX; f0 = t.f; });
      t.el.addEventListener("pointerdown", (e) => { x0 = e.clientX; f0 = t.f; });
      t.el.addEventListener("pointermove", (e) => {
        if (x0 === null) { x0 = e.clientX; f0 = t.f; }
        setFrame(t, f0 + ((e.clientX - x0) / t.el.clientWidth) * FR);
      });
      t.el.addEventListener("pointerleave", () => (x0 = null));
      t.el.addEventListener("keydown", (e) => {
        if (e.key === "ArrowRight") { setFrame(t, t.f + 2); e.preventDefault(); }
        if (e.key === "ArrowLeft") { setFrame(t, t.f - 2); e.preventDefault(); }
      });
    });
    // One turn of the first shirt, the first time the section shows, so people learn it can turn.
    if (!reduce) ScrollTrigger.create({
      trigger: teeGrid, start: "top 70%", once: true,
      onEnter: () => { const o = { f: 0 }; gsap.to(o, { f: FR, duration: 2.4, ease: "power1.inOut", onUpdate: () => setFrame(tees[0], o.f) }); },
    });
  } else { const sec = $(".tees"); if (sec) sec.remove(); }

  gsap.ticker.add(() => { hero.tick(); depth && depth.tick(); });

  /* ---------- the one orchestrated moment: the monogram relaxes into the wave ---------- */
  const afterIntro = () => { hero.tick(true); paintOrderBand(); };
  gsap.set(".hero__photo", { yPercent: reduce ? 0 : 100 });
  hero.ready(() => {
    if (!reduce) {
      gsap.timeline({ delay: 0.1, onComplete: afterIntro })
        .to(hero.state, { structure: -0.1, duration: 2.4, ease: "power2.inOut", onUpdate: hero.markDirty }, 0)
        .to(".hero__photo", { yPercent: 0, duration: 1.4, ease: "expo.out" }, 0.6)
        .from(".hero__hint", { autoAlpha: 0, duration: 0.6 }, 2.0);
    } else requestAnimationFrame(() => requestAnimationFrame(afterIntro));
  });
  let rz; addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(afterIntro, 200); });

  addEventListener("load", () => ScrollTrigger.refresh());
})();
