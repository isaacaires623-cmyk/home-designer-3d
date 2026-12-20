import type * as THREE from "three";

/**
 * Ponte tipada em memória para que os exportadores (GLB, OBJ, PNG/JPG)
 * acessem o grupo arquitetônico Three.js real (sem grade/helpers) e os canvases 2D/3D.
 */
interface StudioSceneRegistry {
  exportGroup: THREE.Group | null;
  canvas3D: HTMLCanvasElement | null;
  canvas2D: HTMLCanvasElement | null;
}

const registry: StudioSceneRegistry = {
  exportGroup: null,
  canvas3D: null,
  canvas2D: null,
};

export function registerExportGroup(group: THREE.Group | null) {
  registry.exportGroup = group;
}

export function registerCanvas3D(canvas: HTMLCanvasElement | null) {
  registry.canvas3D = canvas;
}

export function registerCanvas2D(canvas: HTMLCanvasElement | null) {
  registry.canvas2D = canvas;
}

export function getSceneRegistry(): StudioSceneRegistry {
  return registry;
}
