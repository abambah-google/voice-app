export enum ConnectionState {
  DISCONNECTED = 'DISCONNECTED',
  CONNECTING = 'CONNECTING',
  CONNECTED = 'CONNECTED',
  ERROR = 'ERROR',
}

export interface TranscriptItem {
  id: string;
  source: 'user' | 'model';
  text: string;
  timestamp: Date;
}

export interface AudioVisualizerState {
  volume: number; // 0 to 1
  isActive: boolean;
}

export interface LiveConfig {
  systemInstruction: string;
  voiceName: string;
  removePII: boolean;
}
