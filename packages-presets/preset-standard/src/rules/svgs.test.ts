import { describe, expect, it } from "bun:test";
import { createAutocomplete } from "@teacss/autocomplete";
import { createGenerator } from "@teacss/core";
import { assertMerge, assertRule, testerPromise } from "../../tests/testers";
import { presetStandard } from "../index";

describe("fill-color (SVG fill color)", () => {
  assertRule("fill-color:none", "");
  assertRule("fill-color:mauve", "");
  assertRule("fill-color:mauve-500", ".fill-color\\:mauve-500{fill:var(--color-mauve-500);}");
  assertRule("fill-color:red-800", ".fill-color\\:red-800{fill:var(--color-red-800);}");
  assertRule("fill-color:red", ".fill-color\\:red{fill:red;}");
  assertRule("fill-color:transparent", ".fill-color\\:transparent{fill:transparent;}");
  assertRule("fill-color:current", ".fill-color\\:current{fill:currentColor;}");

  assertRule("fill-color:#abc", ".fill-color\\:\\#abc{fill:#abc;}");
  assertRule("fill-color:#abcd", ".fill-color\\:\\#abcd{fill:#abcd;}");
  assertRule("fill-color:#aabbcc", ".fill-color\\:\\#aabbcc{fill:#aabbcc;}");
  assertRule("fill-color:#aabbccdd", ".fill-color\\:\\#aabbccdd{fill:#aabbccdd;}");
  assertRule("fill-color:#ggg", "");
  assertRule("fill-color:#12", "");

  assertRule("fill-color:#abc/50", ".fill-color\\:\\#abc\\/50{fill:color-mix(in oklab, #abc 50%, transparent);}");

  assertRule("fill-color:rgb(0,0,0)", ".fill-color\\:rgb\\(0\\,0\\,0\\){fill:rgb(0,0,0);}");
  assertRule("fill-color:[rgb(1%,2%,3%)]", ".fill-color\\:\\[rgb\\(1\\%\\,2\\%\\,3\\%\\)\\]{fill:rgb(1%,2%,3%);}");
  assertRule("fill-color:[rgb(1,2,3,50%)]", ".fill-color\\:\\[rgb\\(1\\,2\\,3\\,50\\%\\)\\]{fill:rgb(1,2,3,50%);}");
  assertRule("fill-color:[rgb(1,_2%,_3)]", ".fill-color\\:\\[rgb\\(1\\,_2\\%\\,_3\\)\\]{fill:rgb(1, 2%, 3);}");
  assertRule("fill-color:rgb()", "");
  assertRule("fill-color:rgb(1,2,3", "");
  assertRule("fill-color:rgb(nope)", "");
  assertRule("fill-color:red/foo", "");
  assertRule("fill-color:red/9999", "");
  assertRule("fill-color:red/101", "");

  assertRule("fill-color:[#abc]", ".fill-color\\:\\[\\#abc\\]{fill:#abc;}");
  assertRule("fill-color:[var(--brand)]", ".fill-color\\:\\[var\\(--brand\\)\\]{fill:var(--brand);}");
  assertRule("fill-color:[--theme-color()]", ".fill-color\\:\\[--theme-color\\(\\)\\]{fill:--theme-color();}");
  assertRule("fill-color:[color-interpolate(50%,_0%:_red,_100%:_blue)]", ".fill-color\\:\\[color-interpolate\\(50\\%\\,_0\\%\\:_red\\,_100\\%\\:_blue\\)\\]{fill:color-interpolate(50%, 0%: red, 100%: blue);}");
  assertRule("fill-color:[first-valid(red,_blue)]", ".fill-color\\:\\[first-valid\\(red\\,_blue\\)\\]{fill:first-valid(red, blue);}");
  assertRule("fill-color:[random-item(--palette,_red,_blue)]", ".fill-color\\:\\[random-item\\(--palette\\,_red\\,_blue\\)\\]{fill:random-item(--palette, red, blue);}");
  assertRule("fill-color:[var(--品牌)]", ".fill-color\\:\\[var\\(--品牌\\)\\]{fill:var(--品牌);}");
  assertRule("fill-color:[var(--\\31_foo)]", ".fill-color\\:\\[var\\(--\\\\31_foo\\)\\]{fill:var(--\\31 foo);}");
  assertRule("fill-color:[var(--brand,_red,_blue)]", ".fill-color\\:\\[var\\(--brand\\,_red\\,_blue\\)\\]{fill:var(--brand, red, blue);}");
  assertRule("fill-color:[var(--brand,)]", ".fill-color\\:\\[var\\(--brand\\,\\)\\]{fill:var(--brand,);}");
  assertRule("fill-color:[env(--brand)]", ".fill-color\\:\\[env\\(--brand\\)\\]{fill:env(--brand);}");
  assertRule("fill-color:[env(foo,_red,_blue)]", ".fill-color\\:\\[env\\(foo\\,_red\\,_blue\\)\\]{fill:env(foo, red, blue);}");
  assertRule("fill-color:[env(foo_+1)]", ".fill-color\\:\\[env\\(foo_\\+1\\)\\]{fill:env(foo +1);}");
  assertRule("fill-color:[env(foo_-1)]", ".fill-color\\:\\[env\\(foo_-1\\)\\]{fill:env(foo_-1);}");
  assertRule("fill-color:[env(initial)]", ".fill-color\\:\\[env\\(initial\\)\\]{fill:env(initial);}");
  assertRule("fill-color:[env(-)]", ".fill-color\\:\\[env\\(-\\)\\]{fill:env(-);}");
  assertRule("fill-color:[color-mix(in_oklab,_red,_blue)]", ".fill-color\\:\\[color-mix\\(in_oklab\\,_red\\,_blue\\)\\]{fill:color-mix(in oklab, red, blue);}");
  assertRule("fill-color:[color-mix(in_lab,_red,_blue)]", ".fill-color\\:\\[color-mix\\(in_lab\\,_red\\,_blue\\)\\]{fill:color-mix(in lab, red, blue);}");
  assertRule("fill-color:[color-mix(40%_red,_blue)]", ".fill-color\\:\\[color-mix\\(40\\%_red\\,_blue\\)\\]{fill:color-mix(40% red, blue);}");
  assertRule("fill-color:[color-mix(red,_60%_blue)]", ".fill-color\\:\\[color-mix\\(red\\,_60\\%_blue\\)\\]{fill:color-mix(red, 60% blue);}");
  assertRule("fill-color:[color-mix(red_calc(20%_+_5%),_blue)]", ".fill-color\\:\\[color-mix\\(red_calc\\(20\\%_\\+_5\\%\\)\\,_blue\\)\\]{fill:color-mix(red calc(20% + 5%), blue);}");
  assertRule("fill-color:[color-mix(red_calc(1),_blue)]", ".fill-color\\:\\[color-mix\\(red_calc\\(1\\)\\,_blue\\)\\]{fill:color-mix(red calc(1), blue);}");
  assertRule("fill-color:[color-mix(red_calc(10deg),_blue)]", ".fill-color\\:\\[color-mix\\(red_calc\\(10deg\\)\\,_blue\\)\\]{fill:color-mix(red calc(10deg), blue);}");
  assertRule("fill-color:[color-mix(red_var(nope),_blue)]", ".fill-color\\:\\[color-mix\\(red_var\\(nope\\)\\,_blue\\)\\]{fill:color-mix(red var(nope), blue);}");
  assertRule("fill-color:[color-mix(red_env(-),_blue)]", ".fill-color\\:\\[color-mix\\(red_env\\(-\\)\\,_blue\\)\\]{fill:color-mix(red env(-), blue);}");
  assertRule("fill-color:[color-mix(20%_red_40%,_blue)]", ".fill-color\\:\\[color-mix\\(20\\%_red_40\\%\\,_blue\\)\\]{fill:color-mix(20% red 40%, blue);}");
  assertRule("fill-color:[color-mix(in_banana,_red,_blue)]", ".fill-color\\:\\[color-mix\\(in_banana\\,_red\\,_blue\\)\\]{fill:color-mix(in banana, red, blue);}");
  assertRule("fill-color:[color-mix(red_1,_blue_1)]", ".fill-color\\:\\[color-mix\\(red_1\\,_blue_1\\)\\]{fill:color-mix(red 1, blue 1);}");
  assertRule("fill-color:[color-layers(red,_blue)]", ".fill-color\\:\\[color-layers\\(red\\,_blue\\)\\]{fill:color-layers(red, blue);}");
  assertRule("fill-color:[color-layers(red)]", ".fill-color\\:\\[color-layers\\(red\\)\\]{fill:color-layers(red);}");
  assertRule("fill-color:[color-layers(unknown,_red,_blue)]", ".fill-color\\:\\[color-layers\\(unknown\\,_red\\,_blue\\)\\]{fill:color-layers(unknown, red, blue);}");
  assertRule("fill-color:[color-layers(plus-lighter,_red,_blue)]", ".fill-color\\:\\[color-layers\\(plus-lighter\\,_red\\,_blue\\)\\]{fill:color-layers(plus-lighter, red, blue);}");
  assertRule("fill-color:[color(display-p3_1_0_0)]", ".fill-color\\:\\[color\\(display-p3_1_0_0\\)\\]{fill:color(display-p3 1 0 0);}");
  assertRule("fill-color:[color(--印刷_0_1_0)]", ".fill-color\\:\\[color\\(--印刷_0_1_0\\)\\]{fill:color(--印刷 0 1 0);}");
  assertRule("fill-color:[color-mix(in_--印刷,_red,_blue)]", ".fill-color\\:\\[color-mix\\(in_--印刷\\,_red\\,_blue\\)\\]{fill:color-mix(in --印刷, red, blue);}");
  assertRule("fill-color:[color-mix(\\69_n_--印刷,_red,_blue)]", ".fill-color\\:\\[color-mix\\(\\\\69_n_--印刷\\,_red\\,_blue\\)\\]{fill:color-mix(\\69 n --印刷, red, blue);}");
  assertRule("fill-color:[color-mix(in_rec2100-pq,_red,_blue)]", ".fill-color\\:\\[color-mix\\(in_rec2100-pq\\,_red\\,_blue\\)\\]{fill:color-mix(in rec2100-pq, red, blue);}");
  assertRule("fill-color:[color-mix(in_rec2100-hlg,_red,_blue)]", ".fill-color\\:\\[color-mix\\(in_rec2100-hlg\\,_red\\,_blue\\)\\]{fill:color-mix(in rec2100-hlg, red, blue);}");
  assertRule("fill-color:[color-mix(in_rec2100-linear,_red,_blue)]", ".fill-color\\:\\[color-mix\\(in_rec2100-linear\\,_red\\,_blue\\)\\]{fill:color-mix(in rec2100-linear, red, blue);}");
  assertRule("fill-color:[color-mix(in_ictcp,_red,_blue)]", ".fill-color\\:\\[color-mix\\(in_ictcp\\,_red\\,_blue\\)\\]{fill:color-mix(in ictcp, red, blue);}");
  assertRule("fill-color:[color-mix(in_jzazbz,_red,_blue)]", ".fill-color\\:\\[color-mix\\(in_jzazbz\\,_red\\,_blue\\)\\]{fill:color-mix(in jzazbz, red, blue);}");
  assertRule("fill-color:[color-mix(in_jzczhz,_red,_blue)]", ".fill-color\\:\\[color-mix\\(in_jzczhz\\,_red\\,_blue\\)\\]{fill:color-mix(in jzczhz, red, blue);}");
  assertRule("fill-color:[color(from_red_srgb_r_g_b)]", ".fill-color\\:\\[color\\(from_red_srgb_r_g_b\\)\\]{fill:color(from red srgb r g b);}");
  assertRule("fill-color:[rgb(f\\72_om_red_r_g_b)]", ".fill-color\\:\\[rgb\\(f\\\\72_om_red_r_g_b\\)\\]{fill:rgb(f\\72 om red r g b);}");
  assertRule("fill-color:[rgb(from_red_\\r_g_b)]", ".fill-color\\:\\[rgb\\(from_red_\\\\r_g_b\\)\\]{fill:rgb(from red \\r g b);}");
  assertRule("fill-color:[color(from_red_--印刷_c_m_y_k)]", ".fill-color\\:\\[color\\(from_red_--印刷_c_m_y_k\\)\\]{fill:color(from red --印刷 c m y k);}");
  assertRule("fill-color:[color(from_red_srgb_x_y_z)]", ".fill-color\\:\\[color\\(from_red_srgb_x_y_z\\)\\]{fill:color(from red srgb x y z);}");
  assertRule("fill-color:[color(from_red_display-p3_x_y_z)]", ".fill-color\\:\\[color\\(from_red_display-p3_x_y_z\\)\\]{fill:color(from red display-p3 x y z);}");
  assertRule("fill-color:[color(from_red_xyz_x_y_z)]", ".fill-color\\:\\[color\\(from_red_xyz_x_y_z\\)\\]{fill:color(from red xyz x y z);}");
  assertRule("fill-color:[color(from_red_xyz_r_g_b)]", ".fill-color\\:\\[color\\(from_red_xyz_r_g_b\\)\\]{fill:color(from red xyz r g b);}");
  assertRule("fill-color:[color(from_red_xyz-d65_r_g_b)]", ".fill-color\\:\\[color\\(from_red_xyz-d65_r_g_b\\)\\]{fill:color(from red xyz-d65 r g b);}");
  assertRule("fill-color:[color(lab_1_2_3)]", ".fill-color\\:\\[color\\(lab_1_2_3\\)\\]{fill:color(lab 1 2 3);}");
  assertRule("fill-color:[color(hsl_1_2_3)]", ".fill-color\\:\\[color\\(hsl_1_2_3\\)\\]{fill:color(hsl 1 2 3);}");
  assertRule("fill-color:[lab(1,2,3)]", ".fill-color\\:\\[lab\\(1\\,2\\,3\\)\\]{fill:lab(1,2,3);}");
  assertRule("fill-color:[hwb(1,2,3)]", ".fill-color\\:\\[hwb\\(1\\,2\\,3\\)\\]{fill:hwb(1,2,3);}");
  assertRule("fill-color:[hsl(50_40%_50%)]", ".fill-color\\:\\[hsl\\(50_40\\%_50\\%\\)\\]{fill:hsl(50 40% 50%);}");
  assertRule("fill-color:[hsl(calc(1turn_/_2)_50%_50%)]", ".fill-color\\:\\[hsl\\(calc\\(1turn_\\/_2\\)_50\\%_50\\%\\)\\]{fill:hsl(calc(1turn / 2) 50% 50%);}");
  assertRule("fill-color:[hsl(asin(1)_50%_50%)]", ".fill-color\\:\\[hsl\\(asin\\(1\\)_50\\%_50\\%\\)\\]{fill:hsl(asin(1) 50% 50%);}");
  assertRule("fill-color:[hsl(acos(0)_50%_50%)]", ".fill-color\\:\\[hsl\\(acos\\(0\\)_50\\%_50\\%\\)\\]{fill:hsl(acos(0) 50% 50%);}");
  assertRule("fill-color:[hsl(calc(1%)_50%_50%)]", ".fill-color\\:\\[hsl\\(calc\\(1\\%\\)_50\\%_50\\%\\)\\]{fill:hsl(calc(1%) 50% 50%);}");
  assertRule("fill-color:[hsl(atan2(1px,_1%)_50%_50%)]", ".fill-color\\:\\[hsl\\(atan2\\(1px\\,_1\\%\\)_50\\%_50\\%\\)\\]{fill:hsl(atan2(1px, 1%) 50% 50%);}");
  assertRule("fill-color:[hsl(0,1%,1%)]", ".fill-color\\:\\[hsl\\(0\\,1\\%\\,1\\%\\)\\]{fill:hsl(0,1%,1%);}");
  assertRule("fill-color:[hsl(0,_1,_1)]", ".fill-color\\:\\[hsl\\(0\\,_1\\,_1\\)\\]{fill:hsl(0, 1, 1);}");
  assertRule("fill-color:[hsl(50%_40%_50%)]", ".fill-color\\:\\[hsl\\(50\\%_40\\%_50\\%\\)\\]{fill:hsl(50% 40% 50%);}");
  assertRule("fill-color:[hsl(50%,40%,50%)]", ".fill-color\\:\\[hsl\\(50\\%\\,40\\%\\,50\\%\\)\\]{fill:hsl(50%,40%,50%);}");
  assertRule("fill-color:[lch(50%_20_25)]", ".fill-color\\:\\[lch\\(50\\%_20_25\\)\\]{fill:lch(50% 20 25);}");
  assertRule("fill-color:[lch(50%_20_25%)]", ".fill-color\\:\\[lch\\(50\\%_20_25\\%\\)\\]{fill:lch(50% 20 25%);}");
  assertRule("fill-color:[device-cmyk(0,0,0,1)]", ".fill-color\\:\\[device-cmyk\\(0\\,0\\,0\\,1\\)\\]{fill:device-cmyk(0,0,0,1);}");
  assertRule("fill-color:[device-cmyk(0%,_0,_0,_0)]", ".fill-color\\:\\[device-cmyk\\(0\\%\\,_0\\,_0\\,_0\\)\\]{fill:device-cmyk(0%, 0, 0, 0);}");
  assertRule("fill-color:[device-cmyk(from_red_c_m_y_k)]", ".fill-color\\:\\[device-cmyk\\(from_red_c_m_y_k\\)\\]{fill:device-cmyk(from red c m y k);}");
  assertRule("fill-color:[alpha(from_red_/_50%)]", ".fill-color\\:\\[alpha\\(from_red_\\/_50\\%\\)\\]{fill:alpha(from red / 50%);}");
  assertRule("fill-color:[ictcp(50%_0_0)]", ".fill-color\\:\\[ictcp\\(50\\%_0_0\\)\\]{fill:ictcp(50% 0 0);}");
  assertRule("fill-color:[jzazbz(from_red_j_a_b)]", ".fill-color\\:\\[jzazbz\\(from_red_j_a_b\\)\\]{fill:jzazbz(from red j a b);}");
  assertRule("fill-color:[jzazbz(from_red_jz_az_bz)]", ".fill-color\\:\\[jzazbz\\(from_red_jz_az_bz\\)\\]{fill:jzazbz(from red jz az bz);}");
  assertRule("fill-color:[jzczhz(from_red_j_c_h)]", ".fill-color\\:\\[jzczhz\\(from_red_j_c_h\\)\\]{fill:jzczhz(from red j c h);}");
  assertRule("fill-color:[jzczhz(from_red_jz_cz_hz)]", ".fill-color\\:\\[jzczhz\\(from_red_jz_cz_hz\\)\\]{fill:jzczhz(from red jz cz hz);}");
  assertRule("fill-color:[color-hdr(red_0,_blue_2)]", ".fill-color\\:\\[color-hdr\\(red_0\\,_blue_2\\)\\]{fill:color-hdr(red 0, blue 2);}");
  assertRule("fill-color:[color-hdr(red,_blue)]", ".fill-color\\:\\[color-hdr\\(red\\,_blue\\)\\]{fill:color-hdr(red, blue);}");
  assertRule("fill-color:[color-hdr(red_-0,_2_blue)]", ".fill-color\\:\\[color-hdr\\(red_-0\\,_2_blue\\)\\]{fill:color-hdr(red -0, 2 blue);}");
  assertRule("fill-color:[color-hdr(var(--h1)_red,_blue_calc(1_+_1))]", ".fill-color\\:\\[color-hdr\\(var\\(--h1\\)_red\\,_blue_calc\\(1_\\+_1\\)\\)\\]{fill:color-hdr(var(--h1) red, blue calc(1 + 1));}");
  assertRule("fill-color:[color-hdr(red_calc(1px),_blue_2)]", ".fill-color\\:\\[color-hdr\\(red_calc\\(1px\\)\\,_blue_2\\)\\]{fill:color-hdr(red calc(1px), blue 2);}");
  assertRule("fill-color:[color-hdr(red_1,_blue_1)]", ".fill-color\\:\\[color-hdr\\(red_1\\,_blue_1\\)\\]{fill:color-hdr(red 1, blue 1);}");
  assertRule("fill-color:[hdr-color(red_0,_blue_2)]", ".fill-color\\:\\[hdr-color\\(red_0\\,_blue_2\\)\\]{fill:hdr-color(red 0, blue 2);}");
  assertRule("stroke-color:[color-layers(multiply,_red,_blue)]", ".stroke-color\\:\\[color-layers\\(multiply\\,_red\\,_blue\\)\\]{stroke:color-layers(multiply, red, blue);}");
  assertRule("fill-color:$x", ".fill-color\\:\\$x{fill:var(--x);}");
  assertRule("fill-color:red-800/50", ".fill-color\\:red-800\\/50{fill:color-mix(in oklab, var(--color-red-800) 50%, transparent);}");

  assertRule("fill-color:[url(#g)]", ".fill-color\\:\\[url\\(\\#g\\)\\]{fill:url(#g);}");
  assertRule("fill-color:[url(#g)_red]", ".fill-color\\:\\[url\\(\\#g\\)_red\\]{fill:url(#g) red;}");

  assertRule("fill-color:[currentColor]", ".fill-color\\:\\[currentColor\\]{fill:currentColor;}");
  assertRule("fill-color:[r\\65_d]", ".fill-color\\:\\[r\\\\65_d\\]{fill:r\\65 d;}");
  assertRule("fill-color:[r\\67_b(0_0_0)]", ".fill-color\\:\\[r\\\\67_b\\(0_0_0\\)\\]{fill:r\\67 b(0 0 0);}");
  assertRule("fill-color:[current]", ".fill-color\\:\\[current\\]{fill:current;}");
  assertRule("fill-color:[$x]", ".fill-color\\:\\[\\$x\\]{fill:$x;}");
  assertRule("fill-color:[red-800]", ".fill-color\\:\\[red-800\\]{fill:red-800;}");
  assertRule("fill-color:[color-mix(current,_red)]", ".fill-color\\:\\[color-mix\\(current\\,_red\\)\\]{fill:color-mix(current, red);}");
  assertRule("fill-color:[color-mix($x,_red)]", ".fill-color\\:\\[color-mix\\(\\$x\\,_red\\)\\]{fill:color-mix($x, red);}");

  assertRule("fill-color:[rgb(calc(10%_+_5%)_0_0)]", ".fill-color\\:\\[rgb\\(calc\\(10\\%_\\+_5\\%\\)_0_0\\)\\]{fill:rgb(calc(10% + 5%) 0 0);}");
  assertRule("fill-color:[rgb(progress(50,_0,_100)_0_0)]", ".fill-color\\:\\[rgb\\(progress\\(50\\,_0\\,_100\\)_0_0\\)\\]{fill:rgb(progress(50, 0, 100) 0 0);}");
  assertRule("fill-color:[rgb(clamp(none,_50%,_100%)_0_0)]", ".fill-color\\:\\[rgb\\(clamp\\(none\\,_50\\%\\,_100\\%\\)_0_0\\)\\]{fill:rgb(clamp(none, 50%, 100%) 0 0);}");
  assertRule("fill-color:[rgb(clamp(0%,_50%,_none)_0_0)]", ".fill-color\\:\\[rgb\\(clamp\\(0\\%\\,_50\\%\\,_none\\)_0_0\\)\\]{fill:rgb(clamp(0%, 50%, none) 0 0);}");
  assertRule("fill-color:[rgb(attr(data-r_number)_0_0)]", ".fill-color\\:\\[rgb\\(attr\\(data-r_number\\)_0_0\\)\\]{fill:rgb(attr(data-r number) 0 0);}");
  assertRule("fill-color:[rgb(attr(data-r_type(<number>))_0_0)]", ".fill-color\\:\\[rgb\\(attr\\(data-r_type\\(\\<number\\>\\)\\)_0_0\\)\\]{fill:rgb(attr(data-r type(<number>)) 0 0);}");
  assertRule("fill-color:[hsl(attr(data-h_deg)_50%_50%)]", ".fill-color\\:\\[hsl\\(attr\\(data-h_deg\\)_50\\%_50\\%\\)\\]{fill:hsl(attr(data-h deg) 50% 50%);}");
  assertRule("fill-color:[rgb(calc(nope)_0_0)]", ".fill-color\\:\\[rgb\\(calc\\(nope\\)_0_0\\)\\]{fill:rgb(calc(nope) 0 0);}");
  assertRule("fill-color:[rgb(calc(1deg)_0_0)]", ".fill-color\\:\\[rgb\\(calc\\(1deg\\)_0_0\\)\\]{fill:rgb(calc(1deg) 0 0);}");
  assertRule("fill-color:[rgb(atan(1)_0_0)]", ".fill-color\\:\\[rgb\\(atan\\(1\\)_0_0\\)\\]{fill:rgb(atan(1) 0 0);}");
  assertRule("fill-color:[rgb(calc(1+1)_0_0)]", ".fill-color\\:\\[rgb\\(calc\\(1\\+1\\)_0_0\\)\\]{fill:rgb(calc(1 + 1) 0 0);}");
  assertRule("fill-color:[rgb(calc(1-1)_0_0)]", ".fill-color\\:\\[rgb\\(calc\\(1-1\\)_0_0\\)\\]{fill:rgb(calc(1 - 1) 0 0);}");
  assertRule("fill-color:[rgb(calc(1px_*_1px_/_1px_/_1px)_0_0)]", ".fill-color\\:\\[rgb\\(calc\\(1px_\\*_1px_\\/_1px_\\/_1px\\)_0_0\\)\\]{fill:rgb(calc(1px * 1px / 1px / 1px) 0 0);}");
  assertRule("fill-color:[rgb(calc(-var(--r))_0_0)]", ".fill-color\\:\\[rgb\\(calc\\(-var\\(--r\\)\\)_0_0\\)\\]{fill:rgb(calc(-var(--r)) 0 0);}");
  assertRule("fill-color:[rgb(calc(-(1))_0_0)]", ".fill-color\\:\\[rgb\\(calc\\(-\\(1\\)\\)_0_0\\)\\]{fill:rgb(calc(-(1)) 0 0);}");
  assertRule("fill-color:[rgb(sign(calc(1px_+_1%))_0_0)]", ".fill-color\\:\\[rgb\\(sign\\(calc\\(1px_\\+_1\\%\\)\\)_0_0\\)\\]{fill:rgb(sign(calc(1px + 1%)) 0 0);}");
  assertRule("fill-color:[rgb(attr(data-r_type(<angle>))_0_0)]", ".fill-color\\:\\[rgb\\(attr\\(data-r_type\\(\\<angle\\>\\)\\)_0_0\\)\\]{fill:rgb(attr(data-r type(<angle>)) 0 0);}");
  assertRule("fill-color:[rgb(attr(data-r_<number>)_0_0)]", ".fill-color\\:\\[rgb\\(attr\\(data-r_\\<number\\>\\)_0_0\\)\\]{fill:rgb(attr(data-r_<number>) 0 0);}");
  assertRule("fill-color:[rgb(from_red_calc(l)_g_b)]", ".fill-color\\:\\[rgb\\(from_red_calc\\(l\\)_g_b\\)\\]{fill:rgb(from red calc(l) g b);}");
  assertRule("fill-color:[hsl(from_red_atan2(h,_1px)_s_l)]", ".fill-color\\:\\[hsl\\(from_red_atan2\\(h\\,_1px\\)_s_l\\)\\]{fill:hsl(from red atan2(h, 1px) s l);}");

  assertRule("fill-color:context-fill", "");
  assertRule("fill-color:context-stroke", "");

  assertRule("fill-color:inherit", ".fill-color\\:inherit{fill:inherit;}");
});

