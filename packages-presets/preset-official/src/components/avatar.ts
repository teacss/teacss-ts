import type { CustomShortcut } from "../types";

export const avatarShortcuts: CustomShortcut[] = [
  [
    "avatar",
    [
      "center-flex-inline",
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
      "d:block@[:where(&)_img]",
      "w:100%@[:where(&)_img]",
      "h:100%@[:where(&)_img]",
      "object-fit:cover@[:where(&)_img]",
      "pos:relative@[:where(&)_img]",
      "z-index:1@[:where(&)_img]",
      "d:none@[:where(&)_img[data-avatar-hidden]]",
    ],
  ],
  ["avatar-image", ["pos:relative", "z-index:1", "d:block", "w:100%", "h:100%", "rd:inherit", "object-fit:cover", "d:none@data-avatar-hidden"]],
  ["avatar-fallback", ["center-flex", "pos:absolute", "i:0", "rd:inherit", "font-weight:5x", "line-height:1", "d:none@data-avatar-hidden"]],
  ["avatar-group", ["stack-row-inline", "border-width:2@[&_>_*]", "m-s:-2@[&_>_:where(:not([hidden]))_~_:where(:not([hidden]))]"]],
  ["avatar-group--ring", ["border-width:0@[.avatar-group&_>_.avatar]", "shadow-outline-width:2@[.avatar-group&_>_.avatar]", "m-s:0@[.avatar-group&_>_.avatar]", "m-s:-2@[.avatar-group&_>_.avatar:not([hidden])_~_.avatar:not([hidden])]"]],
];
