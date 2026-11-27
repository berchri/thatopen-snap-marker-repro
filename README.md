# ThatOpen snap marker stays visible after disabling a measurement

Minimal reproduction for `@thatopen/components-front` 3.6.1: the snap marker of `GraphicVertexPicker` stays visible and follows the cursor after the measurement tool is disabled.

[Open in StackBlitz](https://stackblitz.com/github/berchri/thatopen-snap-marker-repro)

## Run locally

```bash
npm install
npm run dev
```

## Steps

1. Wait for the model to load.
2. Press **E** to enable the length measurement and move the mouse over the model. The snap marker appears as expected.
3. Keep moving the mouse over the model and press **E** again to disable the measurement (`measurer.enabled = false`).
4. Move the mouse. The snap marker is still visible and follows the cursor although the measurer is disabled. The console logs `BUG: measurer disabled, but snap marker is visible` every second.

The bug depends on timing: it appears when a pick is still pending at the moment the measurer is disabled. If it does not show on the first try, repeat steps 2 and 3.

![Snap marker visible while the measurer is disabled](repro.png)

## Cause

`Measurement.scheduleMarkerUpdate()` checks `this.enabled` only before awaiting `GraphicVertexPicker.get()`. `get()` itself never checks `_enabled` and sets `marker.visible = true` on every hit. A pick that is still pending when the measurer is disabled therefore shows the marker again after `enabled = false` has hidden it. Because cursor tracking (`attachCursorTracking`) stays attached as long as a world is set, the marker then keeps following the cursor. The `GraphicVertexPicker.enabled = true` setter has the same race, since it calls `this.get()` without awaiting it.

## Versions

- @thatopen/components 3.6.0
- @thatopen/components-front 3.6.1
- @thatopen/fragments 3.6.1
- three 0.182.0
