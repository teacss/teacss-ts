import { elementDisplay } from "../display";
import type { CustomShortcut } from "../types";

export const carouselShortcuts: CustomShortcut[] = [
  ["carousel-root", ["pos:relative", "w:100%", "min-inline-size:0"]],
  ["carousel", ["scroll-x", elementDisplay("flex"), "overflow-y:hidden", "scroll-snap-type:x-mandatory", "scrollbar-width:none", "scroll-behavior:smooth", "scroll-behavior:auto@motion-reduce", "d:none@[&::-webkit-scrollbar]", "p-y:1", "m-y:-1"]],
  ["carousel--vertical", ["flex-direction:column@[.carousel&]", "scroll-y@[.carousel&]", "overflow-x:hidden@[.carousel&]", "scroll-snap-type:y-mandatory@[.carousel&]", "p-y:0@[.carousel&]", "m-y:0@[.carousel&]", "p-x:1@[.carousel&]", "m-x:-1@[.carousel&]"]],
  ["carousel-item", [elementDisplay("flex"), "flex:none", "min-inline-size:0", "scroll-snap-align:start", "scroll-snap-stop:always"]],
  ["carousel-control", ["pos:absolute"]],
  ["carousel-control--start", ["i-y:0", "m-y:auto", "i-s:1", "i-s:-12@md"]],
  ["carousel-control--end", ["i-y:0", "m-y:auto", "i-e:1", "i-e:-12@md"]],
  ["carousel-control--top", ["i-x:0", "m-x:auto", "i-t:-12"]],
  ["carousel-control--bottom", ["i-x:0", "m-x:auto", "i-b:-12"]],
];
