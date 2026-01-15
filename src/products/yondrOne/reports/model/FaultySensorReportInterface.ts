export interface FaultySensorApiResponse {
  id: number;
  tagName: string;
  linkedAssetName: string;
  realVal: number;
  recordedAt: string;
  duration: number;
  comment: string; 
}

export interface FaultySensorData {
  id: number;
  tagName: string;
  linkedAssetName: string;
  faultyValue: string; 
  recordedAt: string;
  faultyDuration: number;
  comment: string;
}
