export const API_LIST = "sites";
export const API_ALARMS = "alarmHub";
export const ACKNOWLEDGED = "Acknowledged";
export const CLEARED = "Cleared";
export const ACTIVE = "Active";
export const MAINTENANCE = "widget/maintenance-performance";
export const TELEMETRY = "widget/telemetry";
export const ITLOAD = "widget/it-load";
export const CARBONPRODUCED = "widget/carbon-produced";
export const PUE = "widget/pue";
export const SITERELIABILITY = "widget/site-reliability";
export const RECENTINCIDENT = "widget/recent-incidents";
export const SITELOADMETRICS = "widget/site-load-metrics";
export const PUEVSLOAD = "widget/pue-vs-load";
export const FACILITY_UPTIME_MONITOR = "widget/facility-uptime-monitor";
export const SITE_LOAD_METRIC_HISTORY = "widget/site-load-metrics-history";
export const TODAY = "Today";
export const LAST_MONTH = "Last Month";
export const CURRENT_MONTH = "Current Month";
export const TICKET_ID = "ticketId";
export const CREATED_DATE = "createdDate";
export const DATE = "date";
export const RUNIX = "rUnixTimeAt";
export const LAST_COMPLETED = "lastCompletedTime";
export const IT = "Tenant IT";
export const INCIDENT_NOTIFICATIONS = "widget/incident-notifications";
export const WIDGETS_LIST = "widgets/widget-list";
export const API_USER_PREFERENCE_DASHBOARD = "dashboard/user-dashboard";
export const CANCELLED_WORK_ORDERS = "widget/cancelled-workorders";
export const WORK_ORDER_STATUS = "widget/work-order-status";
export const NON_STATUTORY_WORK_ORDERS = "widget/non-statutory-work-order-status";
export const ATTRIBUTES = "tickets/properties";
export const AGED_WORK_ORDER = "tickets/all-tickets";
export const CURRENTMONTH = "currentMonth";

export const NOTIFICATION_SENT = "widget/notification-sent";

export const desiredOrder = ["Utility", "IT"];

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
  "In Progress",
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
  "NotStarted",
  "InProgress",
  "TechnicalComplete",
  "Resolved",
  "Cancelled",
  "Deferred",
  "Blocked",
];

export const DESIRED_ORDER = [
  "Pending",
  "In Progress",
  "Technical Complete",
  "Resolved",
  "Cancelled",
  "Deferred",
  "Blocked",
];
export const RISK_SITES = ["NDHR1"];
export const SEV = "Sev";
export const SITE_NAME_NDHR = "NDHR1";
export const SITE_NAME_NOV = "NOV";

export const SITE_LOAD_METRIC_HISTORY_NDHR = [
  "ats",
  "dbs",
  "dcie",
  "iec",
  "it",
  "pue",
  "ups",
  "utility",
  "outtemperature",
  "outhumidity",
];
export const SITE_LOAD_METRIC_HISTORY_OTHERS = [
  "dbs",
  "dcie",
  "gen",
  "iec",
  "pue",
  "it",
  "utility",
  "outtemperature",
  "outhumidity",
];

export const FREQUENCY_ORDER = [
  '1D', '1W', '2W', '1M', '2M', '3M', '4M', '6M', 
  '1Y', '2Y', '3Y', '4Y', '5Y', '6Y', '7Y', '8Y', 
  '9Y', '10Y', '11Y', '12Y', '15Y'
];

export const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

export const VALID_TYPES = [
  "Asset Approval",
  "Corrective Maintenance",
  "Event",
  "Incident Management",
  "Maintenance Management",
  "RCA",
  "Reactive"
];

export const AGE_RANGES = [
  { key: "0-30", label: "0-30\ndays", min: 0, max: 30 },
  { key: "31-60", label: "31-60\ndays", min: 31, max: 60 },
  { key: "61-90", label: "61-90\ndays", min: 61, max: 90 },
  { key: "91-180", label: "91-180\ndays", min: 91, max: 180 },
  { key: "181-365", label: "181-365\ndays", min: 181, max: 365 }
];