export const AssetTypes_LIST = "/assetType/asset-types";
export const API_USER_PREFERENCES = "user-preferences";
export const API_USER_PREFERENCE = "user-preference";
export const ASSETTYPE = "/assetType";
export const ASSETTYPE_DISCIPLINE = "assetType/discipline";
export const SUCCESS = "success";
export const ERROR = "error";
export const CRITICAL = "Critical ";
export const NON_CRITICAL = "Non-Critical";
export const API_ADVANCE_FILTER = "advance-filter";
export const API_EXPORT_TO_EXCEL =  "assetType/export-to-excel";
export const COLUMNS = [
  "assetType",
  "description",
  "maintenancePlan",
  "discipline",
  "businessCritical",
  "createdOn",
];
export const LIST_PAYLOAD = {
  siteId: 1,
  pageNumber: 1,
  pageSize: 1000,
  sortOrder: "desc",
  sortColumn: "",
  searchQuery: "",
};

export const ACTIONS = {
  edit: false,
  delete: true,
  view: false,
  add: false,
};
export const INITIAL_ASSETTYPE_DATA = {
  id: 0,
  assetType: "",
  description: "",
  maintenancePlan: "",
  disciplineId: "",
  businessCritical: "",
};

export const actions = {
  edit: true,
  delete: true,
  view: false,
  add: true,
};

export const ADVANCED_FILTER = {
  maintenancePlan: "",
  assetTypeName: "",
  assetTypeDiscipline: [],
  nonCritical: false,
  critical: false
};

export const VISIBLE_COLUMN = {
  maintenancePlan: true,
  assetType: true,
  description: true,
  assetTypeDiscipline: true,
  businessCritical: true,
}

export const COLUMNS_MAPPING = {
        maintenancePlan: "maintenancePlan",
        assetTypeName: "assetType",
        assetTypeDiscipline: "assetTypeDiscipline",
        critical: "businessCritical",
        nonCritical: "businessCritical",
        description: "description",
      }