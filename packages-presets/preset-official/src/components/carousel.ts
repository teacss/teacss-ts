import type { CustomShortcut } from "../types";

export const carouselShortcuts: CustomShortcut[] = [
  ["carousel-root", ["pos:relative", "w:100%", "min-inline-size:0"]],
  ["carousel", ["scroll-x", "d:flex", "overflow-y:hidden", "scroll-snap-type:x-mandatory", "scrollbar-width:none", "scroll-behavior:smooth", "scroll-behavior:auto@motion-reduce", "d:none@[&::-webkit-scrollbar]", "p:1", "scroll-p:1"]],
  ["carousel--vertical", ["flex-direction:column@[.carousel&]", "scroll-y@[.carousel&]", "overflow-x:hidden@[.carousel&]", "scroll-snap-type:y-mandatory@[.carousel&]"]],
  ["carousel-item", ["d:flex", "flex:none", "min-inline-size:0", "scroll-snap-align:start", "scroll-snap-stop:always"]],
  ["carousel-control", ["pos:absolute"]],
  ["carousel-control--start", ["i-y:0", "m-y:auto", "i-s:1", "i-s:-12@md"]],
  ["carousel-control--end", ["i-y:0", "m-y:auto", "i-e:1", "i-e:-12@md"]],
  ["carousel--paged", ["d:grid@[.carousel&]", "overflow:hidden@[.carousel&]", "scroll-snap-type:none@[.carousel&]", "min-inline-size:0@[.carousel&>.carousel-item]"]],
  ["carousel-nav", ["stack-row", "flex-wrap:wrap", "gap:2", "min-inline-size:0"]],
  ["carousel-position", ["label-2x", "font-variant-numeric:tabular-nums", "m-x:auto"]],
];
