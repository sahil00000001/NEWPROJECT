export const REFRIGERANT_LOG_LIST = "asset/refrigerant-logs";
export const SUCCESS = "success";
export const ERROR = "error";
export const ACTIVE = "Active";
export const INACTIVE = "Inactive";
export const API_USER_PREFERENCE = "user-preference";
export const API_ADVANCE_FILTER = "advance-filter";

// API endpoints for refrigerant log
export const ADD_REFRIGERANT_LOG = "asset/refrigerantlogs";
export const REFRIGERANT_LOG_DROPDOWNS = "asset/refrigerant-log-dropdrowns";
export const API_EXPORT_TO_EXCEL = "asset/refrigerant-logs/export-to-excel"; 
export const REFRIGERANT_LOG_USERS = "asset/refrigerantlogs-users";
export const REFRIGERANT_LOG_ASSETS = "asset/refrigerantlogs-assets";

export const TestId = {
  EditRefrigerantLog: "editRefrigerantLogBtn",
  AddRefrigerantLog: "addRefrigerantLogBtn",
  assetName: "assetName",
  refrigerantType: "refrigerantType",
  designPressureHigh: "designPressureHigh",
  designPressureLow: "designPressureLow",
  circuit1: "circuit1",
  circuit2: "circuit2",
  chargeTotal: "chargeTotal",
  cancelbtn: "cancel-btn",
  savebtn: "save-btn",
};

export const VISIBLE_COLUMN = {
  assetName: true,
  refrigerantType: true,
  designPressureHigh: true,
  designPressureLow: true,
  circuit1: true,
  circuit2: true,
  chargeTotal: true,
  loggedBy: true,
  loggedOn: true,
};

export const INITIAL_REFRIGERANT_LOG = {
  id: 0,
  assetId: null,
  refrigerantTypeId: null,
  designPressureHigh: null,
  designPressureLow: null,
  circuit1: null,
  circuit2: null,
  chargeTotal: 0,
};
export const ADVANCED_FILTER_REFRIGERANT_LOG = {
  assetId: [],              
  refrigerantTypeId: [],   
  loggedBy: [],           
 loggedOn: {
    start: null as Date | null,
    end: null as Date | null,
  },
};