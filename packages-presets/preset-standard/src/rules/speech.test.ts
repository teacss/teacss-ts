import { describe } from "bun:test";
import { assertMerge, assertRule } from "../../tests/testers";

describe("css speech aural box properties", () => {
  assertRule("pause-before:none", ".pause-before\\:none{pause-before:none;}");
  assertRule("pause-before:strong", ".pause-before\\:strong{pause-before:strong;}");
  assertRule("pause-before:250", ".pause-before\\:250{pause-before:250ms;}");
  assertRule("pause-after:1s", ".pause-after\\:1s{pause-after:1s;}");
  assertRule("pause:[30ms_40ms]", ".pause\\:\\[30ms_40ms\\]{pause:30ms 40ms;}");
  assertRule("pause:$boundary", ".pause\\:\\$boundary{pause:var(--boundary);}");
  assertRule("pause:inherit", ".pause\\:inherit{pause:inherit;}");
  assertRule("pause-before:-1s", "");

  assertRule("rest-before:x-weak", ".rest-before\\:x-weak{rest-before:x-weak;}");
  assertRule("rest-before:120", ".rest-before\\:120{rest-before:120ms;}");
  assertRule("rest-after:x-strong", ".rest-after\\:x-strong{rest-after:x-strong;}");
  assertRule("rest:[80ms_120ms]", ".rest\\:\\[80ms_120ms\\]{rest:80ms 120ms;}");
  assertRule("rest:$space", ".rest\\:\\$space{rest:var(--space);}");
  assertRule("rest-after:-50", "");

  assertRule("cue-before:none", ".cue-before\\:none{cue-before:none;}");
  assertRule("cue-before:url(#chime)", ".cue-before\\:url\\(\\#chime\\){cue-before:url(#chime);}");
  assertRule("cue-before:[url(#chime)_-3dB]", ".cue-before\\:\\[url\\(\\#chime\\)_-3dB\\]{cue-before:url(#chime) -3dB;}");
  assertRule("cue-after:$end-cue", ".cue-after\\:\\$end-cue{cue-after:var(--end-cue);}");
  assertRule("cue:[url(#chime)_none]", ".cue\\:\\[url\\(\\#chime\\)_none\\]{cue:url(#chime) none;}");
  assertRule("cue:initial", ".cue\\:initial{cue:initial;}");
});

