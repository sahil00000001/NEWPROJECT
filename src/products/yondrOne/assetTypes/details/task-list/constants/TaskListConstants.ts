export const SUCCESS = "success";
export const MAINTENANCE_TASK_API = "/maintenance/";
export const MAINTENANCE_TASK_ATTRIBUTE_API = "/maintenance/maintenance-attributes?siteName=";

export const ERROR = "error";


export const ACTIONS = {
  edit: true,
  delete: true,
  view: false,
  add: false,
};

export const LIST_PAYLOAD = {
  siteName: "",
  pageNumber: 1,
  pageSize: 500,
  sortOrder: "asc",
  sortColumn: "name",
  searchQuery: "",
};
export const MAINTENANCE_TASK_PAYLOAD = {
  "id": 0,
  "assetTypeId": 0,
  "name": "",
  "siteName": "",
  "statutoryCompliance": true,
  "inHouse": true,
  "vendorId": 0,
  "riskMappingId": 0,
  "frequency": 0,
  "frequencyId": 0
};