import * as THREE from 'three';
import * as OBC from '@thatopen/components';
import * as OBCF from '@thatopen/components-front';

const container = document.getElementById('container') as HTMLDivElement;
const stateLabel = document.getElementById('state') as HTMLElement;

const components = new OBC.Components();
const worlds = components.get(OBC.Worlds);
const world = worlds.create<OBC.SimpleScene, OBC.SimpleCamera, OBCF.RendererWith2D>();

world.scene = new OBC.SimpleScene(components);
world.scene.setup();
world.scene.three.background = new THREE.Color('#e0e0e0');
world.renderer = new OBCF.RendererWith2D(components, container);
world.camera = new OBC.SimpleCamera(components);
await world.camera.controls.setLookAt(68, 23, -8.5, 21.5, -5.5, 23);

components.init();
components.get(OBC.Raycasters).get(world);

const fragments = components.get(OBC.FragmentsManager);
fragments.init(await OBC.FragmentsManager.getWorker());
world.camera.controls.addEventListener('update', () => fragments.core.update());
fragments.list.onItemSet.add(({ value: model }) => {
  model.useCamera(world.camera.three);
  world.scene.three.add(model.object);
  fragments.core.update(true);
});

const file = await fetch('https://thatopen.github.io/engine_components/resources/frags/school_arq.frag');
await fragments.core.load(await file.arrayBuffer(), { modelId: 'school' });

const measurer = components.get(OBCF.LengthMeasurement);
measurer.world = world;
measurer.enabled = false;

const modeLabel = document.getElementById('mode') as HTMLElement;
measurer.mode = 'free';

function updateLabels() {
  stateLabel.textContent = String(measurer.enabled);
  modeLabel.textContent = measurer.mode;
}
updateLabels();

function setEnabled(enabled: boolean) {
  measurer.enabled = enabled;
  updateLabels();
}

function toggleMode() {
  measurer.mode = measurer.mode === 'edge' ? 'free' : 'edge';
  updateLabels();
}

container.addEventListener('dblclick', () => {
  if (measurer.enabled) measurer.create();
});

window.addEventListener('keydown', event => {
  const key = event.key.toLowerCase();

  // Bug: switching to 'edge' on a DISABLED measurer runs initPreview(), which
  // calls GraphicVertexPicker.get() and shows the snap marker.
  if (key === 'm') toggleMode();

  // Reference: enabling/disabling the tool behaves correctly.
  if (key === 'e') setEnabled(!measurer.enabled);
});

// Logs the bug state, independent of what is visible on screen.
setInterval(() => {
  const picker = (measurer as unknown as { _vertexPicker: OBCF.GraphicVertexPicker })._vertexPicker;
  if (!measurer.enabled && picker.marker?.visible) {
    console.warn('BUG: measurer disabled, but snap marker is visible');
  }
}, 1000);
