export interface IPost {
  category: string;
  colors?: any;
  company: string;
  description: string;
  id: string;
  image: string;
  name: string;
  price: number;
  shipping: boolean;
}

export interface IHomeProps {
  status: string;
}

export interface ICardData {
  id: number;
  title: string;
  status: string;
  date: string;
}
interface AlarmEventLog {
  id: number;
  alarmId: number;
  createdOn: string;
  resolvedOn: string | null;
  handledBy: string | null;
  handledOn: string | null;
  alarm: null;
}

export interface IAlarms {
  id: number;
  updatedOn: number;
  alarmName: string;
  status: string;
  isActive: boolean;
  isAcknowledged: boolean;
  lastUpdate: string;
  alarmEventLog: AlarmEventLog;
}

export interface Column {
  id: string;
  label: string;
  align?: "left" | "center" | "right" | string;
  format?: (value: any) => React.ReactNode;
}

export interface UniversalWidgetProps {
  date: string;
  iscolumnClickable?: boolean;
  tableHeight?: string;
  tableInfo?: any;
  bottomLeftValue?: string;
  bottomLeftLabel?: string;
  className?: string;
  showViewSwitch?: boolean;
  tableData?: any[];
  columns?: Column[];
  chartOption?: any;
  legendComponent?: any;
  isLegend?: boolean;
  isTable?: boolean;
  isList?: boolean;
  isChart?: boolean;
  listData?: any;
  isDrillDown?: boolean;
  drilldownData?: any;
  handleBackToMain?: () => void;
  handleDrilldown?: (params: any) => void;
  onViewChange?: (view: "chart" | "table" | "list") => void;
  showLoader?: boolean;
  showImage?: boolean;
  overflow?: boolean;
}

export interface ItLoadData {
  value: number;
  timestamp: string;
  powerOnlineUptime: number;
  thisWeek: number;
  thisMonth: number;
  lastWeek: number;
  lastMonth: number;
}
export interface MaintenanceItem {
  value: number;
  name: string;
  color: string;
  statutory: number;
  critical: number;
  nonStatutory: number;
  nonCritical: number;
}
export interface TelemetryData {
  lastCompletedTime: string;
  process: string;
  operationalStatus: boolean;
  name?: string;
  status?: boolean;
  date?: any;
}

export interface MaintenanceItem {
  percentage: number;
  name: string;
  color: string;
  statutory: number;
  critical: number;
  nonStatutory: number;
  nonCritical: number;
  count: number;
}

export interface TransformedMaintenanceItem extends MaintenanceItem {
  dictionary: {
    statutory: number;
    critical: number;
    "Non-Statutory": number;
    "Non-Critical": number;
  };
}
export interface CarbonData {
  todayLocationCarbonFactor: number;
  todayMarketCarbonFactor: number;
  currentMonthLocationCarbonFactor: number;
  currentMonthMarketCarbonFactor: number;
  lastMonthLocationCarbonFactor: number;
  lastMonthMarketCarbonFactor: number;
}

export interface PUE {
  today: number;
  currentMonth: number;
  lastMonth: number;
  currentMonthDifference: number;
  lastMonthDifference: number;
  rUnixTimeAt: number;
  description: string;
}
export interface SiteReliability {
  power: number;
  temperature: number;
  humidity: number;
  rUnixTimeAt: number;
}
export interface RecentIncident {
  ticketId: number;
  risk: string;
  createdDate: string;
  description: string;
  status: string;
}
export interface PUEVSLOAD {
  pue: number;
  siteLoad: number;
  itLoad: number;
  rUnixTimeAt: number;
}

export interface DataPoint {
  value: number;
  rUnixTimeAt: number;
}

export interface MetricData {
  [key: string]: DataPoint[];
}

export interface MetricNames {
  [key: string]: string;
}

export interface SiteLoadMetricHistoryResponse {
  data: MetricData;
  metricNames: MetricNames;
}

export enum MetricKeys {
  ATS = "ATS",
  IEC = "IEC",
  DCIE = "DCIE",
  DBs = "DBs",
  PUE = "PUE",
  IT = "IT",
  UPS = "UPS",
  Utility = "Utility",
  OutTemp = "OutTemp",
  OutHumidity = "OutHumidity",
}

export interface LoaderAndImageProps {
  showLoader?: boolean;
  showImage?: boolean;
}
export interface FacilityData {
  type: string;
  id: number;
  value: number;
  status: string;
  color: string;
  rUnixTimeAt: string;
}

export interface FacilityUptimeResponse {
  data: {
    power: number;
    powerValue: string;
    powerColor: string;
    humidity: number;
    humidityValue: string;
    humidityColor: string;
    temperature: number;
    temperatureValue: string;
    temperatureColor: string;
    rUnixTimeAt: string;
  };
}
export interface CustomEndDateState {
  id: number | null;
  date: any | null;
}

