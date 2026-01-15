export interface IData {
  id: number;
  metricName: string;
  metricLocation: string;
  endpointName: string;
  unit: string;
  linkedAsset: string;
}
export interface ISortOption {
  sortOrder: string;
  sortColumn: string;
}

export interface ITableInfo {
  data: IData[];
  tableHeaderClassName?: string;
  sortOptions?: ISortOption;
  totalCount: number;
  sort: boolean;
  search: boolean;
  filters: boolean;
  pagination: boolean;
  paginationOptions: object;
  columns: any;
  dropdown?: boolean;
  dropdownConfig?: object;
  checkBox: boolean;
  tableType: string;
  deleteAll?: boolean;
  disableExport?: number;
  export?: boolean;
  exportName?: string;
  exportEndpoint?: string;
  exportPayload?: any;
  manageColumn?: object;
  columnVisibilityModel?: any;
}
export interface MetricData {
  tag: string;
  description: string;
  type: string;
  value: number | null;
  unit: string;
  source: string;
  lastRecorded: string;
}

export interface TimeSeriesDataPoint {
  timestamp: string;
  value: number;
}

export interface ApiResponse {
  metricData: MetricData;
  timeSeriesData: TimeSeriesDataPoint[];
}

export type DateRangeOption =
  | "today"
  | "yesterday"
  | "last7days"
  | "last30days"
  | "thisMonth"
  | "lastMonth";
