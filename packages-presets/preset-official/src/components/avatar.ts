import { elementDisplay } from "../display";
import type { CustomShortcut } from "../types";

export const avatarShortcuts: CustomShortcut[] = [
  [
    "avatar",
    [
      "inline-centered",
      "pos:relative",
      "flex-shrink:0",
      "align-self:center",
      "aspect-ratio:square",
      "font-size:1x",
      "font-weight:5x",
      "w:8",
      "w:7@sm",
      "overflow:hidden",
      "rd:50%",
      elementDisplay("block", "@[:where(&)_img]"),
      "w:100%@[:where(&)_img]",
      "h:100%@[:where(&)_img]",
      "object-fit:cover@[:where(&)_img]",
      "pos:relative@[:where(&)_img]",
      "z-index:1@[:where(&)_img]",
      elementDisplay("none", "@[:where(&)_img[data-avatar-hidden]]"),
    ],
  ],
  ["avatar-image", ["pos:relative", "z-index:1", elementDisplay("block"), "w:100%", "h:100%", "rd:inherit", "object-fit:cover", elementDisplay("none", "@data-avatar-hidden")]],
  ["avatar-fallback", ["centered", "pos:absolute", "i:0", "rd:50%", "font-weight:5x", "line-height:1", elementDisplay("none", "@data-avatar-hidden")]],
  ["avatar-group", ["inline-hstack", "border-width:2@[&_>_*]", "m-s:-2@[&_>_*_+_*]"]],
  ["avatar-group--ring", ["border-width:0@[.avatar-group&_>_.avatar]", "shadow-outline-width:2@[.avatar-group&_>_.avatar]", "m-s:0@[.avatar-group&_>_.avatar]", "m-s:-2@[.avatar-group&_>_.avatar:not([hidden])_~_.avatar:not([hidden])]"]],
];
