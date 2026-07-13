# Speech boundaries use longhands only

TeaCSS exposes CSS Speech aural boundaries only through `cue-before:`, `cue-after:`, `rest-before:`, `rest-after:`, `pause-before:`, and `pause-after:`. The aggregate `cue:`, `rest:`, and `pause:` shorthand utilities are not provided, keeping each side explicit and preventing one utility from resetting its paired boundary.
