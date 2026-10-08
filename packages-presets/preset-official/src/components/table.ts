import type { CustomShortcut } from "../types";

export const tableShortcuts: CustomShortcut[] = [
  ["table-scroll", ["scroll-x", "w:100%"]],
  [
    "table",
    [
      "font-size:2x",
      "line-height:2x",
      "font-variant-numeric:tabular-nums",
      "w:100%",
      "border-collapse:separate",
      "border-spacing:0",
      "text-align:start",
      "vertical-align:middle@[:where(&)_:is(th,td)]",
      "p-y:1.5@[:where(&)_:is(th,td)]",
      "p-x:3@[:where(&)_:is(th,td)]",
      "text-align:start@[:where(&)_:is(th,td)]",
      "white-space:nowrap@[:where(&)_th]",
      "font-size:1x@[:where(&)_thead_th]",
      "font-weight:5x@[:where(&)_th]",
      "font-weight:5x@[:where(&)_tfoot]",
    ],
  ],
  ["table-row", ["border-n-width:1@[:where(&)_>_:is(th,td)]"]],
  ["table-body", ["border-n-width:0@[:where(&)>tr:last-child>:is(th,td)]"]],
  ["table-footer", ["border-u-width:1@[:where(&)>tr:first-child>:is(th,td)]", "border-n-width:0@[:where(&)>tr:last-child>:is(th,td)]"]],
  ["table-numeric", ["white-space:nowrap", "text-align:end"]],
  ["table-caption", ["caption-side:bottom", "m-u:3", "text-align:start", "font-size:1x", "line-height:2x"]],
  ["table--pin-rows", ["pos:sticky@[:where(&)_>_thead]", "i-t:0@[:where(&)_>_thead]", "z-index:1@[:where(&)_>_thead]", "pos:sticky@[:where(&)_>_tfoot]", "i-b:0@[:where(&)_>_tfoot]", "z-index:1@[:where(&)_>_tfoot]"]],
  [
    "table--pin-cols",
    ["pos:sticky@[:where(&)_>_tbody_>_tr_>_th]", "i-s:0@[:where(&)_>_tbody_>_tr_>_th]", "z-index:1@[:where(&)_>_tbody_>_tr_>_th]", "pos:sticky@[:where(&)_>_:is(thead,tfoot)_>_tr_>_:first-child]", "i-s:0@[:where(&)_>_:is(thead,tfoot)_>_tr_>_:first-child]", "z-index:2@[:where(&)_>_:is(thead,tfoot)_>_tr_>_:first-child]"],
  ],
];
