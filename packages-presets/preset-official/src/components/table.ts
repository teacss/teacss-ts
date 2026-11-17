import type { CustomShortcut } from "../types";

export const tableShortcuts: CustomShortcut[] = [
  ["table-scroll", ["scroll-x", "w:100%", "overflow:visible@print"]],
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
      // A 32px row plus its 1px line, whatever the cell holds: text centres in
      // the floor, and a 24px control (compact) keeps 4px above and below.
      "p-y:1@[:where(&)_:is(th,td)]",
      "h:[calc(var(--spacing)*8_+_1px)]@[:where(&)_:is(th,td)]",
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
  // A sortable header reserves room for a 12px chevron at the inline end; the
  // consumer attaches the direction looks to aria-sort.
  ["table-sort", ["pos:relative", "p-e:7", "cursor:pointer", "user-select:none", "chevron-down", "pos:absolute@::after", "i-e:3@::after", "i-t:50%@::after", "translate-y:-50%@::after", "opacity:40@::after"]],
  ["table-sort--ascending", ["opacity:100@::after", "rotate:225@::after"], { sort: 1 }],
  ["table-sort--descending", ["opacity:100@::after", "rotate:45@::after"], { sort: 1 }],
  ["table-caption", ["caption-side:bottom", "m-u:3", "text-align:start", "font-size:1x", "line-height:2x"]],
  ["table-cell--pinned", ["pos:sticky", "i-s:[var(--teacss-official-table-pin-offset,0px)]", "z-index:3", "bg-color:inherit"]],
  ["table--pin-rows", ["pos:sticky@[:where(&)_>_thead]", "i-t:0@[:where(&)_>_thead]", "z-index:4@[:where(&)_>_thead]", "pos:sticky@[:where(&)_>_tfoot]", "i-b:0@[:where(&)_>_tfoot]", "z-index:4@[:where(&)_>_tfoot]"]],
  [
    "table--pin-cols",
    [
      "pos:sticky@[:where(&)_>_tbody_>_tr_>_th]",
      "i-s:0@[:where(&)_>_tbody_>_tr_>_th]",
      "z-index:3@[:where(&)_>_tbody_>_tr_>_th]",
      "bg-color:inherit@[:where(&)_>_tbody_>_tr_>_th]",
      "pos:sticky@[:where(&)_>_:is(thead,tfoot)_>_tr_>_:first-child]",
      "i-s:0@[:where(&)_>_:is(thead,tfoot)_>_tr_>_:first-child]",
      "z-index:3@[:where(&)_>_:is(thead,tfoot)_>_tr_>_:first-child]",
      "bg-color:inherit@[:where(&)_>_:is(thead,tfoot)_>_tr_>_:first-child]",
    ],
  ],
];
