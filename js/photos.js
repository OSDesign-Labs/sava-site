/* Real SAVÁ media from @sava____official (posts + highlights).
   Runway photos: ©2024 Vine Imagery | SA Fashion Week SS24 (watermark kept on purpose).
   Serve over http (python3 -m http.server) so WebGL can read the images. */
window.SAVA_PHOTOS = {
  // depth: a subject mask with a soft relief, made by separating the model from the white runway wall
  depth: { src: "img/look-01.jpg", depth: "img/look-01-depth.png" },
  // 36-frame turntables (6x6 sprites) cut from her July 2025 story clips. Colour names are descriptions.
  tees: [
    { sprite: "img/tee-2.jpg", name: "Black, graffiti logo" },
    { sprite: "img/tee-1.jpg", name: "Ash" },
    { sprite: "img/tee-3.jpg", name: "Sage", bg: "#bcb9c0" },
    { sprite: "img/tee-4.jpg", name: "Bone, bordeaux block" },
    { sprite: "img/tee-5.jpg", name: "Black, classic" },
    { sprite: "img/tee-6.jpg", name: "Cloud" },
    { sprite: "img/tee-7.jpg", name: "Charcoal" },
    { sprite: "img/tee-8.jpg", name: "Black, tonal" },
    { sprite: "img/tee-9.jpg", name: "Khaki" },
  ],
};