describe("stroke-color (SVG stroke color)", () => {
  assertRule("stroke-color:mauve", "");
  assertRule("stroke-color:mauve-500", ".stroke-color\\:mauve-500{stroke:var(--color-mauve-500);}");
  assertRule("stroke-color:none", "");
  assertRule("stroke-color:blue-800", ".stroke-color\\:blue-800{stroke:var(--color-blue-800);}");
  assertRule("stroke-color:red", ".stroke-color\\:red{stroke:red;}");
  assertRule("stroke-color:transparent", ".stroke-color\\:transparent{stroke:transparent;}");
  assertRule("stroke-color:current", ".stroke-color\\:current{stroke:currentColor;}");
  assertRule("stroke-color:#abc", ".stroke-color\\:\\#abc{stroke:#abc;}");
  assertRule("stroke-color:#abc/50", ".stroke-color\\:\\#abc\\/50{stroke:color-mix(in oklab, #abc 50%, transparent);}");
  assertRule("stroke-color:blue-800/50", ".stroke-color\\:blue-800\\/50{stroke:color-mix(in oklab, var(--color-blue-800) 50%, transparent);}");
  assertRule("stroke-color:rgb(0,0,0)", ".stroke-color\\:rgb\\(0\\,0\\,0\\){stroke:rgb(0,0,0);}");
  assertRule("stroke-color:rgb()", "");
  assertRule("stroke-color:rgb(1,2,3", "");
  assertRule("stroke-color:context-stroke", "");
  assertRule("stroke-color:context-fill", "");

  assertRule("stroke-color:[#abc]", ".stroke-color\\:\\[\\#abc\\]{stroke:#abc;}");
  assertRule("stroke-color:[red,_blue]", ".stroke-color\\:\\[red\\,_blue\\]{stroke:red, blue;}");
  assertRule("stroke-color:[red,_color-mix(in_oklab,_blue,_white)]", ".stroke-color\\:\\[red\\,_color-mix\\(in_oklab\\,_blue\\,_white\\)\\]{stroke:red, color-mix(in oklab, blue, white);}");
  assertRule("stroke-color:[color-mix(25%_red,_blue)]", ".stroke-color\\:\\[color-mix\\(25\\%_red\\,_blue\\)\\]{stroke:color-mix(25% red, blue);}");
  assertRule("stroke-color:[color(from_red_--print_c_m_y_k)]", ".stroke-color\\:\\[color\\(from_red_--print_c_m_y_k\\)\\]{stroke:color(from red --print c m y k);}");
  assertRule("stroke-color:[color-hdr(red_var(--h1),_blue_2)]", ".stroke-color\\:\\[color-hdr\\(red_var\\(--h1\\)\\,_blue_2\\)\\]{stroke:color-hdr(red var(--h1), blue 2);}");
  assertRule("stroke-color:[var(--brand,_red,_blue)]", ".stroke-color\\:\\[var\\(--brand\\,_red\\,_blue\\)\\]{stroke:var(--brand, red, blue);}");
  assertRule("stroke-color:[red,_rgb(nope)]", ".stroke-color\\:\\[red\\,_rgb\\(nope\\)\\]{stroke:red, rgb(nope);}");
  assertRule("stroke-color:[url(#g)]", ".stroke-color\\:\\[url\\(\\#g\\)\\]{stroke:url(#g);}");
  assertRule("stroke-color:url(#g)", "");
  assertRule("stroke-color:$x", ".stroke-color\\:\\$x{stroke:var(--x);}");
  assertRule("stroke-color:inherit", ".stroke-color\\:inherit{stroke:inherit;}");

  assertRule("stroke-color:2", "");
});

