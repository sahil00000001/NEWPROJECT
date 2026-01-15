// New API response interfaces
export interface IEnvironmentFileContent {
  aisleName: string;
  realVal: number;
  rUnixTimeAt: number;
}

export interface IEnvironmentFileResponse {
  dataHallName: string;
  isAisle: boolean;
  filePath: string;
  content: IEnvironmentFileContent[];
}

export interface IMeasurement {
  id: number;
  name: string;
}

export interface IDataHall {
  id: number;
  name: string;
}

export interface ISlaData {
  min: number;
  max: number;
}

// Transformed data for chart/table display
export interface ISensorData {
  SiteId?: number;
  SiteName?: string;
  Month?: number;
  Year?: number;
  DataHallName: string;
  AisleName: string;
  RealVal: number;
  RecordedAt: string;
  RUnixTimeAt: number;
  IsHumidity: boolean;
}

export interface IChartData {
  timestamp: number;
  value: number;
  time: string;
  fullDate: string;
  aisle: string;
}

export interface IEnvironmentReportsState {
  sensorData: ISensorData[];
  selectedDataHall: string;
  selectedMeasurement: string;
  dataHallOptions: string[];
  measurements: IMeasurement[];
  loading: boolean;
  slaData: ISlaData | null;
}
