export const API_LIST = "maintenance/maintenance-tasks";
export const API_DELETE = "maintenance/";
export const ACTIONS = {
  edit: true,
  delete: true,
  view: false,
  add: false,
};

export const INITIAL_USER_DATA = {
  id: 0,
  assetType: "",
  maintenancePlan: "",
  discipline: "",
  businessCritical: false,
  maintenanceTask: "",
  statutoryCompliance: true,
  frequency: "",
  levelOfRisk: "",
};

export const COLUMNS = [
  "id",
  "maintenanceTasksName",
  "statutory",
  "frequency",
  "levelOfRisk",
  "duration",
];

export const LIST_PAYLOAD = {
  siteName: "",
  pageNumber: 1,
  pageSize: 500,
  sortOrder: "",
  sortColumn: "",
  searchQuery: "",
};
