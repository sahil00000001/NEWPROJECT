export interface RelatedAssets {
  id: number;
  name: string;
  relationType: string;
  priorityLevel: string;
  hasCircularReference: boolean;
  status: string;
}

export interface AssetRelationData {
  id: number;
  name: string;
  status: string;
  parent: RelatedAssets[];
  children: RelatedAssets[];
}

export interface SensorDataPoint {
  time: string;
  value: number;
  value2: number;
  value3: number;
  timestamp: number;
}

export interface EndpointData {
  id: string;
  name: string;
  type: string;
  status: string;
  sensorData: SensorDataPoint[];
}

export interface RelationshipTypes {
  electrical: boolean;
  location: boolean;
  component: boolean;
  mechanical: boolean;
  networking: boolean;
  fireAlarm: boolean;
  powerSystem: boolean;
}

export interface AssetStatus {
  Ok: boolean;
  Fail: boolean;
  Concern: boolean;
  unknown: boolean;
}

export interface ApiEndpointPoint {
  tag: string;
  realVal: number;
  recordedAt: string;
  rUnixTimeAt: number;
  isFocus: boolean;
}

export interface ApiEndpointResponse {
  parent: ApiEndpointPoint[];
  selected: ApiEndpointPoint[];
  children: ApiEndpointPoint[];
}

export interface EndpointPoint {
  tag: string;
  value: number;
  recordedAt: string;
  rUnixTime: number;
  isFocused: boolean;
}


export interface EndpointResponse {
  parent: EndpointPoint[];
  self: EndpointPoint[];
  child: EndpointPoint[];
}

export interface TransformedEndpointPoint {
  tag: string;
  realVal: number;
  recordedAt: string;
  rUnixTimeAt: number;
  isFocus: boolean;
}

export interface Props {
  assetId?: number | null;
}

export interface DataStore {
  parent: Map<string, EndpointPoint[]>;
  self: Map<string, EndpointPoint[]>;
  child: Map<string, EndpointPoint[]>;
}

export interface ConnectionStatusBadgeProps {
  $isConnected: boolean;
  $isReconnecting?: boolean;
}