it("suggests SVG palette leaves without exposing unparseable family nodes", async () => {
  const autocomplete = createAutocomplete((await testerPromise).generator);
  const fillSuggestions = await autocomplete.suggest("fill-color:mau");
  const strokeSuggestions = await autocomplete.suggest("stroke-color:mau");
  const namedColorSuggestions = await autocomplete.suggest("fill-color:re");

  expect(fillSuggestions.includes("fill-color:mauve")).toEqual(false);
  expect(fillSuggestions.includes("fill-color:mauve-500")).toEqual(true);
  expect(strokeSuggestions.includes("stroke-color:mauve")).toEqual(false);
  expect(strokeSuggestions.includes("stroke-color:mauve-500")).toEqual(true);
  expect(namedColorSuggestions.includes("fill-color:red")).toEqual(true);

  const customGenerator = await createGenerator(
    {
      presets: [presetStandard({ compileClass: false })],
      theme: { colors: { brand: { "500": "#123456" } } },
    },
    { engine: "ts" },
  );
  const customSuggestions = await createAutocomplete(customGenerator).suggest("fill-color:bra");

  expect(customSuggestions.includes("fill-color:brand")).toEqual(false);
  expect(customSuggestions.includes("fill-color:brand-500")).toEqual(true);
});

describe("stroke-width (explicit) / stroke-color (explicit color escape)", () => {
  assertRule("stroke-width:2", ".stroke-width\\:2{stroke-width:2px;}");
  assertRule("stroke-width:thin", "");
  assertRule("stroke-width:medium", "");
  assertRule("stroke-width:thick", "");
  assertRule("stroke-width:hairline", "");
  assertRule("stroke-width:1/2", ".stroke-width\\:1\\/2{stroke-width:50%;}");
  assertRule("stroke-width:+2", ".stroke-width\\:\\+2{stroke-width:+2px;}");
  assertRule("stroke-width:1e2", ".stroke-width\\:1e2{stroke-width:1e2px;}");
  assertRule("stroke-width:+.5", ".stroke-width\\:\\+\\.5{stroke-width:+.5px;}");
  assertRule("stroke-width:1e-2", ".stroke-width\\:1e-2{stroke-width:1e-2px;}");
  assertRule("stroke-width:1Q", ".stroke-width\\:1Q{stroke-width:1Q;}");
  assertRule("stroke-width:1rpx", "");
  assertRule("stroke-width:[2px]", ".stroke-width\\:\\[2px\\]{stroke-width:2px;}");
  assertRule("stroke-width:[thin,_2px,_10%]", ".stroke-width\\:\\[thin\\,_2px\\,_10\\%\\]{stroke-width:thin, 2px, 10%;}");
  assertRule("stroke-width:[2px,_10%]", ".stroke-width\\:\\[2px\\,_10\\%\\]{stroke-width:2px, 10%;}");
  assertRule("stroke-width:[-2px]", ".stroke-width\\:\\[-2px\\]{stroke-width:-2px;}");
  assertRule("stroke-width:[2px,_-1px]", ".stroke-width\\:\\[2px\\,_-1px\\]{stroke-width:2px, -1px;}");
  assertRule("stroke-width:[-10%]", ".stroke-width\\:\\[-10\\%\\]{stroke-width:-10%;}");
  assertRule("stroke-width:[calc(var(--stroke-width))]", ".stroke-width\\:\\[calc\\(var\\(--stroke-width\\)\\)\\]{stroke-width:calc(var(--stroke-width));}");
  assertRule("stroke-width:[calc(2px)]", ".stroke-width\\:\\[calc\\(2px\\)\\]{stroke-width:calc(2px);}");
  assertRule("stroke-width:[calc(2px_+_10%)]", ".stroke-width\\:\\[calc\\(2px_\\+_10\\%\\)\\]{stroke-width:calc(2px + 10%);}");
  assertRule("stroke-width:[calc-mix(1px,_2px)]", ".stroke-width\\:\\[calc-mix\\(1px\\,_2px\\)\\]{stroke-width:calc-mix(1px, 2px);}");
  assertRule("stroke-width:[calc-mix(1px_20%,_2px_80%)]", ".stroke-width\\:\\[calc-mix\\(1px_20\\%\\,_2px_80\\%\\)\\]{stroke-width:calc-mix(1px 20%, 2px 80%);}");
  assertRule("stroke-width:[calc-mix(1px,_2deg)]", ".stroke-width\\:\\[calc-mix\\(1px\\,_2deg\\)\\]{stroke-width:calc-mix(1px, 2deg);}");
  assertRule("stroke-width:[toggle(1px,_2px)]", ".stroke-width\\:\\[toggle\\(1px\\,_2px\\)\\]{stroke-width:toggle(1px, 2px);}");
  assertRule("stroke-width:[calc-interpolate(50%,_0%:_1px,_100%:_2px)]", ".stroke-width\\:\\[calc-interpolate\\(50\\%\\,_0\\%\\:_1px\\,_100\\%\\:_2px\\)\\]{stroke-width:calc-interpolate(50%, 0%: 1px, 100%: 2px);}");
  assertRule("stroke-width:[attr(data-w_px)]", ".stroke-width\\:\\[attr\\(data-w_px\\)\\]{stroke-width:attr(data-w px);}");
  assertRule("stroke-width:[attr(data-w_type(<length>))]", ".stroke-width\\:\\[attr\\(data-w_type\\(\\<length\\>\\)\\)\\]{stroke-width:attr(data-w type(<length>));}");
  assertRule("stroke-width:[calc(2)]", ".stroke-width\\:\\[calc\\(2\\)\\]{stroke-width:calc(2);}");
  assertRule("stroke-width:$x", ".stroke-width\\:\\$x{stroke-width:var(--x);}");
  assertRule("stroke-width:-1", "");
  assertRule("stroke-width:1/-2", "");
  assertRule("stroke-color:red-800", ".stroke-color\\:red-800{stroke:var(--color-red-800);}");
});

