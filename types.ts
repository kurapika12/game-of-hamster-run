// MediaPipe Types
export interface Results {
  multiHandLandmarks: Array<Array<{ x: number; y: number; z: number }>>;
  image: any;
}

export interface Hands {
  new (config: { locateFile: (file: string) => string }): Hands;
  setOptions(options: {
    maxNumHands?: number;
    modelComplexity?: number;
    minDetectionConfidence?: number;
    minTrackingConfidence?: number;
  }): void;
  onResults(callback: (results: Results) => void): void;
  send(config: { image: HTMLVideoElement }): Promise<void>;
  close(): Promise<void>;
}

declare global {
  interface Window {
    Hands: Hands;
    drawConnectors: any;
    drawLandmarks: any;
    HAND_CONNECTIONS: any;
    Camera: any;
  }
}

export enum EntityType {
  OBSTACLE = 'OBSTACLE', // Box
  COLLECTIBLE = 'COLLECTIBLE', // Carrot
  DECORATION = 'DECORATION', // Tree
}

export interface GameEntity {
  id: string;
  type: EntityType;
  x: number;
  z: number;
  active: boolean;
}

export enum GameState {
  START = 'START',
  PLAYING = 'PLAYING',
  GAME_OVER = 'GAME_OVER',
}