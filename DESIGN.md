---
version: alpha
name: SAVÁ concept site
description: A proposal site for SAVÁ, Sânia Bacar's streetwear label from Maputo. It should feel like her runway, with her own print doing the talking.
colors:
  ground: "#f2f3f1"    # runway white
  ink: "#13295b"       # tile ink, 12.6:1 on ground
  muted: "#5a6275"     # 5.5:1 on ground, 4.8:1 on render grey
  cobalt: "#2259a0"    # print cobalt, the brand field
  white: "#ffffff"     # the print's white strands
  ochre: "#f3a12e"     # patchwork ochre, one job: the order action
  render: "#e4e5e3"    # render grey, the tee-shot backdrop
typography:
  display:
    fontFamily: Anybody (variable, wdth 50–150)
    fontStretch: 125%
    fontWeight: 300
    letterSpacing: 0
  body:
    fontFamily: Schibsted Grotesk (variable)
    fontSize: 18px
    lineHeight: 1.5
rounded:
  photo: 0
  button: 3px
  tee: 2px
spacing:
  gutter: clamp(16px, 4vw, 56px)
  section: clamp(96px, 14vw, 200px)
components:
  button-order:
    backgroundColor: "{colors.ochre}"
    textColor: "{colors.ink}"
    rounded: "{rounded.button}"
    padding: 18px 28px
---

## Overview

SAVÁ is contemporary streetwear from Maputo by Sânia Bacar. The audience is young buyers in Mozambique and South Africa, plus press and stockists. The site's main job is to show the work and start a WhatsApp order.

Every choice comes from her own material, not from "fashion site":
- the white SA Fashion Week SS24 runway wall,
- her two prints, which are the diagonal SAVÁ monogram (structure) and the loose white waves on cobalt (flow),
- the patchwork ochre,
- the grey of her T-shirt renders,
- her wide, crossbar-less logotype.

Her own caption, "Between tension and flow, structure and freedom", is the brief. The two prints are that tension, and she already made them.

## Colors

- **Ground #f2f3f1** is the runway wall. It is cool and not cream, so it avoids SD1.
- **Ink #13295b** is the darkest blue in her prints. Body text and headings use it, never black.
- **Cobalt #2259a0** is sampled from the looks. It is used only as a field (the hero print, the depth stage), never for small text.
- **Ochre #f3a12e** comes from the patchwork set. It has one job, the order action. Ink on ochre is 6.6:1.
- **Render grey #e4e5e3** is the backdrop of her tee renders, so the turntables sit on their own ground.

## Typography

- **Anybody** is set wide (125–140%) and light, the closest kin to her logotype, for display only. Large sizes, sentence case, with no single word picked out.
- **Schibsted Grotesk** is for everything else, at normal width. The two faces differ by width and weight, not by gimmick.
- Scale: 14 / 18 / 24 / 40 / 64 / 112 px.
- The wordmark is an SVG trace of her logo, not a font.

## Layout

- The page is one walk down the runway.
- The hero is the live print, bleeding off the photo it came from. Under it, the text sits on runway white.
- Section widths change with their role: the hero, the show rail and the depth stage are full bleed, while the quote and the timeline use a narrow measure.
- All text is flush left.
- Numbers appear only where the content is a real sequence (the timeline dates).

## Signature

The hero is a WebGL field of her wave print. Where the pointer goes, the waves straighten into the diagonal SAVÁ monogram, with a thin ochre seam between the two. On load the field starts as the monogram and relaxes into waves once. That load is the site's only unprompted motion.

## Motion

- **Unprompted:** the hero load sequence, nothing else.
- **Scroll-scrubbed:** the depth stage, because the point cloud is the content there.
- **Responds to the visitor:** the hero lens, dragging a tee to turn it, and the show rail.
- **Reduced motion:** the print is static and finished, the depth stage shows its final state, and the tees don't idle-spin.

## Refused defaults (do not bring back)

- Near-black ground with a vermilion accent (SD2): the old site had it.
- Mono all-caps eyebrows, numbered (01)–(09) section labels, "·" meta strings, ↗ arrows (SD4, SD6, CP3).
- One italic serif word per headline (SD5/T3), and Instrument Serif (T2).
- Custom cursor, film grain, a 000→100 loader, a scrolling marquee, Lenis scroll-jacking, and a fade-up on every section (M1).
- Invented copy about the city. Every sentence on the page has to be traceable to her posts, her press, or what the photos show.