describe("stroke-dasharray / stroke-dashoffset (standard names)", () => {
  assertRule("stroke-dasharray:4", ".stroke-dasharray\\:4{stroke-dasharray:4px;}");
  assertRule("stroke-dasharray:+4", ".stroke-dasharray\\:\\+4{stroke-dasharray:+4px;}");
  assertRule("stroke-dasharray:1e2", ".stroke-dasharray\\:1e2{stroke-dasharray:1e2px;}");
  assertRule("stroke-dasharray:+.5", ".stroke-dasharray\\:\\+\\.5{stroke-dasharray:+.5px;}");
  assertRule("stroke-dasharray:1Q", ".stroke-dasharray\\:1Q{stroke-dasharray:1Q;}");
  assertRule("stroke-dasharray:none", ".stroke-dasharray\\:none{stroke-dasharray:none;}");
  assertRule("stroke-dasharray:[4px_2px]", ".stroke-dasharray\\:\\[4px_2px\\]{stroke-dasharray:4px 2px;}");
  assertRule("stroke-dasharray:[4_2]", ".stroke-dasharray\\:\\[4_2\\]{stroke-dasharray:4 2;}");
  assertRule("stroke-dasharray:[-4_2]", ".stroke-dasharray\\:\\[-4_2\\]{stroke-dasharray:-4 2;}");
  assertRule("stroke-dasharray:[4_-2]", ".stroke-dasharray\\:\\[4_-2\\]{stroke-dasharray:4 -2;}");
  assertRule("stroke-dasharray:[var(--dasharray)]", ".stroke-dasharray\\:\\[var\\(--dasharray\\)\\]{stroke-dasharray:var(--dasharray);}");
  assertRule("stroke-dasharray:[calc(2px)]", ".stroke-dasharray\\:\\[calc\\(2px\\)\\]{stroke-dasharray:calc(2px);}");
  assertRule("stroke-dasharray:[calc(2)]", ".stroke-dasharray\\:\\[calc\\(2\\)\\]{stroke-dasharray:calc(2);}");
  assertRule("stroke-dasharray:$x", ".stroke-dasharray\\:\\$x{stroke-dasharray:var(--x);}");
  assertRule("stroke-dasharray:-4", "");

  assertRule("stroke-dashoffset:2", ".stroke-dashoffset\\:2{stroke-dashoffset:2px;}");
  assertRule("stroke-dashoffset:+2", ".stroke-dashoffset\\:\\+2{stroke-dashoffset:+2px;}");
  assertRule("stroke-dashoffset:1e2", ".stroke-dashoffset\\:1e2{stroke-dashoffset:1e2px;}");
  assertRule("stroke-dashoffset:+2px", ".stroke-dashoffset\\:\\+2px{stroke-dashoffset:+2px;}");
  assertRule("stroke-dashoffset:1e2px", ".stroke-dashoffset\\:1e2px{stroke-dashoffset:1e2px;}");
  assertRule("stroke-dashoffset:1Q", ".stroke-dashoffset\\:1Q{stroke-dashoffset:1Q;}");
  assertRule("stroke-dashoffset:-2", ".stroke-dashoffset\\:-2{stroke-dashoffset:-2px;}");
  assertRule("stroke-dashoffset:[2px]", ".stroke-dashoffset\\:\\[2px\\]{stroke-dashoffset:2px;}");
  assertRule("stroke-dashoffset:$x", ".stroke-dashoffset\\:\\$x{stroke-dashoffset:var(--x);}");

  assertRule("stroke-array:4", "");
  assertRule("stroke-offset:2", "");
});

