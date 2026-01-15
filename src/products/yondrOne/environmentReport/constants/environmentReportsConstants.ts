export const ENVIRONMENT_REPORTS = "environmentReports";
export const ERROR = "error";
export const SUCCESS = "success";

// Renamed from API_USER_PREFERENCE to be more specific
export const ENVIRONMENT_REPORTS_USER_PREFERENCE_ENDPOINT = "user-preference";

export const USER_PREFERENCE_NAME = "environmentReports";
export const EXPORT_NAME = "environmentReports";
export const API_EXPORT_TO_EXCEL = "environment/export-to-excel";

export const METRIC_TYPES = {
  TEMPERATURE: "temperature",
  HUMIDITY: "humidity",
} as const;

export const CHART_TYPES = {
  LINE: "line",
  BAR: "bar",
} as const;

// Temperature range for reference (18-27°C)
export const TEMPERATURE_RANGE = {
  MIN: 18,
  MAX: 27,
};

// Humidity range for reference
export const HUMIDITY_RANGE = {
  MIN: 30,
  MAX: 60,
};

export const DEFAULT_PAYLOAD = {
  siteId: 0,
  dataHallName: "",
  month: 0,
  year: 0,
  measurements: "",
};

export const TestId = {
  dataHallDropdown: "data-hall-dropdown",
  metricDropdown: "metric-dropdown",
  chartTypeToggle: "chart-type-toggle",
  temperatureChart: "environment-chart",
};

// Environment Report Colors - Common palette for charts and UI
export const ENVIRONMENT_COLORS = {
  // Status colors
  normal: "#2e7d32",
  belowRange: "#1976d2",
  aboveRange: "#d32f2f",
  
  // Chart colors
  temperature: "#ef5350",
  humidity: "#42a5f5",
  safeZone: "#66bb6a",
  
  // Background colors for chips/badges
  normalBg: "#e8f5e9",
  belowRangeBg: "#e3f2fd",
  aboveRangeBg: "#ffebee",
  
  // Text colors
  normalText: "#2e7d32",
  belowRangeText: "#1565c0",
  aboveRangeText: "#c62828",
  
  // Chart UI colors
  axisLine: "#e0e0e0",
  axisLabel: "#757575",
  gridLine: "#f0f0f0",
  tooltipBorder: "#e0e0e0",
  accentColor: "#fa4616",
  
  // Safe zone styling
  safeZoneBg: "rgba(102, 187, 106, 0.15)",
  safeZoneBorder: "#66bb6a",
} as const;