export interface DropdownOption {
  name: string;
  value: string;
}

export interface IncidentData {
  severityLevel: string;
  count: number;
}

export interface TableRow {
  id: number;
  severity: string;
  count: number;
}

export interface Column {
  field: string;
  headerName: string;
  headerClassName: string;
  sortable: boolean;
  flex: number;
  filterable: boolean;
  resizable: boolean;
  disableColumnMenu: boolean;
  minWidth: number;
}

export interface PaginationOptions {
  size: number[];
  currentPage: number;
  pageSize: number;
}

export interface TableInfo {
  data: TableRow[];
  columns: Column[];
  pagination: boolean;
  paginationOptions: PaginationOptions;
  checkBox: boolean;
  actions: boolean;
  actionsType: Record<string, unknown>;
  search: boolean;
  filters: boolean;
  sort: boolean;
  tableType: string;
  export: boolean;
  deleteAll: boolean;
}

export interface ChartDataItem {
  value: number;
  name: string;
  itemStyle: {
    color: string;
  };
}

export interface ChartOption {
  tooltip: {
    show: boolean;
    trigger: string;
    formatter: (params: TooltipParams) => string;
  };
  legend: {
    show: boolean;
    orient: string;
    left: string;
    top: string;
    itemGap: number;
    itemWidth: number;
    itemHeight: number;
    textStyle: {
      fontSize: number;
      fontWeight: string;
    };
    formatter: (name: string) => string;
  };
  series: SeriesItem[];
  graphic: GraphicItem[];
}

export interface TooltipParams {
  name: string;
  value: number;
  percent: number;
}

export interface SeriesItem {
  name: string;
  type: string;
  itemStyle: {
    borderRadius: number;
  };
  padAngle: number;
  radius: string[];
  center: string[];
  avoidLabelOverlap: boolean;
  label: {
    show: boolean;
    position: string;
    fontSize: number;
    fontWeight: string;
    color: string;
    formatter: string;
  };
  emphasis: {
    label: {
      show: boolean;
      fontSize: number;
      fontWeight: string;
    };
  };
  labelLine: {
    show: boolean;
  };
  data: ChartDataItem[];
}

export interface GraphicItem {
  type: string;
  left: string;
  top: string;
  style: {
    text: string;
    textAlign: string;
    fontSize: number;
    fill: string;
    y: number;
    fontWeight?: string;
  };
}

export interface ApiPayload {
  SiteId: number;
  StartDate: string;
  EndDate: string;
}

export interface ApiResponse {
  status: number;
  data: IncidentData[];
}

export interface DateRangeResult {
  startDate: Date;
  endDate: Date;
}

export interface FilteredDate {
  startDate: Date;
  endDate: Date;
}

export type RiskType = unknown;


export interface ApiCancelledWorkOrderData {
  month: string;
  frequencies: {
    [key: string]: number;
  };
  total: number;
}

export interface ProcessedWorkOrderData {
  month: string;
  monthKey: string;
  frequencies: {
    [key: string]: number;
  };
}

export interface TableRowData {
  id: number;
  month: string;
  monthKey: string;
  total: number;
  [key: string]: string | number; // For dynamic frequency columns
}

export interface MonthInfo {
  month: string;
  monthKey: string;
  year: string;
}

export interface ChartDatasetItem extends Array<string | number> {
  0: string; // Month name
  [index: number]: string | number; // Frequency values
}

export interface MaintenanceData {
  status: string;
  count: number;
}

export interface NonStatutoryWorkOrderHandlers {
  runEffects?: boolean;
}

export interface StatutoryWorkOrderHandlers {
  runEffects?: boolean;
}

export interface AgedWorkOrderData {
  ageRange: string;
  ageRangeLabel: string;
  ticketCounts: { [ticketType: string]: number };
  total: number;
}

export interface WorkOrderItem {
  Type: string | null;
  CreatedDate: string;
  Closed?: string | null | undefined;
  Id?: string;
  Title?: string;
  Status?: string;
  Priority?: string;
  AssignedTo?: string;
}
export interface NotificationResponseData {
  count: number;
  workflowType: string;
  percentage: number;
}


export interface NotificationSentTableRow {
  id: number;
  workflowType: string;
  count: number;
  percentage: number;
}

export interface AgedWorkOrderTableData {
  id: number;
  ageRange: string;
  total: number;
  [key: string]: string | number;
}

export interface SiteData {
  id: number;
  name: string;
  symbol: string;
  timeZone: string;
  capacity: number | null;
}

export interface SiteLoadMetric {
  name: string;
  value: number;
  unit: string;
  rUnixTimeAt: number;
  totalValue: number;
  percentage: number;
}