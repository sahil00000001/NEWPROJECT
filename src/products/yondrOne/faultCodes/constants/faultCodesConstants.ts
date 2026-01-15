export const FAULT_CODE = "faultCode";
export const FAULTCODES = "faultCodes";
export const ERROR = "error";
export const SUCCESS = "success";
export const API_USER_PREFERENCE = "user-preference";
export const ASSETTYPE_DISCIPLINE = "assetType/discipline";
export const USER_PREFERENCE_NAME = "faultCodes";
export const EXPORT_NAME = "faultCodes";
export const API_EXPORT_TO_EXCEL = "faultCode/export-to-excel";

export const ACTIONS = {
  edit: false,
  delete: true,
  view: false,
  add: false,
};

export const VISIBLE_COLUMN = {
  faultCode: true,
  discipline: true,
  description: true,
};

export const DEFAULT_PAYLOAD = {
  siteId: 0,
  pageNumber: 1,
  pageSize: 0,
  sortOrder: "",
  sortColumn: "",
  searchQuery: "",
};

export const DEFAULT_FORM_VALUE = {
  id: 0,
  faultCode: "",
  description: "",
  disciplineId: 0,
};

export const TestId = {
  faultCodesAddBtn: "faultCodesAddButton",
  name: "name",
  disciplineId: "disciplineId",
  description: "description",
  cancelbtn: "cancel-btn",
  savebtn: "save-btn",
  maintenanceaddButton: "maintenanceaddButton",
};
