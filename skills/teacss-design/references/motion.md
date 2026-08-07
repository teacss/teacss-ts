# Motion

Motion explains change. If an animation is not telling the user what
happened, where something came from, or that the system heard them, it is
decoration and it will get annoying by the tenth repetition.

## Transitions for state, animations for arrival

State changes use transitions. They interrupt cleanly: move the pointer away
mid-fade and the element reverses from where it is, instead of snapping.

```html
<button class="bg-color:gray-200 bg-color:gray-300@hover transition-property:colors transition-duration:150">
  Save
</button>
```

Keyframe animations are for elements that arrive or leave once — a toast, a
dialog, an item added to a list. An animation cannot be interrupted
gracefully, so never drive a hover or a toggle with one.

Name the properties that change. `transition:full` and `transition-property:all`
sweep in properties you did not intend, including expensive ones:

| Token | Covers |
| --- | --- |
| `transition-property:colors` | color, background, border, outline, decoration, fill, stroke |
| `transition-property:opacity` | opacity only |
| `transition-property:shadow` | box-shadow |
| `transition-property:transform` | transform, translate, scale, rotate |
| `transition-property:[opacity,_scale]` | an exact custom list |

The shorthands `transition:colors`, `transition:opacity`,
`transition:shadow`, and `transition:transform` also set a `150ms` `ease`
default, which is a reasonable baseline for state changes.

## Duration

| Range | Use |
| --- | --- |
| `transition-duration:75` – `100` | Color, opacity, and other micro-feedback |
| `transition-duration:150` | Default state change; hover, focus, selection |
| `transition-duration:200` – `300` | Small element entering or leaving |
| `transition-duration:300` – `400` | Large surface: dialog, drawer, sheet |

Bare numbers are milliseconds. Above `400ms` an interface stops feeling
responsive and starts feeling slow — long durations belong to onboarding and
illustration, not to controls. Larger elements need slightly longer
durations than small ones to travel the same perceived distance.

## Easing

| Token | Curve | Use |
| --- | --- | --- |
| `transition-timing:decelerate` | fast out, slow in | Entering, expanding, arriving |
| `transition-timing:accelerate` | slow out, fast in | Exiting, collapsing, dismissing |
| `transition-timing:smooth` | symmetric | State changes that stay on screen |
| `transition-timing:tooltip` | strong settle | Popovers and overlays that should feel snappy |
| `transition-timing:linear` | none | Continuous motion only: spinners, progress, marquees |

Never use `ease-in` for something entering — it makes the element hesitate
and then rush, which reads as lag.

## Entrances and exits

Entrances combine opacity with a short movement. Keep the movement small; the
opacity does most of the work.

```html
<div class="animation:fade-in-up animation-duration:200 animation-timing:decelerate animation-fill:both">
  ...
</div>
```

For elements that enter as they are inserted or revealed, the `@starting`
condition transitions from the pre-insertion state without a keyframe:

```html
<div class="opacity:100 translate-y:0 opacity:0@starting translate-y:1@starting transition-property:[opacity,_translate] transition-duration:200">
  ...
</div>
```

Exits should be softer and shorter than entrances — a small
`translate-y:1`, not a full height collapse, and `accelerate` timing.
Animating an element out over its full height makes everything below it
lurch.

Stagger only a staged, infrequent entrance where the sequence communicates
hierarchy — roughly `animation-delay:100` between semantic chunks. Never
stagger a routine interaction; the cost repeats every time.

## Feedback on input

- Press: `scale:96@active transition-property:transform transition-duration:75`.
  Do not go below `scale:95`; it reads as a bounce rather than a press.
- Hover on a card: change one thing —
  `shadow:2x shadow:3x@hover transition-property:shadow transition-duration:150`.
- Icon swaps: cross-fade with opacity and scale rather than toggling
  visibility, so the change has a direction.
- Loading: `animation:spinner` for indeterminate waits under a second or two,
  `skeleton` for content with a known shape, and a progress indicator for
  anything longer.

## What not to animate

- Layout properties. Animate `translate-*`, `scale:`, `opacity:`, and
  `filter:`; animating width, height, or insets forces layout on every frame.
  Where a size change is unavoidable, animate a transform and correct the
  layout at the end.
- High-frequency interactions. Typing, scrolling, and repeated toggles get
  instant feedback or nothing.
- More than one property per interaction. If two things move, one of them is
  usually noise.

`will-change:transform` is a targeted fix for first-frame stutter on an
element you know is about to move. Applied broadly it wastes memory and can
make rendering worse.

## Reduced motion

Every animated surface needs a reduced-motion answer. Remove the movement,
keep the state change legible:

```html
<div class="animation:fade-in-up animation:none@motion-reduce transition-duration:0@motion-reduce">
  ...
</div>
```

Motion is never the only channel. Anything communicated by movement — a state
change, a new item, an error — must also be visible in color, icon, or text
for users who never see the animation.

## Checks

- Interactive state changes are transitions, not keyframes.
- Every transition names its properties.
- Durations sit in the table's ranges; entering decelerates, exiting
  accelerates.
- Only transform, opacity, and filter are animated on hot paths.
- Every animation has a `@motion-reduce` fallback and a static cue.
