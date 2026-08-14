import { describe } from "bun:test";
import { assertMerge, assertRule } from "../../tests/testers";

describe("css speech aural box properties", () => {
  assertRule("pause-before:none", ".pause-before\\:none{pause-before:none;}");
  assertRule("pause-before:strong", ".pause-before\\:strong{pause-before:strong;}");
  assertRule("pause-before:250", ".pause-before\\:250{pause-before:250ms;}");
  assertRule("pause-after:1s", ".pause-after\\:1s{pause-after:1s;}");
  assertRule("pause:[30ms_40ms]", "");
  assertRule("pause:$boundary", "");
  assertRule("pause:inherit", "");
  assertRule("pause:strong", "");
  assertRule("pause-before:[calc(1s+1s)]", ".pause-before\\:\\[calc\\(1s\\+1s\\)\\]{pause-before:calc(1s + 1s);}");
  assertRule("pause-before:[var(--t)]", ".pause-before\\:\\[var\\(--t\\)\\]{pause-before:var(--t);}");
  assertRule("pause-before:[calc(1s*2)]", ".pause-before\\:\\[calc\\(1s\\*2\\)\\]{pause-before:calc(1s * 2);}");
  assertRule("pause-after:[calc(1s+1s)]", ".pause-after\\:\\[calc\\(1s\\+1s\\)\\]{pause-after:calc(1s + 1s);}");
  assertRule("pause-after:[var(--t)]", ".pause-after\\:\\[var\\(--t\\)\\]{pause-after:var(--t);}");
  assertRule("pause-after:[calc(1s*2)]", ".pause-after\\:\\[calc\\(1s\\*2\\)\\]{pause-after:calc(1s * 2);}");
  assertRule("pause-before:-1s", "");
  assertRule("pause-before:[-1s]", ".pause-before\\:\\[-1s\\]{pause-before:-1s;}");
  assertRule("pause-after:-1s", "");
  assertRule("pause-after:[-1s]", ".pause-after\\:\\[-1s\\]{pause-after:-1s;}");
  // Single <time> only: comma lists stay rejected.
  assertRule("pause-before:[1s,2s]", "");

  assertRule("rest-before:x-weak", ".rest-before\\:x-weak{rest-before:x-weak;}");
  assertRule("rest-before:120", ".rest-before\\:120{rest-before:120ms;}");
  assertRule("rest-after:x-strong", ".rest-after\\:x-strong{rest-after:x-strong;}");
  assertRule("rest-before:[calc(1s+1s)]", ".rest-before\\:\\[calc\\(1s\\+1s\\)\\]{rest-before:calc(1s + 1s);}");
  assertRule("rest-before:[var(--t)]", ".rest-before\\:\\[var\\(--t\\)\\]{rest-before:var(--t);}");
  assertRule("rest-before:[calc(1s*2)]", ".rest-before\\:\\[calc\\(1s\\*2\\)\\]{rest-before:calc(1s * 2);}");
  assertRule("rest-after:[calc(1s+1s)]", ".rest-after\\:\\[calc\\(1s\\+1s\\)\\]{rest-after:calc(1s + 1s);}");
  assertRule("rest-after:[var(--t)]", ".rest-after\\:\\[var\\(--t\\)\\]{rest-after:var(--t);}");
  assertRule("rest-after:[calc(1s*2)]", ".rest-after\\:\\[calc\\(1s\\*2\\)\\]{rest-after:calc(1s * 2);}");
  assertRule("rest:[80ms_120ms]", "");
  assertRule("rest:$space", "");
  assertRule("rest:none", "");
  assertRule("rest-after:-50", "");
  assertRule("rest-before:-1s", "");
  assertRule("rest-before:[-1s]", ".rest-before\\:\\[-1s\\]{rest-before:-1s;}");
  assertRule("rest-after:[-1s]", ".rest-after\\:\\[-1s\\]{rest-after:-1s;}");

  assertRule("cue-before:none", ".cue-before\\:none{cue-before:none;}");
  assertRule("cue-before:url(#chime)", ".cue-before\\:url\\(\\#chime\\){cue-before:url(#chime);}");
  assertRule("cue-before:[url(#chime)_-3dB]", ".cue-before\\:\\[url\\(\\#chime\\)_-3dB\\]{cue-before:url(#chime) -3dB;}");
  assertRule("cue-after:$end-cue", ".cue-after\\:\\$end-cue{cue-after:var(--end-cue);}");
  assertRule("cue:[url(#chime)_none]", "");
  assertRule("cue:initial", "");
  assertRule("cue:none", "");
});

