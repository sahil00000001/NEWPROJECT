export const API_LIST = "sites";
export const ACKNOWLEDGED = "Acknowledged";
export const CLEARED = "Cleared";
export const ACTIVE = "Active";
export const RECENTINCIDENT = "widget-global/global-incidents-performance";
export const TODAY = "Today";
export const LAST_MONTH = "Last Month";
export const CURRENT_MONTH = "Current Month";
export const TICKET_ID = "ticketId";
export const CREATED_DATE = "createdDate";
export const DATE = "date";
export const RUNIX = "rUnixTimeAt";
export const LAST_COMPLETED = "lastCompletedTime";
export const MAP_API = "widget-global/map";
export const MAINTENANCECOMPLIANCE =
  "widget-global/monthly-maintenance-compliance";
export const LEAGUETABLE = "widget-global/global-league-table";
export const FEEDS_GLOBAl = "Feeds";
export const TICKER_GLOBAl = "Ticker";

export const COMPARE_SITES = "widget-global/site-comparison";

export const IT_LOAD = "widget-global/IT-Load";

export const SITE_CAPACITY = "widget-global/activeSite/siteCapcity";
export const TOTALCAPACITY = "widget-global/site-load-capcity";
export const SITE_CARBON_FACTOR = "widget-global/SiteCarbonFactor";
export const SITE_CARBON_LOCATION = "widget-global/SiteCarbonFactor";
export const ACTIVE_SITE = "widget-global/active-site";
export const Total_it_load = "widget-global/total-it-load";
export const COOLING_LOAD_WIDGET = "widget-global/cooling-load";
export const DASHBOARD_SUMMARY = "widget-global/dashboard-widget-summary";

export const LIST_PAYLOAD = {
  siteName: "",
  startDate: "",
  endDate: "",
};
export const ORIGINAL_STATUS_NAMES = [
  "Not Started",
  "In Progress",
  "Resolved",
  "Cancelled",
];
export const DISPLAY_STATUS_NAMES = [
  "Pending",
  "InProgress",
  "Resolved",
  "Cancelled",
];
export const STATUS_CONFIG = [
  { name: "Not Started", displayName: "Pending", defaultColor: "#E3470E" },
  { name: "In Progress", displayName: "In Progress", defaultColor: "#FFC000" },
  { name: "Resolved", displayName: "Resolved", defaultColor: "#37B400" },
  { name: "Cancelled", displayName: "Cancelled", defaultColor: "#5BC0DE" },
];

export const RECENT_INCIDENT_LEVEL = {
  riskTypes: ["RC1", "RC2", "RC3", "RC4"],
  statuses: ["All", "Pending", "In Progress", "Resolved", "Cancelled"],
  severityLevel: ["Sev0", "Sev1", "Sev2", "Sev3", "Sev4"],
};
export const customOrder = [
  "Not Started",
  "In Progress",
  "Resolved",
  "Cancelled",
];

export const progressColors = {
  success: "#4caf50", // Green
  warning: "#ffb300", // Amber
  error: "#f44336", // Red
  track: "#e0e0e0", // Light grey for better contrast
};
