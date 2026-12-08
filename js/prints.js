/* Procedural "Maputo print" + denim generators.
   Placeholder for SAVÁ's real print artwork: replace makePrint() output with a scan of the actual fabric. */
(function () {
  const PAL = {
    ink: "#0c0b0a", bone: "#efe9dd", indigo: "#1b2a55", jaca: "#2259a0",
    flame: "#ff4d1c", sun: "#f39a2b", teal: "#1f8a7a", rose: "#f29bb5"
  };

  function rng(seed) { // mulberry32
    let a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Tiled modernist print: quarter circles, stripes, dots, arcs — nods to Maputo's
  // mid-century tiles, brise-soleil and capulana geometry.
  function makePrint(size = 1024, seed = 7, colors) {
    const r = rng(seed);
    const cols = colors || [PAL.flame, PAL.sun, PAL.jaca, PAL.indigo, PAL.bone, PAL.ink, PAL.teal];
    const c = document.createElement("canvas");
    c.width = c.height = size;
    const g = c.getContext("2d");
    const n = 6, s = size / n;
    const pick = () => cols[Math.floor(r() * cols.length)];
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const px = x * s, py = y * s;
      let bg = pick(), fg = pick();
      while (fg === bg) fg = pick();
      g.save();
      g.beginPath(); g.rect(px, py, s, s); g.clip();
      g.fillStyle = bg; g.fillRect(px, py, s, s);
      g.fillStyle = fg; g.strokeStyle = fg;
      const m = Math.floor(r() * 7), rot = Math.floor(r() * 4);
      g.translate(px + s / 2, py + s / 2); g.rotate(rot * Math.PI / 2); g.translate(-s / 2, -s / 2);
      switch (m) {
        case 0: g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, s, 0, Math.PI / 2); g.fill(); break; // quarter
        case 1: g.beginPath(); g.arc(s / 2, s, s / 2, Math.PI, 0); g.fill(); break; // half sun
        case 2: g.lineWidth = s / 14; for (let i = -s; i < s * 2; i += s / 5) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + s, s); g.stroke(); } break;
        case 3: for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.beginPath(); g.arc(s / 8 + i * s / 4, s / 8 + j * s / 4, s / 14, 0, 7); g.fill(); } break;
        case 4: g.lineWidth = s / 16; for (let k = 1; k < 6; k++) { g.beginPath(); g.arc(0, s, k * s / 5, -Math.PI / 2, 0); g.stroke(); } break;
        case 5: g.beginPath(); g.moveTo(0, 0); g.lineTo(s, 0); g.lineTo(0, s); g.fill();
                g.fillStyle = pick(); g.beginPath(); g.arc(s * .7, s * .7, s * .16, 0, 7); g.fill(); break;
        case 6: g.fillRect(0, 0, s / 2, s / 2); g.fillRect(s / 2, s / 2, s / 2, s / 2); break;
      }
      g.restore();
    }
    // hand-made feel: slight ink noise
    const id = g.getImageData(0, 0, size, size), d = id.data;
    for (let i = 0; i < d.length; i += 4) { const k = (r() - .5) * 18; d[i] += k; d[i + 1] += k; d[i + 2] += k; }
    g.putImageData(id, 0, 0);
    return c;
  }

  function makeDenim(size = 512, seed = 3) {
    const r = rng(seed);
    const c = document.createElement("canvas");
    c.width = c.height = size;
    const g = c.getContext("2d");
    g.fillStyle = "#1d2c57"; g.fillRect(0, 0, size, size);
    g.lineWidth = 2;
    for (let i = -size; i < size * 2; i += 4) {
      const l = 30 + r() * 40;
      g.strokeStyle = `rgba(${l + 60},${l + 80},${l + 140},${0.18 + r() * 0.2})`;
      g.beginPath(); g.moveTo(i, 0); g.lineTo(i + size, size); g.stroke();
    }
    const id = g.getImageData(0, 0, size, size), d = id.data;
    for (let i = 0; i < d.length; i += 4) { const k = (r() - .5) * 40; d[i] += k * .6; d[i + 1] += k * .7; d[i + 2] += k; }
    g.putImageData(id, 0, 0);
    return c;
  }

  // Technical flats (placeholder garment drawings)
  const FLATS = {
    jacket: {
      main: "M95 40 L130 30 Q150 45 170 30 L205 40 L210 300 L90 300 Z M95 40 L55 70 L30 250 L65 258 L88 120 Z M205 40 L245 70 L270 250 L235 258 L212 120 Z",
      accent: "M130 30 L112 70 L150 92 L188 70 L170 30 Q150 45 130 30 Z M105 120 h35 v22 h-35 Z M160 120 h35 v22 h-35 Z M90 280 L210 280 L210 300 L90 300 Z M30 250 L65 258 L63 272 L28 264 Z M270 250 L235 258 L237 272 L272 264 Z",
      stitch: "M150 92 L150 300 M100 150 L200 150 M95 110 L205 110"
    },
    trousers: {
      main: "M85 50 L215 50 L242 320 L160 320 L150 140 L140 320 L58 320 Z",
      accent: "M85 30 L215 30 L215 50 L85 50 Z M58 300 L140 300 L140 320 L58 320 Z M160 300 L242 300 L242 320 L160 320 Z",
      stitch: "M95 50 Q110 85 88 95 M205 50 Q190 85 212 95 M150 50 L150 125 M100 60 L100 300 M200 60 L200 300"
    },
    shirt: {
      main: "M90 45 L125 32 Q150 50 175 32 L210 45 L212 300 L88 300 Z M90 45 L45 75 L62 135 L92 120 Z M210 45 L255 75 L238 135 L208 120 Z",
      accent: "M125 32 L140 64 L150 52 L160 64 L175 32 Q150 50 125 32 Z M165 95 h28 v32 h-28 Z",
      stitch: "M150 52 L150 300 M88 280 L212 280"
    },
    vest: {
      main: "M100 35 L130 30 Q150 45 170 30 L200 35 Q195 90 222 115 L215 300 L85 300 L78 115 Q105 90 100 35 Z",
      accent: "M95 170 h40 v40 h-40 Z M165 170 h40 v40 h-40 Z M85 285 L215 285 L215 300 L85 300 Z",
      stitch: "M150 45 L150 300 M150 100 L150 100"
    }
  };

  function flatSVG(type, mainURL, accentURL, id) {
    const f = FLATS[type];
    return `<svg class="card__flat" viewBox="0 0 300 340" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <pattern id="m${id}" patternUnits="userSpaceOnUse" width="160" height="160"><image href="${mainURL}" width="160" height="160"/></pattern>
        <pattern id="a${id}" patternUnits="userSpaceOnUse" width="90" height="90"><image href="${accentURL}" width="90" height="90"/></pattern>
      </defs>
      <path d="${f.main}" fill="url(#m${id})" stroke="#0c0b0a" stroke-width="2" stroke-linejoin="round"/>
      <path d="${f.accent}" fill="url(#a${id})" stroke="#0c0b0a" stroke-width="2" stroke-linejoin="round"/>
      <path d="${f.stitch}" fill="none" stroke="#f4c21f" stroke-width="1.4" stroke-dasharray="4 4"/>
    </svg>`;
  }

  window.SAVA = { PAL, makePrint, makeDenim, flatSVG };
})();