describe("css speech speaking and voice properties", () => {
  assertRule("speak:auto", ".speak\\:auto{speak:auto;}");
  assertRule("speak:never", ".speak\\:never{speak:never;}");
  assertRule("speak:always", ".speak\\:always{speak:always;}");
  assertRule("speak:loud", "");

  assertRule("voice-balance:left", ".voice-balance\\:left{voice-balance:left;}");
  assertRule("voice-balance:-50", ".voice-balance\\:-50{voice-balance:-50;}");
  assertRule("voice-balance:[-50]", ".voice-balance\\:\\[-50\\]{voice-balance:-50;}");
  assertRule("voice-balance:101", "");
  // Raw escape hatch: brackets emit verbatim; the range check binds bare
  // spellings only.
  assertRule("voice-balance:[101]", ".voice-balance\\:\\[101\\]{voice-balance:101;}");
  assertRule("voice-balance:[+50]", ".voice-balance\\:\\[\\+50\\]{voice-balance:+50;}");
  assertRule("voice-balance:[left]", ".voice-balance\\:\\[left\\]{voice-balance:left;}");
  assertRule("voice-balance:[var(--b)]", ".voice-balance\\:\\[var\\(--b\\)\\]{voice-balance:var(--b);}");
  assertRule("voice-balance:[calc(-50)]", ".voice-balance\\:\\[calc\\(-50\\)\\]{voice-balance:calc(-50);}");
  assertRule("voice-balance:[left_right]", "");

  assertRule("voice-duration:auto", ".voice-duration\\:auto{voice-duration:auto;}");
  assertRule("voice-duration:500", ".voice-duration\\:500{voice-duration:500ms;}");
  assertRule("voice-duration:1.25s", ".voice-duration\\:1\\.25s{voice-duration:1.25s;}");
  assertRule("voice-duration:[calc(1s+1s)]", ".voice-duration\\:\\[calc\\(1s\\+1s\\)\\]{voice-duration:calc(1s + 1s);}");
  assertRule("voice-duration:[var(--t)]", ".voice-duration\\:\\[var\\(--t\\)\\]{voice-duration:var(--t);}");
  assertRule("voice-duration:[calc(1s*2)]", ".voice-duration\\:\\[calc\\(1s\\*2\\)\\]{voice-duration:calc(1s * 2);}");
  assertRule("voice-duration:-1s", "");
  assertRule("voice-duration:[-1s]", ".voice-duration\\:\\[-1s\\]{voice-duration:-1s;}");

  assertRule("voice-family:preserve", ".voice-family\\:preserve{voice-family:preserve;}");
  assertRule("voice-family:male", ".voice-family\\:male{voice-family:male;}");
  assertRule("voice-family:[announcer,_old_male]", ".voice-family\\:\\[announcer\\,_old_male\\]{voice-family:announcer, old male;}");
  assertRule("voice-family:$reader", ".voice-family\\:\\$reader{voice-family:var(--reader);}");

  assertRule("voice-pitch:medium", ".voice-pitch\\:medium{voice-pitch:medium;}");
  assertRule("voice-pitch:+2st", ".voice-pitch\\:\\+2st{voice-pitch:+2st;}");
  assertRule("voice-pitch:[200Hz_absolute]", ".voice-pitch\\:\\[200Hz_absolute\\]{voice-pitch:200Hz absolute;}");
  assertRule("voice-pitch:$pitch", ".voice-pitch\\:\\$pitch{voice-pitch:var(--pitch);}");
  assertRule("voice-pitch:inherit", ".voice-pitch\\:inherit{voice-pitch:inherit;}");
  assertRule("voice-pitch:[inherit]", ".voice-pitch\\:\\[inherit\\]{voice-pitch:inherit;}");
  assertRule("voice-pitch:[inherit_200Hz]", "");
  assertRule("voice-pitch:[inherit,200Hz]", "");
  assertRule("voice-pitch:[inherit,]", "");
  assertRule("voice-pitch:3dB", "");
  assertRule("voice-pitch:[3dB]", "");
  assertRule("voice-pitch:[1e3dB]", "");
  assertRule("voice-pitch:[3d\\42]", "");
  assertRule("voice-pitch:[1-2dB]", "");
  assertRule("voice-pitch:[200Hz_/*3dB*/]", ".voice-pitch\\:\\[200Hz_\\/\\*3dB\\*\\/\\]{voice-pitch:200Hz /*3dB*/;}");
  assertRule("voice-pitch:$pitch|200Hz", ".voice-pitch\\:\\$pitch\\|200Hz{voice-pitch:var(--pitch, 200Hz);}");
  assertRule("voice-range:low", ".voice-range\\:low{voice-range:low;}");
  assertRule("voice-range:50%", ".voice-range\\:50\\%{voice-range:50%;}");
  assertRule("voice-range:$range", ".voice-range\\:\\$range{voice-range:var(--range);}");
  assertRule("voice-range:3dB", "");
  assertRule("voice-range:[medium_3dB]", "");
  assertRule("voice-range:$range|1e3dB", "");

  assertRule("voice-rate:normal", ".voice-rate\\:normal{voice-rate:normal;}");
  assertRule("voice-rate:fast", ".voice-rate\\:fast{voice-rate:fast;}");
  assertRule("voice-rate:120", ".voice-rate\\:120{voice-rate:120%;}");
  assertRule("voice-rate:[fast_120%]", ".voice-rate\\:\\[fast_120\\%\\]{voice-rate:fast 120%;}");
  assertRule("voice-rate:[inherit,120%]", "");
  assertRule("voice-rate:[,inherit]", "");
  assertRule("voice-rate:-20", "");

  assertRule("voice-stress:moderate", ".voice-stress\\:moderate{voice-stress:moderate;}");
  assertRule("voice-stress:reduced", ".voice-stress\\:reduced{voice-stress:reduced;}");
  assertRule("voice-volume:silent", ".voice-volume\\:silent{voice-volume:silent;}");
  assertRule("voice-volume:x-loud", ".voice-volume\\:x-loud{voice-volume:x-loud;}");
  assertRule("voice-volume:3dB", ".voice-volume\\:3dB{voice-volume:3dB;}");
  assertRule("voice-volume:1e3dB", ".voice-volume\\:1e3dB{voice-volume:1e3dB;}");
  assertRule("voice-volume:1.5dB", ".voice-volume\\:1\\.5dB{voice-volume:1.5dB;}");
  assertRule("voice-volume:-6.0dB", ".voice-volume\\:-6\\.0dB{voice-volume:-6.0dB;}");
  assertRule("voice-volume:1.5e2dB", ".voice-volume\\:1\\.5e2dB{voice-volume:1.5e2dB;}");
  assertRule("voice-volume:1.dB", "");
  assertRule("voice-volume:1.e3dB", "");
  assertRule("voice-volume:-6dB", ".voice-volume\\:-6dB{voice-volume:-6dB;}");
  assertRule("voice-volume:$volume|3dB", ".voice-volume\\:\\$volume\\|3dB{voice-volume:var(--volume, 3dB);}");
  assertRule("voice-volume:$volume|50%", "");
  assertRule("voice-volume:[soft_-3dB]", ".voice-volume\\:\\[soft_-3dB\\]{voice-volume:soft -3dB;}");
  assertRule("voice-volume:[inherit]", ".voice-volume\\:\\[inherit\\]{voice-volume:inherit;}");
  assertRule("voice-volume:[inherit_-3dB]", "");
  assertRule("voice-volume:[var(--level)_-3dB]", ".voice-volume\\:\\[var\\(--level\\)_-3dB\\]{voice-volume:var(--level) -3dB;}");
  assertRule("voice-volume:[soft_var(--level,)]", ".voice-volume\\:\\[soft_var\\(--level\\,\\)\\]{voice-volume:soft var(--level,);}");
  assertRule("voice-volume:[-3dB_var(--level)]", ".voice-volume\\:\\[-3dB_var\\(--level\\)\\]{voice-volume:-3dB var(--level);}");
  assertRule("voice-volume:[var(--level,_soft)_3dB]", ".voice-volume\\:\\[var\\(--level\\,_soft\\)_3dB\\]{voice-volume:var(--level, soft) 3dB;}");
  assertRule("voice-volume:[var(--level,_soft_3dB)_3dB]", "");
  assertRule("voice-volume:[soft_1.dB]", "");
  assertRule("voice-volume:[3d\\42]", ".voice-volume\\:\\[3d\\\\42\\]{voice-volume:3d\\42;}");
  assertRule("voice-volume:[var(--volume,_3dB)]", ".voice-volume\\:\\[var\\(--volume\\,_3dB\\)\\]{voice-volume:var(--volume, 3dB);}");
  assertRule("voice-volume:[var(--volume,_50%)]", "");
  assertRule("voice-volume:[\\76_ar(--volume,_50%)]", "");
  assertRule("voice-volume:[env(volume,_3Hz)]", "");
  assertRule("voice-volume:[50%]", "");
  assertRule("voice-volume:[3Hz]", "");
  assertRule("voice-volume:[garbage]", "");
  assertRule("voice-volume:50%", "");
  assertRule("voice-volume:200Hz", "");
  assertRule("voice-volume:+2st", "");
});

