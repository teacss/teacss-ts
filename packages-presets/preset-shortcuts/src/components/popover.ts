import type { CustomShortcut } from "../types";

export const popoverShortcuts: CustomShortcut[] = [
  ["popover", ["d:contents"]],
  ["popover-content", ["d:none", "d:flex@[:popover-open]", "pos:fixed", "i:auto", "m:2", "w:[min(20rem,calc(100vw_-_2rem))]", "max-w:[calc(100vw_-_2rem)]", "max-h:[calc(100dvh_-_2rem)]", "flex-direction:column", "gap:4", "overflow:auto", "overscroll-behavior:contain", "rd:4x", "border-width:1", "p:4"]],
  ["popover-header", ["vstack", "gap:2", "text-align:start"]],
  ["popover-title", ["heading-inherit", "m:0", "font-size:4x", "line-height:4x", "font-size:3x@sm", "line-height:3x@sm", "font-weight:6x"]],
  ["popover-description", ["text-description"]],
  ["popover-content--u", ["position-area:block-start", "position-try:flip-block"]],
  ["popover-content--u-s", ["position-area:[block-start_span-inline-end]", "position-try:flip-block"]],
  ["popover-content--u-e", ["position-area:[block-start_span-inline-start]", "position-try:flip-block"]],
  ["popover-content--e", ["position-area:inline-end", "position-try:flip-inline"]],
  ["popover-content--e-u", ["position-area:[inline-end_span-block-end]", "position-try:flip-inline"]],
  ["popover-content--e-n", ["position-area:[inline-end_span-block-start]", "position-try:flip-inline"]],
  ["popover-content--n", ["position-area:block-end", "position-try:flip-block"]],
  ["popover-content--n-s", ["position-area:[block-end_span-inline-end]", "position-try:flip-block"]],
  ["popover-content--n-e", ["position-area:[block-end_span-inline-start]", "position-try:flip-block"]],
  ["popover-content--s", ["position-area:inline-start", "position-try:flip-inline"]],
  ["popover-content--s-u", ["position-area:[inline-start_span-block-end]", "position-try:flip-inline"]],
  ["popover-content--s-n", ["position-area:[inline-start_span-block-start]", "position-try:flip-inline"]],
];
