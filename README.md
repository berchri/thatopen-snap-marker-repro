# ThatOpen snap marker stays visible after disabling a measurement

Minimal reproduction for `@thatopen/components-front` 3.6.1: the snap marker of `GraphicVertexPicker` stays visible and follows the cursor after the measurement tool is disabled.

[Open in StackBlitz](https://stackblitz.com/github/berchri/thatopen-snap-marker-repro)

## Run locally

```bash
npm install
npm run dev
```

## Steps

1. Wait for the model to load and hover over it.
2. Press **T**. This runs `measurer.enabled = true; measurer.enabled = false;`.
3. Move the mouse. The snap marker is visible and follows the cursor although the measurer is disabled. The console logs `BUG: measurer disabled, but snap marker is visible` every second.

Pressing **E** toggles the tool manually, which can trigger the same state while the mouse is moving.

![Snap marker visible while the measurer is disabled](repro.png)

## Cause

The `GraphicVertexPicker.enabled` setter calls `this.get()` without awaiting it. The pick resolves after `enabled = false` and sets `marker.visible = true`. Because cursor tracking (`attachCursorTracking`) stays attached as long as a world is set, the marker keeps following the cursor. `Measurement.scheduleMarkerUpdate()` has the same race: it checks `this.enabled` only before awaiting the pick.

## Versions

- @thatopen/components 3.6.0
- @thatopen/components-front 3.6.1
- @thatopen/fragments 3.6.1
- three 0.182.0