describe("css speech merge behavior", () => {
  assertMerge(["pause-before:100", "pause-before:200"], "pause-before:200");
  assertMerge(["pause-before:100", "pause-after:200"], "pause-before:100 pause-after:200");
  assertMerge(["rest-before:100", "rest-after:200"], "rest-before:100 rest-after:200");
  assertMerge(["cue-before:none", "cue-after:url(#chime)"], "cue-before:none cue-after:url(#chime)");
  assertMerge(["speak:auto", "speak:never"], "speak:never");
  assertMerge(["voice-balance:left", "voice-balance:right"], "voice-balance:right");
  assertMerge(["voice-pitch:low", "voice-pitch:high"], "voice-pitch:high");
  assertMerge(["voice-range:low", "voice-range:high"], "voice-range:high");
  assertMerge(["voice-rate:slow", "voice-rate:fast"], "voice-rate:fast");
  assertMerge(["voice-stress:normal", "voice-stress:strong"], "voice-stress:strong");
  assertMerge(["voice-volume:soft", "voice-volume:loud"], "voice-volume:loud");
  assertMerge(["voice-family:male", "voice-rate:fast"], "voice-family:male voice-rate:fast");
});

describe("properties not provided without Chromium support", () => {
  assertRule("speak-as:digits", "");
});
