
export enum AppState {
  IDLE,
  WEBCAM,
  PREVIEW,
  GENERATING,
  RESULT,
  ERROR,
}

export interface ImageSource {
  dataUrl: string;
  mimeType: string;
}
