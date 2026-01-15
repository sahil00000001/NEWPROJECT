export const FAULT_CODE = "faultCode";
export const FAULTCODES = "faultCodes";
export const FAULT_FAILURE_DETAILS = "fault-failure-details";
export const FAULT_FAILURE = "fault-failure";
export const ERROR = "error";
export const SUCCESS = "success";
export const API_USER_PREFERENCE = "user-preference";
export const ASSETTYPE_DISCIPLINE = "assetType/discipline";
export const USER_PREFERENCE_NAME = "faultCodeDetails";
export const EXPORT_NAME = "faultCodeDetails";
export const API_EXPORT_TO_EXCEL = "faultCode/fault-failure-details/export-to-excel";

export const PROBLEM = "Problem";
export const CAUSE = "Cause";

export const ACTIONS = {
  edit: false,
  delete: true,
  view: false,
  add: false,
};

export const VISIBLE_COLUMN = {
  type: true,
  name: true,
  description: true,
  faultCode: true,
  recommendation: true,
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
  name: "",
  faultCode: "",
  description: "",
  type: PROBLEM,
  recommendation: "",
};


export const FAILURE_TYPE_OPTIONS = [
  { id: PROBLEM, name: PROBLEM },
  { id: CAUSE, name: CAUSE },
];

export const TestId = {
  faultCodeDetailsAddBtn: "faultCodesAddButton",
  name: "name",
  type: "type",
  description: "description",
  cancelbtn: "cancel-btn",
  savebtn: "save-btn",
  maintenanceaddButton: "maintenanceaddButton",
};
