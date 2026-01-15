export const MAINTENANCE = "maintenance";
export const SUCCESS = "success";
export const ERROR = "error";
export const MAINTENANCE_ATTRIBUTES = "maintenance/maintenance-attributes";
export const API_USER_PREFERENCE = "user-preference";
export const API_USER_PREFERENCES = "user-preferences";
export const API_ASSET_TYPES = "assetType/asset-types";
export const API_ADVANCE_FILTER = "advance-filter";
export const LOR = "LOR";
export const IN_HOUSE = "In-House";
export const VENDOR = "Vendor";
export const LEVEL_OF_RISK_ID = "levelOfRiskId";
export const FREQUENCY = "frequency";
export const DATE_FORMAT_DDMMYYYY = "DD/MM/YYYY";
export const API_EXPORT_TO_EXCEL = "maintenance/export-to-excel"

export const ACTIONS = {
    edit: false,
    delete: true,
    view: false,
    add: false,
};

export const LIST_PAYLOAD = {
    siteId: 0,
    pageNumber: 0,
    pageSize: 0,
    sortOrder: "asc",
    sortColumn: "assetType",
    searchQuery: "",
};

export const INITIAL_MAINTENANCE_DATA = {
    id: 0,
    assetTypeId: 0,
    name: "",
    statutoryCompliance: false,
    vendorId: 0,
    isInHouse: false,
    levelOfRiskId: 0,
    standardFrequencyId: 0,
};

export const TestId = {
    assetTypeId: "assetTypeId",
    name: "name",
    statutoryCompliance: "statutoryCompliance",
    isInHouse: "isInHouse",
    vendorId: "vendorId",
    levelOfRiskId: "levelOfRiskId",
    standardFrequencyId: "standardFrequencyId",
    cancelbtn: "cancel-btn",
    savebtn: "save-btn",
    maintenanceaddButton: "maintenanceaddButton",
};

export const COLUMNS = [
    "maintenancePlan",
    "assetType",
    "maintenanceTask",
    "levelOfRisk",
    "frequency",
    "statutoryCompliance",
    "taskType",
];

export const STATUTORY_COMPLIANCE_OPTIONS = {"statutoryCompliance":[
    {id:1,name:"Statutory"},
    {id:2,name:"Non-Statutory"}
]};

export const TASK_TYPE_OPTIONS = {"taskType":[
    {id:1,name:"In House"},
    {id:2,name:"Vendor"}
]};

export const ADVANCED_FILTER = {
    maintenancePlan: "",
    assetType: "",
    name: "",
    frequency: [],
    levelOfRiskId: [],
    statutoryCompliance: [],
    taskType: [],
};
export const VISIBLE_COLUMN = {
    maintenancePlan: true,
    assetType: true,
    maintenanceTask: true,
    levelOfRisk: true,
    frequency: true,
    statutoryCompliance: true,
    taskType: true,
}