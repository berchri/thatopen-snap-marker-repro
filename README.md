# ThatOpen snap marker shows on a disabled LengthMeasurement

Minimal reproduction for `@thatopen/components-front` 3.6.1: setting `mode = 'edge'` on a **disabled** `LengthMeasurement` makes the snap marker of `GraphicVertexPicker` visible, and it then follows the cursor although the tool is off.

[Open in StackBlitz](https://stackblitz.com/github/berchri/thatopen-snap-marker-repro)

## Run locally

```bash
npm install
npm run dev
```

## Steps

1. Wait for the model to load. The measurer is configured with a world, `mode = 'free'`, and stays disabled (`enabled = false`).
2. Click once into the viewer so it has keyboard focus (on StackBlitz the preview needs focus), hover over the model and press **M**. **M** toggles `measurer.mode` between `'free'` and `'edge'`; the current mode is shown in the panel.
3. Move the mouse. The snap marker is visible and follows the cursor although the measurer is disabled. The console logs `BUG: measurer disabled, but snap marker is visible` every second.

Pressing **E** toggles `measurer.enabled` for comparison; enabling and disabling the tool alone behaves correctly.

![Snap marker visible while the measurer is disabled](repro.png)

## Expected

A disabled measurer never shows the snap marker. Changing its configuration (`mode`, units, snappings) while it is disabled has no visible effect.

## Cause

- The `LengthMeasurement.mode` setter calls `initPreview()` for `'edge'` without checking `enabled`.
- `buildPreview()` calls `this._vertexPicker.get()` when `lastPick` is `null`, before it checks `this.enabled`.
- `GraphicVertexPicker.get()` never checks `_enabled` and sets `marker.visible = true` on every hit.
- Cursor tracking (`attachCursorTracking`) stays attached as long as a world is set, so the marker then keeps following the cursor.

The same pattern can be hit by any other pick that resolves while the measurer is disabled, e.g. a pending `scheduleMarkerUpdate()` pick (it checks `this.enabled` only before awaiting) or the unawaited `get()` in the `GraphicVertexPicker.enabled` setter.

## Suggested fix

- In `GraphicVertexPicker.get()`, after the `await`, only touch the marker if the picker is enabled: `if (!this._enabled) { if (this.marker) this.marker.visible = false; return n; }`.
- In `LengthMeasurement`, only call `initPreview()` from the `mode` setter when `this.enabled` is `true`.

## Versions

- @thatopen/components 3.6.0
- @thatopen/components-front 3.6.1
- @thatopen/fragments 3.6.1
- three 0.182.0
