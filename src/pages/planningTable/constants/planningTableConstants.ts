export const PLANNINGTABLE_LIST = "planner/plannerData";
export const API_USER_PREFERENCE = "user-preference";
export const API_EXPORT_TO_EXCEL = "planner/planningTable/export-to-excel";
export const FREQUENCY = "planner/standardFrequency";
export const STATUS = "planner/status-types";
export const API_ADVANCE_FILTER = "advance-filter";
export const MAINTENANCE = "maintenance";
export const SUCCESS = "success";
export const ERROR = "error";

export const VISIBLE_COLUMN = {
  assetType: true,
  assetGroup: true,
  assetName: true,
  frequency: true,
  clientAssetAlias: true,
  vendor: true,
  businessCritical: true,
  statutory: true,
  status: true,
  task: true,
  forecastStartDate: true,
  forecastEndDate: true,
  plannedStartDate: true,
  plannedEndDate: true,
};

export const ADVANCED_FILTER = {
  assetType: "",
  assetGroup: "",
  assetName: "",
  clientAssetAlias: "",
  vendor: "",
  critical: null,
  nonCritical: null,
  businessCritical: null,
  statutory: [],
  statutoryCompliance: [],
  frequency: [],
  status: [],
  task: [],
  taskInHouse: false,
  taskVendor: false,
  forecastStartDate: null,
  forecastEndDate: null,
  plannedStartDate: null,
  plannedEndDate: null,
};

export const PAYLOAD = {
  siteId: 0,
  pageNumber: 1,
  pageSize: 1000,
  sortOrder: "asc",
  sortColumn: "assetName",
  searchQuery: "",
};