describe("stroke-linecap / stroke-linejoin (standard names + values)", () => {
  assertRule("stroke-linecap:butt", ".stroke-linecap\\:butt{stroke-linecap:butt;}");
  assertRule("stroke-linecap:round", ".stroke-linecap\\:round{stroke-linecap:round;}");
  assertRule("stroke-linecap:square", ".stroke-linecap\\:square{stroke-linecap:square;}");
  assertRule("stroke-linecap:[round]", ".stroke-linecap\\:\\[round\\]{stroke-linecap:round;}");
  assertRule("stroke-linecap:$x", ".stroke-linecap\\:\\$x{stroke-linecap:var(--x);}");
  assertRule("stroke-linejoin:miter", ".stroke-linejoin\\:miter{stroke-linejoin:miter;}");
  assertRule("stroke-linejoin:bevel", ".stroke-linejoin\\:bevel{stroke-linejoin:bevel;}");
  assertRule("stroke-linejoin:crop", ".stroke-linejoin\\:crop{stroke-linejoin:crop;}");
  assertRule("stroke-linejoin:arcs", ".stroke-linejoin\\:arcs{stroke-linejoin:arcs;}");
  assertRule("stroke-linejoin:fallback", ".stroke-linejoin\\:fallback{stroke-linejoin:fallback;}");
  assertRule("stroke-linejoin:miter-clip", "");
  assertRule("stroke-linejoin:[miter_round]", ".stroke-linejoin\\:\\[miter_round\\]{stroke-linejoin:miter round;}");
  assertRule("stroke-linejoin:$x", ".stroke-linejoin\\:\\$x{stroke-linejoin:var(--x);}");

  assertRule("stroke-cap:round", "");
  assertRule("stroke-join:bevel", "");
  assertRule("stroke-linecap:auto", "");
  assertRule("stroke-linejoin:clip", "");
});