describe("css speech speaking and voice properties", () => {
  assertRule("speak:auto", ".speak\\:auto{speak:auto;}");
  assertRule("speak:never", ".speak\\:never{speak:never;}");
  assertRule("speak:always", ".speak\\:always{speak:always;}");
  assertRule("speak:loud", "");

  assertRule("speak-as:normal", ".speak-as\\:normal{speak-as:normal;}");
  assertRule("speak-as:spell-out", ".speak-as\\:spell-out{speak-as:spell-out;}");
  assertRule("speak-as:digits", ".speak-as\\:digits{speak-as:digits;}");
  assertRule("speak-as:literal-punctuation", ".speak-as\\:literal-punctuation{speak-as:literal-punctuation;}");
  assertRule("speak-as:no-punctuation", ".speak-as\\:no-punctuation{speak-as:no-punctuation;}");
  assertRule("speak-as:[spell-out_digits]", ".speak-as\\:\\[spell-out_digits\\]{speak-as:spell-out digits;}");
  assertRule("speak-as:$mode", ".speak-as\\:\\$mode{speak-as:var(--mode);}");

  assertRule("voice-balance:left", ".voice-balance\\:left{voice-balance:left;}");
  assertRule("voice-balance:-50", ".voice-balance\\:-50{voice-balance:-50;}");
  assertRule("voice-balance:101", "");

  assertRule("voice-duration:auto", ".voice-duration\\:auto{voice-duration:auto;}");
  assertRule("voice-duration:500", ".voice-duration\\:500{voice-duration:500ms;}");
  assertRule("voice-duration:1.25s", ".voice-duration\\:1\\.25s{voice-duration:1.25s;}");
  assertRule("voice-duration:-1s", "");

  assertRule("voice-family:preserve", ".voice-family\\:preserve{voice-family:preserve;}");
  assertRule("voice-family:male", ".voice-family\\:male{voice-family:male;}");
  assertRule("voice-family:[announcer,_old_male]", ".voice-family\\:\\[announcer\\,_old_male\\]{voice-family:announcer, old male;}");
  assertRule("voice-family:$reader", ".voice-family\\:\\$reader{voice-family:var(--reader);}");

  assertRule("voice-pitch:medium", ".voice-pitch\\:medium{voice-pitch:medium;}");
  assertRule("voice-pitch:+2st", ".voice-pitch\\:\\+2st{voice-pitch:+2st;}");
  assertRule("voice-pitch:[200Hz_absolute]", ".voice-pitch\\:\\[200Hz_absolute\\]{voice-pitch:200Hz absolute;}");
  assertRule("voice-range:low", ".voice-range\\:low{voice-range:low;}");
  assertRule("voice-range:50%", ".voice-range\\:50\\%{voice-range:50%;}");

  assertRule("voice-rate:normal", ".voice-rate\\:normal{voice-rate:normal;}");
  assertRule("voice-rate:fast", ".voice-rate\\:fast{voice-rate:fast;}");
  assertRule("voice-rate:120", ".voice-rate\\:120{voice-rate:120%;}");
  assertRule("voice-rate:[fast_120%]", ".voice-rate\\:\\[fast_120\\%\\]{voice-rate:fast 120%;}");
  assertRule("voice-rate:-20", "");

  assertRule("voice-stress:moderate", ".voice-stress\\:moderate{voice-stress:moderate;}");
  assertRule("voice-stress:reduced", ".voice-stress\\:reduced{voice-stress:reduced;}");
  assertRule("voice-volume:silent", ".voice-volume\\:silent{voice-volume:silent;}");
  assertRule("voice-volume:x-loud", ".voice-volume\\:x-loud{voice-volume:x-loud;}");
  assertRule("voice-volume:-6dB", ".voice-volume\\:-6dB{voice-volume:-6dB;}");
  assertRule("voice-volume:[soft_-3dB]", ".voice-volume\\:\\[soft_-3dB\\]{voice-volume:soft -3dB;}");
  assertRule("voice-volume:50%", "");
  assertRule("voice-volume:200Hz", "");
  assertRule("voice-volume:+2st", "");
});

describe("css speech merge behavior", () => {
  assertMerge(["pause:100", "pause:200"], "pause:200");
  assertMerge(["pause-before:100", "pause:200"], "pause:200");
  assertMerge(["pause:200", "pause-before:100"], "pause:200 pause-before:100");
  assertMerge(["rest:100", "rest-after:200"], "rest:100 rest-after:200");
  assertMerge(["cue:none", "cue-before:url(#chime)"], "cue:none cue-before:url(#chime)");
  assertMerge(["speak:auto", "speak:never"], "speak:never");
  assertMerge(["speak-as:normal", "speak-as:digits"], "speak-as:digits");
  assertMerge(["voice-balance:left", "voice-balance:right"], "voice-balance:right");
  assertMerge(["voice-pitch:low", "voice-pitch:high"], "voice-pitch:high");
  assertMerge(["voice-range:low", "voice-range:high"], "voice-range:high");
  assertMerge(["voice-rate:slow", "voice-rate:fast"], "voice-rate:fast");
  assertMerge(["voice-stress:normal", "voice-stress:strong"], "voice-stress:strong");
  assertMerge(["voice-volume:soft", "voice-volume:loud"], "voice-volume:loud");
  assertMerge(["voice-family:male", "voice-rate:fast"], "voice-family:male voice-rate:fast");
});
