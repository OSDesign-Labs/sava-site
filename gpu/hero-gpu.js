// WebGPU backend for the hero print, built on Vercel's vgpu.
// js/main.js owns all interaction state; this module only draws it. Build: see gpu/README.md.
import { init, effect, frame, surface } from "vgpu";
import heroShader from "./hero.wgsl";

export async function createGpuHero(canvas) {
  if (!("gpu" in navigator)) throw new Error("WebGPU unavailable");
  const gpu = await init({ powerPreference: "high-performance" });
  let failed = false, onFail = null;
  const fail = (why) => {
    if (failed) return;
    failed = true;
    console.info("[SAVÁ] WebGPU renderer stopped:", why);
    onFail && onFail(why);
  };
  // a lost device or an async pipeline/frame error means: hand the hero back to WebGL
  gpu.lost.then((info) => fail((info && (info.message || info.reason)) || "device lost"));
  gpu.onError((e) => { if (/COMPILE|FRAME-COMPLETION|DEVICE/.test(e.code || "")) fail(e.code); });

  const dprMax = matchMedia("(max-width: 860px)").matches ? 1.5 : 2;
  const out = surface(gpu, canvas, { dpr: [1, dprMax], clearColor: [0.1333, 0.349, 0.6275, 1] });
  const print = effect(gpu, heroShader);
  await print.compile(out); // pre-warm, so the first visible frame is not a stall

  return {
    kind: "webgpu",
    canvas,
    onFail(cb) { onFail = cb; if (failed) cb("failed before ready"); },
    render(u) {
      if (failed) return;
      print.set({ hero: { time: u.time, aspect: u.aspect, scale: u.scale, r: u.r, lens: [u.lensX, u.lensY], structure: u.structure, pad: 0 } });
      frame(gpu, (f) => f.pass(out, print));
    },
    dispose() { try { gpu.dispose(); } catch (e) { /* already gone */ } },
  };
}