describe("W3C: global keywords", () => {
  assertRule("stroke-width:inherit", ".stroke-width\\:inherit{stroke-width:inherit;}");
  assertRule("stroke-linecap:inherit", ".stroke-linecap\\:inherit{stroke-linecap:inherit;}");
  assertRule("stroke-linejoin:inherit", ".stroke-linejoin\\:inherit{stroke-linejoin:inherit;}");
});

describe("fill-opacity / stroke-opacity", () => {
  assertRule("fill-opacity:0.5", ".fill-opacity\\:0\\.5{fill-opacity:0.5%;}");
  assertRule("fill-opacity:+.5", ".fill-opacity\\:\\+\\.5{fill-opacity:+.5%;}");
  assertRule("fill-opacity:-.5", ".fill-opacity\\:-\\.5{fill-opacity:-.5%;}");
  assertRule("fill-opacity:1e-1", ".fill-opacity\\:1e-1{fill-opacity:1e-1%;}");
  assertRule("fill-opacity:-1e-1", ".fill-opacity\\:-1e-1{fill-opacity:-1e-1%;}");
  assertRule("fill-opacity:50", ".fill-opacity\\:50{fill-opacity:50%;}");
  assertRule("fill-opacity:[var(--o)]", ".fill-opacity\\:\\[var\\(--o\\)\\]{fill-opacity:var(--o);}");
  assertRule("fill-opacity:[1px]", "");
  assertRule("fill-opacity:$x", ".fill-opacity\\:\\$x{fill-opacity:var(--x);}");
  assertRule("stroke-opacity:0.25", ".stroke-opacity\\:0\\.25{stroke-opacity:0.25%;}");
  assertRule("stroke-opacity:-.25", ".stroke-opacity\\:-\\.25{stroke-opacity:-.25%;}");
  assertRule("stroke-opacity:-1e-1", ".stroke-opacity\\:-1e-1{stroke-opacity:-1e-1%;}");
  assertRule("stroke-opacity:+50", ".stroke-opacity\\:\\+50{stroke-opacity:+50%;}");
  assertRule("stroke-opacity:1e2", ".stroke-opacity\\:1e2{stroke-opacity:1e2%;}");
  assertRule("stroke-opacity:75", ".stroke-opacity\\:75{stroke-opacity:75%;}");
  assertRule("stroke-opacity:[1_2]", "");
});

