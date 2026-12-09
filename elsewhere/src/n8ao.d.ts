// n8ao ships no types; only the pass this game uses is declared.
declare module 'n8ao' {
  import type {Pass} from 'postprocessing';
  import type {Camera, Scene} from 'three';
  export class N8AOPostPass extends Pass {
    constructor(scene: Scene, camera: Camera, width?: number, height?: number);
    autoDetectTransparency: boolean;
    configuration: {aoRadius: number; distanceFalloff: number; intensity: number; halfRes: boolean; transparencyAware: boolean; [k: string]: unknown};
  }
}
