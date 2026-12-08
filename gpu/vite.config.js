import wgsl from "@vgpu/wgsl/loader-vite";
// .wgsl imports are prepared at build time by vgpu's loader, so the browser never ships the WGSL parser.
export default {
  plugins: [wgsl({ minify: true })],
  build: {
    outDir: "../vendor", emptyOutDir: false, minify: "esbuild", target: "es2022",
    lib: { entry: "hero-gpu.js", formats: ["es"], fileName: () => "sava-gpu.js" },
  },
};