describe("fill-rule / clip-rule / paint-order / stroke-miterlimit", () => {
  assertRule("fill-rule:nonzero", ".fill-rule\\:nonzero{fill-rule:nonzero;}");
  assertRule("fill-rule:evenodd", ".fill-rule\\:evenodd{fill-rule:evenodd;}");
  assertRule("fill-rule:inherit", ".fill-rule\\:inherit{fill-rule:inherit;}");
  assertRule("fill-rule:foo", "");
  assertRule("clip-rule:evenodd", ".clip-rule\\:evenodd{clip-rule:evenodd;}");
  assertRule("clip-rule:nonzero", ".clip-rule\\:nonzero{clip-rule:nonzero;}");

  assertRule("paint-order:normal", ".paint-order\\:normal{paint-order:normal;}");
  assertRule("paint-order:stroke", ".paint-order\\:stroke{paint-order:stroke;}");
  assertRule("paint-order:fill", ".paint-order\\:fill{paint-order:fill;}");
  assertRule("paint-order:markers", ".paint-order\\:markers{paint-order:markers;}");
  assertRule("paint-order:[stroke_fill]", ".paint-order\\:\\[stroke_fill\\]{paint-order:stroke fill;}");

  assertRule("stroke-miterlimit:4", ".stroke-miterlimit\\:4{stroke-miterlimit:4;}");
  assertRule("stroke-miterlimit:1", ".stroke-miterlimit\\:1{stroke-miterlimit:1;}");
  assertRule("stroke-miterlimit:+2", ".stroke-miterlimit\\:\\+2{stroke-miterlimit:+2;}");
  assertRule("stroke-miterlimit:1e2", ".stroke-miterlimit\\:1e2{stroke-miterlimit:1e2;}");
  assertRule("stroke-miterlimit:2.5", ".stroke-miterlimit\\:2\\.5{stroke-miterlimit:2.5;}");
  assertRule("stroke-miterlimit:0.5", "");
  assertRule("stroke-miterlimit:-1", "");
  assertRule("stroke-miterlimit:[2.5]", ".stroke-miterlimit\\:\\[2\\.5\\]{stroke-miterlimit:2.5;}");
  assertRule("stroke-miterlimit:[.5]", "");
  assertRule("stroke-miterlimit:[var(--miterlimit)]", ".stroke-miterlimit\\:\\[var\\(--miterlimit\\)\\]{stroke-miterlimit:var(--miterlimit);}");
  assertRule("stroke-miterlimit:[1%]", "");
  assertRule("stroke-miterlimit:[foo]", "");
  assertRule("stroke-miterlimit:inherit", ".stroke-miterlimit\\:inherit{stroke-miterlimit:inherit;}");
});

