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
export interface MarkerData {
  id: number;
  siteName?: string;
  latLong: [number, number];
  siteUrl?: string;
  city?: string;
  maxMw?: number;
  mwUsage?: number;
  currentPUE?: number;
  currentDCIE?: number;
  currentCarbon?: number;
  power?: number;
  humidity?: number;
  temperature?: string;
  countryCode?: string;
}
export interface MaintenanceComplianceData {
  id: number; // Unique identifier for the site
  siteName: string;
  country: string;
  data: {
    [year: string]: {
      [month: string]: number;
    };
  };
}
export interface Site {
  siteName: string;
  currentPUE: number;
  maxMw: number;
  mwUsage: number;
  currentDCIE: number;
  temperature: string;
  humidity: number;
}

export interface SiteComparisonProps {
  sites: Site[];
  onClose?: () => void;
}

export type ComparisonMetricKey = keyof Pick<
  Site,
  | "currentPUE"
  | "maxMw"
  | "mwUsage"
  | "currentDCIE"
  | "temperature"
  | "humidity"
>;

export interface TableEntry {
  rank: number;
  siteName: string;
  value: number;
}

export interface FeedItem {
  id: number;
  description: string;
  siteName: string;
  isCritical: boolean;
  recordedDate: string;
  feedType: string;
}
export type SiteData = {
  [key: string]: any; // Allows dynamic key access
};


export interface FeedItem {
  description: string; 
}