export interface PannellumHotSpot {
  pitch: number;
  yaw: number;
  type: 'scene' | 'info';
  text?: string;
  sceneId?: string;
  cssClass?: string;
  createTooltipFunc?: (hotSpotDiv: HTMLElement, args: unknown) => void;
  createTooltipArgs?: unknown;
  clickHandlerFunc?: (event: MouseEvent, args: unknown) => void;
  clickHandlerArgs?: unknown;
}

export interface PannellumSceneConfig {
  title?: string;
  type: 'equirectangular' | 'cubemap' | 'multires';
  panorama: string;
  yaw?: number;
  pitch?: number;
  hfov?: number;
  hotSpots?: PannellumHotSpot[];
}

export interface PannellumViewerConfig {
  default: {
    firstScene?: string;
    sceneFadeDuration?: number;
    autoLoad?: boolean;
    autoRotate?: number;
    hfov?: number;
    minHfov?: number;
    maxHfov?: number;
    showControls?: boolean;
    compass?: boolean;
  };
  scenes: Record<string, PannellumSceneConfig>;
}

export interface PannellumViewerInstance {
  loadScene: (sceneId: string, pitch?: number, yaw?: number, hfov?: number) => void;
  getScene: () => string;
  getPitch: () => number;
  getYaw: () => number;
  getHfov: () => number;
  setPitch: (pitch: number) => void;
  setYaw: (yaw: number) => void;
  setHfov: (hfov: number) => void;
  toggleFullscreen: () => void;
  mouseEventToCoords: (event: MouseEvent) => [number, number];
  on: (event: string, callback: (arg: string) => void) => void;
  destroy: () => void;
}

declare global {
  interface Window {
    pannellum?: {
      viewer: (container: string | HTMLElement, config: PannellumViewerConfig) => PannellumViewerInstance;
    };
  }
}

export {};