it("suggests numeric stroke miter limits", async () => {
  const autocomplete = createAutocomplete((await testerPromise).generator);
  const suggestions = await autocomplete.suggest("stroke-miterlimit:2");

  expect(suggestions.includes("stroke-miterlimit:2")).toEqual(true);
  expect(suggestions.includes("stroke-miterlimit:2.5")).toEqual(true);
  expect(suggestions.includes("stroke-miterlimit:0")).toEqual(false);
});

describe("SVG marker presentation attributes", () => {
  assertRule("marker-start:none", ".marker-start\\:none{marker-start:none;}");
  assertRule("marker-start:url(#arrow-start)", ".marker-start\\:url\\(\\#arrow-start\\){marker-start:url(#arrow-start);}");
  assertRule("marker-start:[url(#arrow-start)]", ".marker-start\\:\\[url\\(\\#arrow-start\\)\\]{marker-start:url(#arrow-start);}");
  // Raw escape hatch: structural checks plus the single-value budget.
  assertRule("marker-start:[foo]", ".marker-start\\:\\[foo\\]{marker-start:foo;}");
  assertRule("marker-start:[none]", ".marker-start\\:\\[none\\]{marker-start:none;}");
  assertRule("marker-end:[var(--m)]", ".marker-end\\:\\[var\\(--m\\)\\]{marker-end:var(--m);}");
  assertRule("marker-start:[none_url(#a)]", "");
  assertRule("marker-start:$start-marker", ".marker-start\\:\\$start-marker{marker-start:var(--start-marker);}");
  assertRule("marker-start:inherit", ".marker-start\\:inherit{marker-start:inherit;}");
  assertRule("marker-start:arrow", "");

  assertRule("marker-mid:none", ".marker-mid\\:none{marker-mid:none;}");
  assertRule("marker-mid:url(#dot)", ".marker-mid\\:url\\(\\#dot\\){marker-mid:url(#dot);}");
  assertRule("marker-mid:[url(#dot)]", ".marker-mid\\:\\[url\\(\\#dot\\)\\]{marker-mid:url(#dot);}");
  assertRule("marker-mid:$mid-marker", ".marker-mid\\:\\$mid-marker{marker-mid:var(--mid-marker);}");
  assertRule("marker-mid:dot", "");

  assertRule("marker-end:none", ".marker-end\\:none{marker-end:none;}");
  assertRule("marker-end:url(#arrow-end)", ".marker-end\\:url\\(\\#arrow-end\\){marker-end:url(#arrow-end);}");
  assertRule("marker-end:[url(#arrow-end)]", ".marker-end\\:\\[url\\(\\#arrow-end\\)\\]{marker-end:url(#arrow-end);}");
  assertRule("marker-end:$end-marker", ".marker-end\\:\\$end-marker{marker-end:var(--end-marker);}");
  assertRule("marker-end:arrow", "");

  assertRule("svg-marker-start:none", "");
  assertRule("svg-marker-mid:none", "");
  assertRule("svg-marker-end:none", "");
});

describe("fill and stroke shorthand utilities are unsupported", () => {
  assertRule("fill:red-800", "");
  assertRule("stroke:red-800", "");
});

describe("merge behavior", () => {
  assertMerge(["fill-color:red-800", "fill-color:blue-800"], "fill-color:blue-800");
  assertMerge(["stroke-color:red-800", "stroke-color:blue-800"], "stroke-color:blue-800");
  assertMerge(["stroke-width:1", "stroke-width:2"], "stroke-width:2");
  assertMerge(["stroke-dasharray:4", "stroke-dasharray:none"], "stroke-dasharray:none");
  assertMerge(["stroke-dashoffset:2", "stroke-dashoffset:[4px]"], "stroke-dashoffset:[4px]");
  assertMerge(["stroke-linecap:butt", "stroke-linecap:round"], "stroke-linecap:round");
  assertMerge(["stroke-linejoin:miter", "stroke-linejoin:bevel"], "stroke-linejoin:bevel");
  assertMerge(["fill-opacity:50", "fill-opacity:75"], "fill-opacity:75");
  assertMerge(["stroke-opacity:0.25", "stroke-opacity:75"], "stroke-opacity:75");
  assertMerge(["fill-rule:nonzero", "fill-rule:evenodd"], "fill-rule:evenodd");
  assertMerge(["clip-rule:evenodd", "clip-rule:nonzero"], "clip-rule:nonzero");
  assertMerge(["paint-order:normal", "paint-order:stroke"], "paint-order:stroke");
  assertMerge(["stroke-miterlimit:4", "stroke-miterlimit:[2.5]"], "stroke-miterlimit:[2.5]");
  assertMerge(["marker-start:none", "marker-start:url(#arrow-start)"], "marker-start:url(#arrow-start)");
  assertMerge(["marker-mid:none", "marker-mid:url(#dot)"], "marker-mid:url(#dot)");
  assertMerge(["marker-end:none", "marker-end:url(#arrow-end)"], "marker-end:url(#arrow-end)");
  assertMerge(["marker-start:url(#arrow-start)", "marker-end:url(#arrow-end)"], "marker-start:url(#arrow-start) marker-end:url(#arrow-end)");

  assertMerge(["fill-color:red-800!", "fill-color:blue-800"], "fill-color:red-800!");
  assertMerge(["fill-color:red-800@hover", "fill-color:blue-800"], "fill-color:red-800@hover fill-color:blue-800");
  assertMerge(["fill-color:red-800@hover", "fill-color:blue-800@hover"], "fill-color:blue-800@hover");
  assertMerge(["fill-color:red-800", "stroke-color:blue-800", "stroke-width:2"], "fill-color:red-800 stroke-color:blue-800 stroke-width:2");
});
