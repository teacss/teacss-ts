import type { CustomShortcut } from "../types";

export const tableShortcuts: CustomShortcut[] = [
  ["table-scroll", ["scroll-x", "w:100%"]],
  [
    "table",
    [
      "font-size:2x",
      "line-height:3x",
      "font-variant-numeric:tabular-nums",
      "w:100%",
      "border-collapse:separate",
      "border-spacing:0",
      "text-align:start",
      "vertical-align:middle@[:where(&)_:is(th,td)]",
      "p-y:3@[:where(&)_:is(th,td)]",
      "p-x:4@[:where(&)_:is(th,td)]",
      "text-align:start@[:where(&)_:is(th,td)]",
      "white-space:nowrap@[:where(&)_th]",
      "font-weight:5x@[:where(&)_th]",
      "font-weight:5x@[:where(&)_tfoot]",
    ],
  ],
  ["table-row", ["border-n-width:1@[:where(&)_:is(th,td)]"]],
  ["table-body", ["border-n-width:0@[:where(&)>tr:last-child>:is(th,td)]"]],
  ["table-footer", ["border-u-width:1@[:where(&)>tr:first-child>:is(th,td)]", "border-n-width:0@[:where(&)>tr:last-child>:is(th,td)]"]],
  ["table-numeric", ["white-space:nowrap", "text-align:end"]],
  ["table-caption", ["caption-side:bottom", "m-u:4", "text-align:start", "font-size:2x", "line-height:3x"]],
  ["table--pin-rows", ["pos:sticky@[:where(&)_thead]", "i-t:0@[:where(&)_thead]", "z-index:1@[:where(&)_thead]", "pos:sticky@[:where(&)_tfoot]", "i-b:0@[:where(&)_tfoot]", "z-index:1@[:where(&)_tfoot]"]],
  ["table--pin-cols", ["pos:sticky@[:where(&)_tbody_th]", "i-s:0@[:where(&)_tbody_th]", "z-index:1@[:where(&)_tbody_th]", "pos:sticky@[:where(&)_:is(thead,tfoot)_tr_>_:first-child]", "i-s:0@[:where(&)_:is(thead,tfoot)_tr_>_:first-child]", "z-index:2@[:where(&)_:is(thead,tfoot)_tr_>_:first-child]"]],
];
